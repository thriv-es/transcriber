# thriv.es Transcriber

Open-source audio transcription app built on **Cloudflare Pages + Workers AI**.
Upload an audio file, get a diarised-style transcript with karaoke playback, and
store the original recording in R2 — all behind a single `X-Device-ID` header.

- **Frontend:** React 18 + Vite + Tailwind, served from Cloudflare Pages.
- **Backend:** Pages Functions (TypeScript) talking to Workers AI Whisper through
  the Cloudflare AI Gateway.
- **Storage:** D1 (SQLite via Drizzle ORM) for transcripts, R2 for the raw
  recordings.
- **Auth:** Anonymous device-id header (no sign-in required).

> The hosted version lives at [transcriber.thriv.es](https://transcriber.thriv.es).

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/thriv-es/transcriber)

---

## Table of contents

- [Features](#features)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project layout](#project-layout)
- [API surface](#api-surface)
- [TODO](#todo)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- 🎙️ Whisper transcription through Cloudflare AI Gateway
  (`@cf/openai/whisper-large-v3-turbo`)
- 🌍 90+ language picker (front-end uses the official Whisper codes)
- 📁 Drag-and-drop upload with client-side validation (size, MIME, extension)
- 📜 Paginated library, full-text search, per-language filter
- 🎤 Speaker-coloured transcript view + karaoke-style audio player synced to
  VTT cues
- 🌗 Light / dark mode with system preference detection
- 🗄️ D1 + Drizzle persistence; R2-backed audio playback
- 🔒 CORS-open backend, `X-Device-ID` device-scoped ownership on every record

---

## Quick start

You need:

- Node.js 18.17+
- pnpm, npm, or yarn
- A Cloudflare account with Workers AI, D1, and R2 enabled
- A Cloudflare AI Gateway configured for the `transcriber` route

```bash
# 1. Install
pnpm install

# 2. Configure env (see "Environment variables" below)
cp .env.example .env

# 3. Put your Workers AI / AI Gateway token where Wrangler can read it
pnpm wrangler pages secret put CF_AIG_TOKEN

# 4. Create the D1 database & R2 bucket
pnpm wrangler d1 create transcriber-db
pnpm wrangler r2 bucket create transcriber

# 5. Apply the Drizzle schema
pnpm wrangler d1 execute transcriber-db --file=./schema.sql
# (see TODO — schema migrations are not yet scripted)

# 6. Run the frontend
pnpm dev               # http://localhost:5173

# 7. Run the API + frontend together
pnpm build && pnpm dev:functions   # http://localhost:8788
```

> The frontend reads `VITE_API_URL` to find the API. In dev, it points at
> `http://localhost:8788/api`; in production, the deployed Pages URL.

---

## Environment variables

### Front-end (`.env`)

| Variable          | Purpose                                            | Example                              |
| ----------------- | -------------------------------------------------- | ------------------------------------ |
| `VITE_API_URL`    | Base URL of the Pages Functions API                | `https://transcriber.thriv.es/api`   |

### Backend (`wrangler pages secret put …` / Pages dashboard)

| Variable         | Purpose                                                                 | Required |
| ---------------- | ----------------------------------------------------------------------- | -------- |
| `CF_ACCOUNT_ID`  | Cloudflare account id (also in `wrangler.toml`)                        | yes      |
| `CF_AI_GATEWAY`  | AI Gateway route slug                                                   | yes      |
| `CF_AIG_TOKEN`   | Bearer token with Workers AI run scope (`cfut_…`)                       | yes      |
| `ENVIRONMENT`    | `development` / `production` — purely informational                     | optional |

`CF_AIG_TOKEN` is **never** committed. Rotate it via
`pnpm wrangler pages secret put CF_AIG_TOKEN`.

---

## Scripts

| Script                   | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `pnpm dev`               | Vite dev server (frontend only)                                       |
| `pnpm build`             | `tsc` type-check + production Vite build → `dist/`                    |
| `pnpm preview`           | Serve the production build locally                                    |
| `pnpm dev:functions`     | Build + run Pages Functions locally with Wrangler on port 8788        |
| `pnpm deploy`            | Build + `wrangler pages deploy dist`                                  |
| `pnpm typecheck`         | Frontend `tsc --noEmit`                                               |
| `pnpm typecheck:functions` | Backend `tsc --noEmit` against `tsconfig.functions.json`            |
| `pnpm lint`              | ESLint over `src/**/*.{ts,tsx}`                                       |

---

## Project layout

```
.
├── functions/                 # Cloudflare Pages Functions (backend)
│   ├── api/
│   │   ├── transcribe.ts              POST /api/transcribe
│   │   └── transcriptions/
│   │       ├── index.ts               GET  /api/transcriptions
│   │       ├── [id].ts                GET, DELETE /api/transcriptions/:id
│   │       └── stats.ts               GET  /api/transcriptions/stats
│   ├── db/
│   │   ├── schema.ts                  Drizzle schema (transcriptions, conversations, …)
│   │   └── transcriber-client.ts      Drizzle binding factory
│   ├── services/
│   │   ├── whisper-service.ts         Magic-byte detection + Workers AI call
│   │   └── transcription-service.ts   CRUD over the D1 transcriptions table
│   ├── types/env.ts                   Single source of truth for Pages Env bindings
│   └── utils/
│       ├── cors.ts                    CORS headers / preflight helper
│       ├── error-handler.ts           AppError hierarchy + JSON error body
│       ├── ids.ts                     Prefixed id + X-Device-ID extraction
│       ├── response.ts                json(), errorResponse(), re-exports
│       └── services.ts                Build the full service stack from Env
│
├── src/                      # React app
│   ├── App.tsx                       Router + legacy URL redirects
│   ├── main.tsx                      Entry
│   ├── components/
│   │   ├── transcriber/              Dashboard, Detail, KaraokePlayer
│   │   └── ui/                       Button, Card, TopNavigation, Wordmark, …
│   ├── constants/languages.ts        Whisper language table
│   ├── hooks/useTranscriptions.ts    List / upload / delete hook
│   ├── styles/globals.css            Tailwind + design tokens
│   ├── types/transcription.ts        Shared TypeScript shapes
│   └── utils/                        cn, format, device-id, logger, client
│
├── index.html
├── env.d.ts                           Node-side env types (for local Wrangler dev)
├── wrangler.toml                      Cloudflare project config
├── tailwind.config.mjs                Theme tokens (thrive / signal / sun / ink)
├── vite.config.ts                     @ → ./src alias, port 5173
├── tsconfig.json                      Frontend
├── tsconfig.functions.json            Backend
├── tsconfig.node.json                 Vite config
├── _routes.json                       Pages routing: only /api/* is a function
└── .env.example                       Front-end env template
```

---

## API surface

All endpoints are CORS-open and gated by the `X-Device-ID` header.

| Method | Path                                | Body / Params                  | Returns                            |
| ------ | ----------------------------------- | ------------------------------ | ---------------------------------- |
| `POST` | `/api/transcribe`                   | `multipart/form-data` `audio`  | The created transcription object   |
| `GET`  | `/api/transcriptions?page&limit`    | query                          | Paginated list                     |
| `GET`  | `/api/transcriptions/:id`           | —                              | Single transcription + metadata    |
| `DELETE` | `/api/transcriptions/:id`         | —                              | `{ success: true }`                |
| `GET`  | `/api/transcriptions/stats`         | —                              | Aggregate counts for the device     |
| `OPTIONS` | any                              | —                              | CORS preflight                     |

Each transcription returned by the API is augmented with computed frontend
fields (`text`, `duration`, `segments`, `speakers`, `title`, …) derived from
the D1 row + its `metadata` JSON blob — see
`TransformedTranscription` in `functions/services/transcription-service.ts`.

---

## TODO

A list of things the codebase is set up for but not yet finished. PRs welcome!

### Backend

- [ ] **Real speaker diarisation.** `functions/api/transcribe.ts:104-109` currently
      alternates `Agent` / `Customer` based on word index. Whisper doesn't
      diarise, so the next step is plugging in a diarisation model
      (e.g. pyannote-audio via a sidecar worker) and feeding the result into
      `metadata.structured.transcript`.
- [ ] **Schema migrations.** `functions/db/schema.ts` is the Drizzle source of
      truth but there's no `drizzle-kit` config or migration script. Add
      `drizzle.config.ts`, generate SQL migrations, and document
      `pnpm wrangler d1 execute`.
- [ ] **Conversations + messages endpoints.** The `conversations` and
      `conversation_messages` tables exist (`functions/db/schema.ts:33-61`)
      but no API surface is wired up — that's the upcoming real-time voice
      conversation feature.
- [ ] **Search + filters on the list endpoint.** `TranscriptionFilters` and
      `TranscriptionSort` types exist in `src/types/transcription.ts:148-157`
      but the API only supports `page` / `limit`.
- [ ] **Caching at the AI Gateway.** We're already routed through it, but no
      cache TTL is set — re-uploading the same audio still hits Workers AI.
- [ ] **Streaming / progress for long files.** Large uploads block on a single
      `fetch` to the gateway; a `ReadableStream` upload + server-sent progress
      would be nicer.
- [ ] **Real `Persona` integration.** `personaId` is stored on every
      transcription (`functions/db/schema.ts:17`, `functions/api/transcribe.ts:25`)
      but never used downstream. The idea is to bias the Whisper call
      (custom vocabulary / prompt) and the eventual analysis layer per persona.
- [ ] **R2 lifecycle policy.** Recordings currently accumulate forever in
      `TRANSCRIBER_BUCKET`. Add a lifecycle rule to expire audio after N days,
      keeping only the transcript text + VTT in D1.

### Front-end

- [ ] **Analysis tab** (`src/components/transcriber/TranscriptionDetail.tsx:154`).
      Placeholder copy says "Coming soon." Plan: sentiment per segment,
      emotion timeline, key topics, action items, call outcome.
- [ ] **Performance tab** (`src/components/transcriber/TranscriptionDetail.tsx:155`).
      Placeholder copy says "Coming soon." Plan: WPM, filler-word count,
      talk-time ratio, personalised recommendations.
- [ ] **Word-level karaoke highlighting.** `KaraokePlayer` parses VTT cues
      (sentence-level) but doesn't yet highlight individual words; the
      `whisper.words[]` array is in the metadata and ready to use.
- [ ] **Search + filter UI in the dashboard.** The search box filters in
      memory only; wire it to the API once the backend supports it.
- [ ] **Pagination controls.** The hook hard-codes page 1, size 50
      (`src/hooks/useTranscriptions.ts:37`).
- [ ] **Real persona picker in the upload form.** `TranscriptionUploadOptions.personaId`
      is accepted by the client but the UI doesn't expose it.
- [ ] **Replace `alert()` / `confirm()` with a proper toast/modal layer.**

### Tooling

- [ ] **ESLint + Prettier configs.** `pnpm lint` is wired up but no config
      files exist yet — running it currently exits with no work to do.
- [ ] **Tests.** No test runner is configured. A good starting point: Vitest
      for the React components + the magic-byte detector in
      `whisper-service.ts`.
- [ ] **CI.** Add a GitHub Actions workflow that runs `pnpm typecheck`,
      `pnpm typecheck:functions`, and `pnpm lint` on PRs.
- [ ] **Dependabot / Renovate.** Keep Cloudflare + React deps current.
- [ ] **Remove legacy redirects.** `src/App.tsx:25-26` keeps
      `/tools/transcriber/:id` alive "for one release" — drop after that.

---

## Contributing

1. Fork & branch from `main`.
2. Run `pnpm install`, then `pnpm typecheck && pnpm typecheck:functions`.
3. Keep PRs small and focused; update the TODO list when you ship one.
4. For new env vars or Cloudflare bindings, update `wrangler.toml`,
   `functions/types/env.ts`, and this README.

By contributing you agree your work is released under the MIT License (see
[LICENSE](./LICENSE)).

---

## License

[MIT](./LICENSE) © thriv.es
