# TRM Intelligence — Model Usage & Inference Architecture

This document provides a complete, factual inventory of every AI model invoked by TRM Intelligence, its exact runtime provider, its narrow role in the decision-support workflow, and why it was selected.

---

## 1. Strict Separation of Math and Language Models

TRM Intelligence enforces a **Zero-LLM-Arithmetic** rule:
- **Deterministic Financial Engine (`src/server/engine/financialEngine.ts`)**: Computes 100% of hospitality KPIs (Occupancy, ADR, RevPAR, TRevPAR, NRevPAR, GOPPAR, GOP, Departmental Margins, Labour Ratio, Distribution Ratio, MoM/YoY/Budget variances, and anomaly z-scores/thresholds) directly in TypeScript from structured USALI ledger records.
- **Language Models**: Never calculate financial ratios. They receive verified deterministic numbers, anomalies, active opportunities, and retrieved RAG policy documents, and are strictly responsible for **executive reasoning, root-cause synthesis, evidence citation mapping, adversarial risk challenge, and structured decision brief generation**.

---

## 2. Open-Weight Models via Nebius Token Factory (Primary Runtime)

All live AI investigations attempt server-side inference through **Nebius Token Factory first** (`https://api.tokenfactory.nebius.com/v1/chat/completions`) using OpenAI-compatible JSON-object completions and server-side authentication (`process.env.NEBIUS_API_KEY`).

### A. Primary Production Open Model
- **Model ID:** `Qwen/Qwen3-30B-A3B-Instruct-2507`
- **Provider:** Nebius Token Factory Serverless (`api.tokenfactory.nebius.com`)
- **Published Pricing Reference:** `$0.10 / 1M input tokens`, `$0.30 / 1M output tokens`
- **Exact Roles in Application:**
  1. **Executive Question Synthesis (`executiveAnswer.headline`, `whatHappened`, `whyItHappened`)**: Translates multi-property variance tables and departmental breakdowns into concise GM-ready explanations anchored to exact verified figures.
  2. **Root-Cause & Primary Property Attribution (`primaryPropertyId`, `identifiedRootCauses`)**: Connects cross-departmental anomalies (e.g., OTA commission spikes + F&B waste/overtime + housekeeping overtime at `PROP-BER`) to the primary driver property.
  3. **Evidence Provenance Mapping (`citedEvidenceRefs`)**: Explicitly links conclusions to verified General Ledger references (`GL-BER-2026-10-ROOMS`, `GL-BER-2026-10-FB_RESTAURANTS`), anomaly IDs, and Total Revenue Management RAG documents (`KB-TRM-001..004`, `KB-KPI-001..002`).
  4. **Adversarial Challenge & Decision Framing (`supervisorFraming`, `rootCauseNarrative`, `riskChallengeSummary`, `decisionBriefSummary`)**: Surfaces execution risks (e.g., short-term volume dip when deactivating OTA boosters) before the GM approves an action.
  5. **Opportunity Prioritization (`recommendedOpportunityIds`)**: Selects the specific recovery actions (`OPP-BER-001`, etc.) relevant to the GM's question.
- **Why Selected:**
  - **100% root-cause accuracy** and **100% structured Zod schema validity** across all 5 ground-truth benchmark scenarios (`BENCH-RUN-500528`).
  - **0% failure rate** on Nebius Token Factory serverless endpoints.
  - **Ultra-low unit economics:** Average **$0.000539 per investigation** (~2.55x lower observed inference cost than `openai/gpt-oss-120b` on Nebius; Gemini cost comparison is limited to one successful call and is not statistically robust).
  - **Open-weight sovereignty & auditability:** Multi-property hotel groups handling sensitive P&L and payroll data benefit from open-weight models deployable on European cloud infrastructure (Nebius) without closed-model lock-in.

### B. Secondary Open Model Baseline (Benchmark Arm Only)

