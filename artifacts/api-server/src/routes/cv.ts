import { Router, type IRouter } from "express";
import { openrouter } from "@workspace/integrations-openrouter-ai";
import {
  GenerateCvBody,
  RefineCvSectionBody,
  AnalyzeJobMatchBody,
  ImportCvBody,
  GenerateCoverLetterBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MODELS = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "openrouter/free",
];

type ChatArgs = Parameters<typeof openrouter.chat.completions.create>[0];

async function chatWithFallback(
  args: Omit<ChatArgs, "model" | "stream">,
  log: { warn: (...a: unknown[]) => void },
): Promise<string> {
  let lastErr: unknown = null;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const completion = await openrouter.chat.completions.create({
          ...args,
          model,
          stream: false,
        });
        const content = completion.choices[0]?.message?.content ?? "";
        if (content.trim()) return content;
        lastErr = new Error("empty response");
        break;
      } catch (err) {
        lastErr = err;
        const status = (err as { status?: number })?.status;
        const transient =
          status === 429 ||
          status === 404 ||
          status === 503 ||
          (status !== undefined && status >= 500);
        if (!transient) throw err;
        log.warn({ model, status, attempt }, "model unavailable, retrying/falling back");
        if (attempt === 0 && status === 429) {
          await new Promise((r) => setTimeout(r, 1500));
          continue;
        }
        break;
      }
    }
  }
  throw lastErr ?? new Error("All free models unavailable");
}

const SYSTEM_BASE = `You are a professional CV writing assistant. Your strict rules:
- NEVER invent experiences, skills, dates, employers, certifications, or projects that are not in the provided profile.
- You may rephrase, condense, reorder, prioritise, and translate.
- Keep all factual data (dates, company names, degree names, locations) intact.
- Output MUST be valid JSON when JSON is requested — and ONLY JSON, no markdown, no commentary.
- Quantify impact when possible using numbers ALREADY present in the user's content.`;

function stripPhoto<T extends { identity?: { photo?: string } }>(p: T): T {
  if (p && p.identity && p.identity.photo) {
    const { photo: _omit, ...rest } = p.identity;
    return { ...p, identity: rest } as T;
  }
  return p;
}

function extractJson(raw: string): unknown {
  if (!raw) return {};
  let s = raw.trim();
  if (s.startsWith("```")) {
    s = s.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  }
  const first = s.indexOf("{");
  const last = s.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) {
    s = s.slice(first, last + 1);
  }
  return JSON.parse(s);
}

const CV_SCHEMA_HINT = `{
  "identity": { "fullName": string, "email": string, "phone": string, "location": string },
  "title": string,
  "summary": string,
  "skills": string[],
  "experience": [{ "title": string, "company": string, "startDate": string, "endDate": string, "bullets": string[] }],
  "education": [{ "degree": string, "institution": string, "startDate": string, "endDate": string, "details": string }],
  "projects": [{ "name": string, "description": string, "link": string }],
  "certifications": [{ "name": string, "issuer": string, "year": string }],
  "languages": string[]
}`;

