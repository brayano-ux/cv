import type { Cv, TemplateId } from "./types";

export const TEMPLATES: { id: TemplateId; name: string; description: string }[] = [
  {
    id: "atelier",
    name: "Atelier",
    description: "Warm editorial layout with serif headings",
  },
  {
    id: "modernist",
    name: "Modernist",
    description: "Two-column, clean and contemporary",
  },
  {
    id: "executive",
    name: "Executive",
    description: "Single-column, classic and dense",
  },
];

const escape = (s: string) =>
  (s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const dateRange = (a: string, b: string) =>
  `${escape(a)}${a && b ? " — " : ""}${escape(b || "Present")}`;

function atelier(cv: Cv): string {
  return `
  <style>
    body { font-family: 'Georgia', 'Times New Roman', serif; color: #1a1305; margin: 0; padding: 48px 56px; background: #f9f7f1; }
    .name { font-size: 34px; font-weight: 700; letter-spacing: -0.5px; }
    .role { font-size: 14px; color: #8a6d2a; text-transform: uppercase; letter-spacing: 3px; margin-top: 6px; }
    .contact { font-size: 11px; color: #4a4636; margin-top: 10px; }
    .rule { height: 1px; background: #c9a25a; margin: 22px 0; }
    .section-title { font-size: 12px; text-transform: uppercase; letter-spacing: 4px; color: #8a6d2a; margin: 20px 0 10px; font-weight: 700; }
    .summary { font-size: 13px; line-height: 1.6; color: #2b2418; }
    .item { margin-bottom: 14px; }
    .item-head { display: flex; justify-content: space-between; font-size: 13px; }
    .item-title { font-weight: 700; color: #1a1305; }
    .item-meta { color: #6b6755; font-style: italic; font-size: 12px; }
    .bullets { margin: 6px 0 0 18px; padding: 0; }
    .bullets li { font-size: 12px; line-height: 1.55; color: #2b2418; margin-bottom: 3px; }
    .skills { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { background: #efe7d3; color: #5a4818; padding: 4px 10px; border-radius: 999px; font-size: 11px; }
  </style>
  <div class="name">${escape(cv.identity.fullName)}</div>
  <div class="role">${escape(cv.title)}</div>
  <div class="contact">${[cv.identity.email, cv.identity.phone, cv.identity.location].filter(Boolean).map(escape).join("  •  ")}</div>
  <div class="rule"></div>
  ${cv.summary ? `<div class="summary">${escape(cv.summary)}</div>` : ""}
  ${
    cv.skills.length
      ? `<div class="section-title">Skills</div><div class="skills">${cv.skills.map((s) => `<span class="chip">${escape(s)}</span>`).join("")}</div>`
      : ""
  }
  ${
    cv.experience.length
      ? `<div class="section-title">Experience</div>${cv.experience
          .map(
            (e) => `<div class="item">
            <div class="item-head"><span class="item-title">${escape(e.title)} — ${escape(e.company)}</span><span class="item-meta">${dateRange(e.startDate, e.endDate)}</span></div>
            <ul class="bullets">${e.bullets.map((b) => `<li>${escape(b)}</li>`).join("")}</ul>
          </div>`,
          )
          .join("")}`
      : ""
  }
  ${
    cv.projects.length
      ? `<div class="section-title">Projects</div>${cv.projects
          .map(
            (p) => `<div class="item"><div class="item-title">${escape(p.name)}</div><div style="font-size:12px;color:#2b2418;line-height:1.5;margin-top:3px;">${escape(p.description)}</div>${p.link ? `<div style="font-size:11px;color:#8a6d2a;margin-top:2px;">${escape(p.link)}</div>` : ""}</div>`,
          )
          .join("")}`
      : ""
  }
  ${
    cv.education.length
      ? `<div class="section-title">Education</div>${cv.education
          .map(
            (e) => `<div class="item"><div class="item-head"><span class="item-title">${escape(e.degree)}</span><span class="item-meta">${dateRange(e.startDate, e.endDate)}</span></div><div style="font-size:12px;color:#4a4636;">${escape(e.institution)}${e.details ? " — " + escape(e.details) : ""}</div></div>`,
          )
          .join("")}`
      : ""
  }
  ${
    cv.certifications.length
      ? `<div class="section-title">Certifications</div>${cv.certifications.map((c) => `<div style="font-size:12px;margin-bottom:4px;"><b>${escape(c.name)}</b> — ${escape(c.issuer)}${c.year ? `, ${escape(c.year)}` : ""}</div>`).join("")}`
      : ""
  }
  ${
    cv.languages.length
      ? `<div class="section-title">Languages</div><div style="font-size:12px;color:#2b2418;">${cv.languages.map(escape).join("  •  ")}</div>`
      : ""
  }
  `;
}

function modernist(cv: Cv): string {
  return `
  <style>
    body { font-family: -apple-system, 'Helvetica Neue', sans-serif; color: #0f172a; margin: 0; padding: 0; }
    .grid { display: grid; grid-template-columns: 220px 1fr; min-height: 100vh; }
    .side { background: #0f3460; color: #fff; padding: 36px 22px; }
    .main { padding: 36px 36px; background: #fff; }
    .name { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; line-height: 1.1; }
    .role { font-size: 11px; text-transform: uppercase; letter-spacing: 2.5px; color: #c9a25a; margin-top: 6px; }
    .side-section { font-size: 10px; text-transform: uppercase; letter-spacing: 2.5px; color: #c9a25a; margin: 24px 0 8px; font-weight: 700; }
    .side-text { font-size: 11.5px; color: #e6e1d1; line-height: 1.5; }
    .side-text div { margin-bottom: 5px; }
    .main-title { font-size: 11px; text-transform: uppercase; letter-spacing: 3px; color: #0f3460; font-weight: 800; margin: 18px 0 10px; }
    .main-title:first-child { margin-top: 0; }
    .summary { font-size: 12.5px; line-height: 1.6; color: #1f2937; }
    .item { margin-bottom: 14px; }
    .item-head { font-size: 13px; font-weight: 700; }
    .item-meta { font-size: 11.5px; color: #6b6755; margin-top: 2px; }
    ul { margin: 6px 0 0 16px; padding: 0; }
    li { font-size: 11.5px; line-height: 1.55; margin-bottom: 3px; }
  </style>
  <div class="grid">
    <div class="side">
      <div class="name">${escape(cv.identity.fullName)}</div>
      <div class="role">${escape(cv.title)}</div>
      <div class="side-section">Contact</div>
      <div class="side-text">
        ${cv.identity.email ? `<div>${escape(cv.identity.email)}</div>` : ""}
        ${cv.identity.phone ? `<div>${escape(cv.identity.phone)}</div>` : ""}
        ${cv.identity.location ? `<div>${escape(cv.identity.location)}</div>` : ""}
      </div>
      ${cv.skills.length ? `<div class="side-section">Skills</div><div class="side-text">${cv.skills.map((s) => `<div>• ${escape(s)}</div>`).join("")}</div>` : ""}
      ${cv.languages.length ? `<div class="side-section">Languages</div><div class="side-text">${cv.languages.map((l) => `<div>${escape(l)}</div>`).join("")}</div>` : ""}
      ${cv.certifications.length ? `<div class="side-section">Certifications</div><div class="side-text">${cv.certifications.map((c) => `<div>${escape(c.name)}<br/><span style="opacity:.7;">${escape(c.issuer)} ${escape(c.year)}</span></div>`).join("")}</div>` : ""}
    </div>
    <div class="main">
      ${cv.summary ? `<div class="main-title">Profile</div><div class="summary">${escape(cv.summary)}</div>` : ""}
      ${
        cv.experience.length
          ? `<div class="main-title">Experience</div>${cv.experience
              .map(
                (e) => `<div class="item">
                <div class="item-head">${escape(e.title)} · ${escape(e.company)}</div>
                <div class="item-meta">${dateRange(e.startDate, e.endDate)}</div>
                <ul>${e.bullets.map((b) => `<li>${escape(b)}</li>`).join("")}</ul>
              </div>`,
              )
              .join("")}`
          : ""
      }
      ${
        cv.projects.length
          ? `<div class="main-title">Projects</div>${cv.projects.map((p) => `<div class="item"><div class="item-head">${escape(p.name)}</div><div style="font-size:12px;line-height:1.5;color:#1f2937;margin-top:3px;">${escape(p.description)}</div></div>`).join("")}`
          : ""
      }
      ${
        cv.education.length
          ? `<div class="main-title">Education</div>${cv.education.map((e) => `<div class="item"><div class="item-head">${escape(e.degree)}</div><div class="item-meta">${escape(e.institution)} · ${dateRange(e.startDate, e.endDate)}</div></div>`).join("")}`
          : ""
      }
    </div>
  </div>
  `;
}

function executive(cv: Cv): string {
  return `
  <style>
    body { font-family: 'Garamond', 'Times New Roman', serif; color: #111; margin: 0; padding: 56px 64px; background: #fff; }
    .name { font-size: 30px; font-weight: 700; text-align: center; letter-spacing: 1px; }
    .role { text-align: center; font-size: 13px; color: #555; letter-spacing: 4px; text-transform: uppercase; margin-top: 6px; }
    .contact { text-align: center; font-size: 11px; color: #444; margin-top: 8px; }
    .rule { border-bottom: 2px solid #111; margin: 22px 0 18px; }
    .section { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 3px; border-bottom: 1px solid #aaa; padding-bottom: 4px; margin: 18px 0 10px; }
    .item { margin-bottom: 12px; }
    .item-head { display: flex; justify-content: space-between; font-size: 13px; }
    .item-title { font-weight: 700; }
    .item-meta { font-style: italic; color: #555; font-size: 12px; }
    .summary { font-size: 13px; line-height: 1.55; }
    ul { margin: 4px 0 0 18px; padding: 0; }
    li { font-size: 12px; line-height: 1.5; margin-bottom: 2px; }
    .skills { font-size: 12.5px; line-height: 1.6; }
  </style>
  <div class="name">${escape(cv.identity.fullName)}</div>
  <div class="role">${escape(cv.title)}</div>
  <div class="contact">${[cv.identity.email, cv.identity.phone, cv.identity.location].filter(Boolean).map(escape).join("  |  ")}</div>
  <div class="rule"></div>
  ${cv.summary ? `<div class="section">Summary</div><div class="summary">${escape(cv.summary)}</div>` : ""}
  ${cv.skills.length ? `<div class="section">Core Skills</div><div class="skills">${cv.skills.map(escape).join(" · ")}</div>` : ""}
  ${
    cv.experience.length
      ? `<div class="section">Professional Experience</div>${cv.experience
          .map(
            (e) => `<div class="item">
          <div class="item-head"><span class="item-title">${escape(e.company)} — ${escape(e.title)}</span><span class="item-meta">${dateRange(e.startDate, e.endDate)}</span></div>
          <ul>${e.bullets.map((b) => `<li>${escape(b)}</li>`).join("")}</ul>
        </div>`,
          )
          .join("")}`
      : ""
  }
  ${
    cv.education.length
      ? `<div class="section">Education</div>${cv.education
          .map(
            (e) => `<div class="item"><div class="item-head"><span class="item-title">${escape(e.degree)}, ${escape(e.institution)}</span><span class="item-meta">${dateRange(e.startDate, e.endDate)}</span></div>${e.details ? `<div style="font-size:12px;color:#444;">${escape(e.details)}</div>` : ""}</div>`,
          )
          .join("")}`
      : ""
  }
  ${cv.projects.length ? `<div class="section">Projects</div>${cv.projects.map((p) => `<div class="item"><div class="item-title">${escape(p.name)}</div><div style="font-size:12px;line-height:1.5;">${escape(p.description)}</div></div>`).join("")}` : ""}
  ${cv.certifications.length ? `<div class="section">Certifications</div>${cv.certifications.map((c) => `<div style="font-size:12px;margin-bottom:3px;">${escape(c.name)} — ${escape(c.issuer)}${c.year ? ` (${escape(c.year)})` : ""}</div>`).join("")}` : ""}
  ${cv.languages.length ? `<div class="section">Languages</div><div class="skills">${cv.languages.map(escape).join(" · ")}</div>` : ""}
  `;
}

export function renderCvHtml(cv: Cv, template: TemplateId): string {
  const body =
    template === "modernist"
      ? modernist(cv)
      : template === "executive"
        ? executive(cv)
        : atelier(cv);
  return `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body>${body}</body></html>`;
}
