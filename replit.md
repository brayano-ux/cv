# CV Builder

A mobile (Expo) CV builder that tailors a CV to any job offer using Gemini, with strict no-invention rules and PDF export.

## Architecture

- **artifacts/cv-builder** — Expo React Native app (web preview at `/`).
  - `app/index.tsx` — Home dashboard.
  - `app/profile.tsx` — Profile editor (identity, summary, skills, experience, education, projects, certifications, languages).
  - `app/generate.tsx` — Paste job offer, pick language/tone/template, analyse match, generate.
  - `app/preview/[id].tsx` — Live HTML preview (WebView/iframe), template switcher, PDF export via `expo-print` + `expo-sharing` (web uses `window.print`).
  - `app/history.tsx` — Saved CV library.
  - `store/profile.tsx`, `store/history.tsx` — AsyncStorage-backed contexts.
  - `lib/templates.ts` — Three HTML templates: Atelier, Modernist, Executive.
- **artifacts/api-server** — Express server.
  - `src/routes/cv.ts` — `/api/cv/generate`, `/api/cv/refine`, `/api/job-match/analyze` using Gemini `gemini-2.5-flash` with structured JSON response.
- **lib/api-spec/openapi.yaml** — OpenAPI source of truth, codegen drives `lib/api-zod`, `lib/api-types`, `lib/api-client-react`.
- **lib/integrations-gemini-ai** — Gemini AI integration (uses Replit AI proxy).

## Conventions

- AI prompts include strict instruction: never invent experiences, employers, dates, certifications, or skills.
- Profile and history persisted client-side in AsyncStorage; no server DB required for current scope.
- Theme: cream `#f6f5f0`, navy `#0f3460`, gold `#c9a25a`, fonts Inter (loaded via `@expo-google-fonts/inter`).