The recorded benchmark run `BENCH-RUN-500528` used `openai/gpt-oss-120b` as its secondary Nebius arm. Keep `NEBIUS_BASELINE_MODEL` explicitly set to that model when reproducing this exact comparison; the application can resolve a different available model if the configured ID is unavailable, so always record the resolved model ID with each benchmark run.
- **Model ID:** `openai/gpt-oss-120b`
- **Provider:** Nebius Token Factory Serverless (`api.tokenfactory.nebius.com`)
- **Published Pricing Reference:** `$0.15 / 1M input tokens`, `$0.60 / 1M output tokens`
- **Exact Role:** Evaluated side-by-side inside the reproducible Model Advantage Benchmark (`POST /api/benchmarks/model-advantage/run` and `npm run benchmark`) to verify whether a larger 120B open-weight model outperforms the 30B-A3B MoE instruct model on identical hospitality investigation prompts.
- **Observed Outcome:** Slightly faster average latency (`12,127 ms` vs. `14,382 ms`) and higher recall (`100%` vs. `89.33%`), but **lower root-cause accuracy (`60%` vs. `100%`)** and **2.55x higher cost per investigation (`$0.001375` vs. `$0.000539`)**.

### C. Live Catalog Auto-Resolution (`GET /v1/models`)
To prevent environment slug drift (for example, if `NEBIUS_MODEL` is set to a retired slug like `Qwen/Qwen3-32B`), `resolveActiveNebiusModels()` queries Nebius Token Factory's live `/v1/models` catalog (25 active models observed on the configured account) and automatically resolves to the highest-priority active open instruct model (`Qwen/Qwen3-30B-A3B-Instruct-2507`).

---

## 3. Closed Models Used & Their Exact Roles

- **Model ID:** `gemini-4-hydrogen` (Google Gemini API via `@google/genai`)
- **Published Pricing Reference:** `$0.50 / 1M input tokens`, `$3.00 / 1M output tokens`
- **Exact Roles (Strictly Limited):**
  1. **Closed-Model Benchmark Baseline (`gemini-cloud-baseline` arm):** Runs identical grounded hospitality prompts with structured JSON output schema inside the reproducible Model Advantage Benchmark to measure accuracy, cost, latency, and reliability against Nebius Token Factory open models.
  2. **Secondary Emergency Fallback (only if Nebius is unavailable/unconfigured):** In production investigations (`runMultiAgentInvestigation`), Nebius Token Factory is always invoked first. `gemini-4-hydrogen` is only attempted if `NEBIUS_API_KEY` is missing or the Nebius call errors out; if Gemini also fails, the platform falls back to the **Deterministic USALI Engine Fallback**.
- **Not Used For:** Financial calculations, RBAC enforcement, anomaly detection, or primary live investigations when Nebius Token Factory is configured.

---

## 4. Schema Validation & Fallback Chain

Every model response passes through `InvestigationSynthesisSchema` (Zod) in `src/server/llm/nebiusTokenFactory.ts`:
- Enforces required executive fields, valid property enum (`PROP-BER`..`PROP-AMS`), opportunity ID regex (`^OPP-[A-Z]{3}-\d{3}$`), non-empty root causes, and explicit evidence citations (`citedEvidenceRefs`).
- **Execution Cascade:**
  1. **Tier 1 (Primary):** Nebius Token Factory (`Qwen/Qwen3-30B-A3B-Instruct-2507`) — live open-weight reasoning.
  2. **Tier 2 (Secondary Cloud Fallback):** Gemini (`gemini-4-hydrogen`) — only if Tier 1 fails or is unconfigured.
  3. **Tier 3 (Guaranteed Deterministic Floor):** Deterministic USALI Synthesizer (`deterministic-usali-engine-v1`) — 1.6 ms latency, `$0.00` cost, 100% schema valid.

---

## 5. Server-Side Credential Hygiene

- `NEBIUS_API_KEY`, `NEBIUS_BASE_URL`, `NEBIUS_MODEL`, and `GEMINI_API_KEY` are read **exclusively inside Node.js server modules** (`src/server/llm/nebiusTokenFactory.ts`).
- `NEBIUS_BASE_URL` is allowlist-validated (`api.tokenfactory.nebius.com`, `api.studio.nebius.ai`, `api.studio.nebius.com`) over HTTPS only to prevent SSRF.
- **Zero API keys or secrets** are ever bundled into Vite client code (`src/client/*`) or returned by any `/api/*` response.
