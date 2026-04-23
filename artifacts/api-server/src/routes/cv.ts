import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import {
  GenerateCvBody,
  RefineCvSectionBody,
  AnalyzeJobMatchBody,
  ImportCvBody,
  GenerateCoverLetterBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MODEL = "gemini-2.5-flash";

const SYSTEM_BASE = `You are a professional CV writing assistant. Your strict rules:
- NEVER invent experiences, skills, dates, employers, certifications, or projects that are not in the provided profile.
- You may rephrase, condense, reorder, prioritise, and translate.
- Keep all factual data (dates, company names, degree names, locations) intact.
- Output MUST be valid JSON conforming to the supplied schema (when JSON is requested).
- Quantify impact when possible using numbers ALREADY present in the user's content.`;

const cvJsonSchema = {
  type: "object",
  properties: {
    identity: {
      type: "object",
      properties: {
        fullName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        location: { type: "string" },
      },
      required: ["fullName", "email", "phone", "location"],
    },
    title: { type: "string" },
    summary: { type: "string" },
    skills: { type: "array", items: { type: "string" } },
    experience: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          company: { type: "string" },
          startDate: { type: "string" },
          endDate: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
        },
        required: ["title", "company", "startDate", "endDate", "bullets"],
      },
    },
    education: {
      type: "array",
      items: {
        type: "object",
        properties: {
          degree: { type: "string" },
          institution: { type: "string" },
          startDate: { type: "string" },
          endDate: { type: "string" },
          details: { type: "string" },
        },
        required: ["degree", "institution", "startDate", "endDate", "details"],
      },
    },
    projects: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          link: { type: "string" },
        },
        required: ["name", "description", "link"],
      },
    },
    certifications: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          issuer: { type: "string" },
          year: { type: "string" },
        },
        required: ["name", "issuer", "year"],
      },
    },
    languages: { type: "array", items: { type: "string" } },
  },
  required: [
    "identity",
    "title",
    "summary",
    "skills",
    "experience",
    "education",
    "projects",
    "certifications",
    "languages",
  ],
};

function stripPhoto<T extends { identity?: { photo?: string } }>(p: T): T {
  if (p && p.identity && p.identity.photo) {
    const { photo: _omit, ...rest } = p.identity;
    return { ...p, identity: rest } as T;
  }
  return p;
}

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

Return STRICT JSON matching the schema. Keep arrays in the same order unless the job offer suggests prioritising specific skills/experiences. Bullets: 2-5 per role, action-verb led.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: SYSTEM_BASE,
        responseMimeType: "application/json",
        responseSchema: cvJsonSchema as never,
        maxOutputTokens: 8192,
      },
    });
    const text = response.text ?? "{}";
    const cv = JSON.parse(text);
    if (profile.identity?.photo) {
      cv.identity = { ...cv.identity, photo: profile.identity.photo };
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
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_BASE,
        maxOutputTokens: 8192,
      },
    });
    return res.json({ result: (response.text ?? "").trim() });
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

Return STRICT JSON matching the schema.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_BASE,
        responseMimeType: "application/json",
        responseSchema: cvJsonSchema as never,
        maxOutputTokens: 8192,
      },
    });
    return res.json(JSON.parse(response.text ?? "{}"));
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
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_BASE,
        maxOutputTokens: 4096,
      },
    });
    return res.json({ letter: (response.text ?? "").trim() });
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
Return JSON with: score (0-100), strengths (array of short phrases), gaps (array of short phrases — missing skills/experience), keywords (array of key terms from the offer that should appear in the CV), recommendation (one sentence).

Profile:
${JSON.stringify(sourceProfile)}

Job offer:
${jobOffer}`;

  const matchSchema = {
    type: "object",
    properties: {
      score: { type: "integer" },
      strengths: { type: "array", items: { type: "string" } },
      gaps: { type: "array", items: { type: "string" } },
      keywords: { type: "array", items: { type: "string" } },
      recommendation: { type: "string" },
    },
    required: ["score", "strengths", "gaps", "keywords", "recommendation"],
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_BASE,
        responseMimeType: "application/json",
        responseSchema: matchSchema as never,
        maxOutputTokens: 4096,
      },
    });
    return res.json(JSON.parse(response.text ?? "{}"));
  } catch (err) {
    req.log.error({ err }, "Failed to analyse match");
    return res.status(500).json({ error: "Failed to analyse match" });
  }
});

export default router;