router.post("/cv/generate", async (req, res) => {
  const parsed = GenerateCvBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const { profile, jobOffer, language, tone } = parsed.data;
  const sourceProfile = stripPhoto(profile);

  const langLabel = language === "fr" ? "French (français)" : "English";
  const toneInstruction: Record<string, string> = {
    professional: "polished, confident, and professional",
    impactful: "punchy, action-driven, and quantified",
    concise: "extremely concise, no filler words",
    friendly: "warm, approachable, but still professional",
  };

  const userPrompt = `Rewrite and optimise the following CV.
Output language: ${langLabel}.
Tone: ${toneInstruction[tone]}.
${jobOffer ? `Adapt the CV (summary, skills order, bullet emphasis) to the following job offer:\n---\n${jobOffer}\n---` : "No job offer provided — produce a strong general CV."}

Rules reminder: do NOT invent any new experience, employer, school, or skill. Only rewrite, prioritise, translate, and tighten what is supplied.

Source profile JSON:
${JSON.stringify(sourceProfile, null, 2)}

Return STRICT JSON ONLY (no markdown fences, no commentary) matching this shape:
${CV_SCHEMA_HINT}

Bullets: 2-5 per role, action-verb led. All array fields must be present (use [] if empty). All string fields must be present (use "" if empty).`;

  try {
    const text = await chatWithFallback(
      {
        max_tokens: 8192,
        messages: [
          { role: "system", content: SYSTEM_BASE },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      },
      req.log,
    );
    const cv = extractJson(text || "{}") as { identity?: Record<string, unknown> };
    if (profile.identity?.photo) {
      cv.identity = { ...(cv.identity ?? {}), photo: profile.identity.photo };
    }
    return res.json(cv);
  } catch (err) {
    req.log.error({ err }, "Failed to generate CV");
    return res.status(500).json({ error: "Failed to generate CV" });
  }
});

router.post("/cv/refine", async (req, res) => {
  const parsed = RefineCvSectionBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const { section, content, jobOffer, language } = parsed.data;
  const langLabel = language === "fr" ? "French (français)" : "English";

  const sectionGuidance: Record<string, string> = {
    summary:
      "Rewrite as 2-3 sentence professional summary. Lead with role + years of experience.",
    skills:
      "Return a comma-separated list of skills, prioritised by relevance, no descriptions.",
    experience:
      "Rewrite as 3-5 strong bullet points (one per line, dash-prefixed), action-verb led, quantified when possible.",
    projects:
      "Rewrite as 1-2 sentences highlighting impact and technologies.",
  };

  const prompt = `${sectionGuidance[section]}
Output language: ${langLabel}.
${jobOffer ? `Tailor to this job offer:\n${jobOffer}\n` : ""}
Do not invent facts.

Original content:
${content}

Return ONLY the rewritten text, no preamble.`;

  try {
    const text = await chatWithFallback(
      {
        max_tokens: 8192,
        messages: [
          { role: "system", content: SYSTEM_BASE },
          { role: "user", content: prompt },
        ],
      },
      req.log,
    );
    return res.json({ result: text.trim() });
  } catch (err) {
    req.log.error({ err }, "Failed to refine section");
    return res.status(500).json({ error: "Failed to refine section" });
  }
});

router.post("/cv/import", async (req, res) => {
  const parsed = ImportCvBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const { text, language } = parsed.data;
  const langLabel = language === "fr" ? "French (français)" : "English";

  const prompt = `Extract a structured CV from the following raw text.
Strict rules:
- Do NOT invent any data. If a field is missing, leave it as an empty string or empty array.
- Preserve dates, company names, schools, locations, exactly as written.
- Output the candidate's content in ${langLabel} when natural; otherwise keep original wording.
- Bullets: split each role's responsibilities into separate bullet items (no leading dashes).

Raw text:
---
${text}
---

Return STRICT JSON ONLY (no markdown fences, no commentary) matching this shape:
${CV_SCHEMA_HINT}`;

  try {
    const text = await chatWithFallback(
      {
        max_tokens: 8192,
        messages: [
          { role: "system", content: SYSTEM_BASE },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      },
      req.log,
    );
    return res.json(extractJson(text || "{}"));
  } catch (err) {
    req.log.error({ err }, "Failed to import CV");
    return res.status(500).json({ error: "Failed to import CV" });
  }
});

router.post("/cover-letter/generate", async (req, res) => {
  const parsed = GenerateCoverLetterBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const { profile, jobOffer, companyName, roleTitle, language, tone } =
    parsed.data;
  const sourceProfile = stripPhoto(profile);
  const langLabel = language === "fr" ? "French (français)" : "English";
  const toneInstruction: Record<string, string> = {
    professional: "polished, confident, professional",
    impactful: "punchy, results-driven",
    concise: "concise and direct",
    friendly: "warm and approachable, still professional",
  };

  const prompt = `Write a cover letter in ${langLabel} for the candidate, addressed to the company hiring for the role.
Tone: ${toneInstruction[tone]}.
${companyName ? `Company name: ${companyName}` : ""}
${roleTitle ? `Role: ${roleTitle}` : ""}

Strict rules:
- DO NOT invent any experience, skill, project, or fact. Use only what is in the candidate's profile.
- Make it 3-4 short paragraphs: opening, why fit (2 concrete examples from profile mapped to the offer), motivation/closing.
- Length: 200-300 words. No subject line, no addresses — just the letter body starting with a greeting (e.g. "Madame, Monsieur," or "Dear Hiring Manager,").
- Use plain text, no markdown.

Job offer:
---
${jobOffer}
---

Candidate profile:
${JSON.stringify(sourceProfile, null, 2)}

Return ONLY the letter text.`;

  try {
    const text = await chatWithFallback(
      {
        max_tokens: 8192,
        messages: [
          { role: "system", content: SYSTEM_BASE },
          { role: "user", content: prompt },
        ],
      },
      req.log,
    );
    return res.json({ letter: text.trim() });
  } catch (err) {
    req.log.error({ err }, "Failed to generate cover letter");
    return res.status(500).json({ error: "Failed to generate cover letter" });
  }
});

router.post("/job-match/analyze", async (req, res) => {
  const parsed = AnalyzeJobMatchBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const { profile, jobOffer } = parsed.data;
  const sourceProfile = stripPhoto(profile);

  const prompt = `Analyse how well the candidate's profile matches the job offer.
Return STRICT JSON ONLY (no markdown fences, no commentary) with exactly these fields:
{
  "score": integer 0-100,
  "strengths": string[],
  "gaps": string[],
  "keywords": string[],
  "recommendation": string
}

Profile:
${JSON.stringify(sourceProfile)}

Job offer:
${jobOffer}`;

  try {
    const text = await chatWithFallback(
      {
        max_tokens: 8192,
        messages: [
          { role: "system", content: SYSTEM_BASE },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      },
      req.log,
    );
    return res.json(extractJson(text || "{}"));
  } catch (err) {
    req.log.error({ err }, "Failed to analyse match");
    return res.status(500).json({ error: "Failed to analyse match" });
  }
});

export default router;
