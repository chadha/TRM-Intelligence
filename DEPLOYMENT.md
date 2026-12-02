# TRM Intelligence — Deployment, Public Access & Demo Guide

This guide documents the current deployment status of TRM Intelligence, how judges access the hosted application without local setup, how to test all user roles, and how server-side environment variables are configured.

---

## 1. Hosted Application URLs & Current Publish Status

TRM Intelligence runs on Google AI Studio Cloud Run (port `3000`, Node.js + Express backend + Vite React frontend).

| Endpoint | URL | Current Verified Status | Audience |
|---|---|---|---|
| **Public Shared App URL** | `https://ais-pre-u6ziy6kba6t6g2ps3wxzpi-709811350642.europe-west3.run.app` | **Last recorded status: HTTP 404 (2026-12-02, before publication)** — publication must be completed and rechecked from an anonymous browser before submission | **Judges & external browsers (no AI Studio login required once published)** |
| **Development Preview URL** | `https://ais-dev-u6ziy6kba6t6g2ps3wxzpi-709811350642.europe-west3.run.app` | **HTTP 200 in the previously tested authenticated AI Studio dev preview; not a public judges link** | Developer / owner only |
| **Local Dev Server** | `http://localhost:3000` | **Previously reported HTTP 200 in the local development runtime; not independently re-tested in this review** | Runtime container |

### Required One-Click Action Before Submitting to Judges
Because the public Shared App URL (`ais-pre-...`) currently returns **HTTP 404**, the project owner must perform **one final UI step** in Google AI Studio before sharing the URL with judges:
1. Click **Share** / **Deploy App** in the Google AI Studio toolbar and enable public access.
2. Verify `https://ais-pre-u6ziy6kba6t6g2ps3wxzpi-709811350642.europe-west3.run.app/api/bootstrap` returns HTTP `200` JSON with `"nebiusConfigured": true` in an incognito browser window.
3. Submit that verified public URL to the hackathon portal.

---

## 2. Demo Access & Role-Switching Instructions

**No login or password is required for judges.** The application is designed to boot directly into the preloaded synthetic portfolio (**Aurelia Hospitality Group**, 5 properties, 13 months `2025-10`–`2026-10`, seed `20261001`) as **Katrin Lindner (General Manager)**.

Judges can test all four enterprise personas immediately via the **Role Switcher** in the top navigation bar (which sets server-validated `x-trm-role` and `x-trm-actor` headers):

| Demo Persona | Role | Property Access | Governance Permissions |
|---|---|---|---|
| **Katrin Lindner** *(Default)* | `General Manager` | All 5 properties (`GROUP`) | Full view, run AI investigations, approve/reject opportunities, record post-close outcomes |
| **Marcus Sterling** | `Group Revenue Manager` | All 5 properties (`GROUP`) | Full view, run AI investigations, approve/reject opportunities |
| **Dr. Clara Lindqvist** | `Finance Director` | All 5 properties (`GROUP`) | Full view, run AI investigations, approve/reject opportunities, audit & eval oversight |
| **Lukas Weber** | `Property Viewer` | **`PROP-BER` (Hotel Berlin Mitte) ONLY** | Read-only scoped to Berlin; server returns **HTTP 403** on other properties and all decision mutations |

---

## 3. Environment Variables & Server-Side Secrets

All AI credentials are stored server-side via AI Studio Secrets / Cloud Run environment variables (never exposed to the frontend bundle):

| Variable | Required | Purpose | Current Server Status |
|---|---|---|---|
| `NEBIUS_API_KEY` | Yes (for live open-model reasoning) | Authenticates server-side calls to Nebius Token Factory (`api.tokenfactory.nebius.com`) | **Reported configured in the prior runtime check; re-verify in the deployed revision** |
| `NEBIUS_BASE_URL` | Optional | Defaults to `https://api.tokenfactory.nebius.com/v1` (allowlist-enforced HTTPS only) | Default active |
| `NEBIUS_MODEL` | Optional | Preferred Nebius open model slug; auto-resolves via `GET /v1/models` if retired/unset | Resolved live to `Qwen/Qwen3-30B-A3B-Instruct-2507` |
| `NEBIUS_BASELINE_MODEL` | Optional | Secondary open model for benchmark comparison | Resolved live to `openai/gpt-oss-120b` |
| `GEMINI_API_KEY` | Optional | Closed-model benchmark baseline & secondary fallback (`gemini-4-hydrogen`) | **Reported configured in the prior runtime check; free-tier quota applies** |

See `.env.example` for template definitions (no real keys committed).

---

## 4. Production Build & Startup Commands

- **Build Frontend:** `npm run build` (Vite builds production SPA into `dist/`)
- **Start Production Server:** `npm start` (`NODE_ENV=production tsx server.ts` serving API + static `dist/` on port `3000`)
- **Development Server:** `npm run dev` (`tsx server.ts` mounting Vite middleware on port `3000`)
- **Run CLI Benchmark:** `npm run benchmark` (executes `scripts/run-model-benchmark.ts`)
- **Type Check / Lint:** `npm run lint` (`tsc --noEmit`)

---

## 5. Pre-Submission Smoke-Test Checklist (previous local checks; public deployment still requires verification)

- [x] `GET /api/command-center` returns deterministic KPIs (`Occ 80.72%`, `GOPPAR €82.78 / -6.75% MoM`, `5` active opportunities).
- [x] `POST /api/investigations/run` executes live against **Nebius Token Factory (`Qwen/Qwen3-30B-A3B-Instruct-2507`)**, returns typed executive synthesis + 8 agent traces + ledger/RAG citations.
- [x] `POST /api/opportunities/OPP-BER-001/decision` records GM approval and appends to append-only in-memory audit log (resets on server restart) (`OPPORTUNITY_APPROVED`).
- [x] `POST /api/opportunities/OPP-BER-001/record-outcome` records observed post-close baseline variance (`POST_PERIOD_CLOSE_RECORDED`).
- [x] `Property Viewer` RBAC enforces `200` on `PROP-BER`, `403` on `PROP-MUC`, and `403` on approval mutations; mismatched `x-trm-tenant` returns `403`.
- [x] `GET /api/evaluations` passes `23/23 (100%)`.
- [x] `POST /api/benchmarks/model-advantage/run` completes live 4-arm, 8-metric benchmark (`BENCH-RUN-500528`).
- [x] Zero book PDFs in repository or build output (`*.pdf` ignored in `.gitignore`).
- [ ] **Owner Action Pending:** Click **Share / Deploy** in AI Studio UI so `https://ais-pre-u6ziy6kba6t6g2ps3wxzpi-709811350642.europe-west3.run.app` returns HTTP `200` publicly for judges.


## 6. Important prototype access and persistence limitations

The public demo role switcher uses client-selectable `x-trm-role` and `x-trm-actor` headers. These support demonstration of server-side authorization rules but do not authenticate a real user. Do not treat the public prototype as a production-secure multi-tenant service or use real customer data. Replace demo headers with verified OIDC/SSO identity before production. Decision state and audit entries are in-memory and reset on process restart; they are not durable records. The public deployment status in this file is historical until the published URL is rechecked anonymously.
