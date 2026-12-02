# TRM Intelligence — 5-Minute Executive Pitch Deck Outline

**Target Length:** 5 minutes total, including the 90-second live demo. The timings below add up to exactly 5:00.  
**Core Narrative Arc:** Lead with the hotel General Manager's profitability blind spot, prove business value and market potential, show measured model advantage on Nebius Token Factory, and close with enterprise readiness.

---

### Slide 1 · Title & Value Proposition (15s)
- **Headline:** **TRM Intelligence** — Turn Fragmented Hotel Data into Profitable Executive Decisions
- **Subhead:** Total Revenue Management & Profit Intelligence for Multi-Property Hotel Groups
- **Visual:** Clean screenshot of Executive Command Center showing the exact paradox: `Occupancy +6.21 pts` | `Total Revenue +10.63%` | `GOPPAR -6.75%`.
- **Takeaway:** Revenue up + profit down is hospitality's costliest blind spot. We diagnose why, rank recovery actions, and compare observed outcomes with forecasts.

---

### Slide 2 · The Business Problem (30s) — *Criteria: Problem & Company Potential (20%)*
- **The Pain:** A typical 5-to-50 property hotel group runs Rooms (PMS), Restaurants & Bars (POS), OTAs (Channel Manager), Events (MICE), Spa, and Payroll in separate silos.
- **The Consequence:** General Managers optimize occupancy and RevPAR—while OTA commission accelerators, F&B kitchen waste, agency overtime, and unpriced MICE utilities silently erode **GOPPAR** (Gross Operating Profit per Available Room).
- **Status Quo Failure:** Month-end variance reviews can require manual Excel consolidation across departments. The time-to-diagnosis and willingness to pay are customer-discovery hypotheses that TRM Intelligence will validate through hotel-group pilots.

---

### Slide 3 · Product Solution & End-to-End GM Workflow (40s) — *Criteria: Product Value (25%)*
- **Not a Chatbot—A Closed-Loop Decision System:**
  1. **Detect:** Deterministic USALI engine flags profit anomalies across all 6 hospitality revenue streams.
  2. **Investigate:** GM asks *"Why did profitability decline despite rising occupancy?"* → 8-stage investigation pinpoints `Hotel Berlin Mitte` with ledger & TRM policy citations.
  3. **Challenge:** Built-in adversarial review highlights execution risks before money or rates change.
  4. **Approve:** Ranked recovery plan (**€167,409/month** across 5 actions, led by `OPP-BER-001` at `€56,304/mo`) requires explicit GM sign-off.
  5. **Verify:** Post-period-close ledger tracking shows observed post-implementation financial variance (e.g., `OPP-MUC-001`: €34,614 observed vs. €34,500 forecast, `+0.33%` (before/after comparison, not causal attribution)).

---

### Slide 4 · Architecture: Deterministic Finance + Open-Weight Reasoning (30s) — *Criteria: Technical Execution & Token Factory (20%)*
- **Design Principle:** *Never ask an LLM to do USALI accounting math.*
- **Two-Layer Stack:**
  - **Layer 1 (Deterministic Financial Core):** Pure TypeScript USALI engine (`23/23` deterministic evals passing = `100%`), RAG policy store (Total Revenue Management principles + historical cases), and anomaly detector.
  - **Layer 2 (Nebius Token Factory Reasoning):** Server-side OpenAI-compatible client invoking **`Qwen/Qwen3-30B-A3B-Instruct-2507`** with strict Zod schema enforcement (`InvestigationSynthesisSchema`), evidence citation verification, and a `1.6 ms` deterministic fallback floor.
- **Security:** Zero frontend API keys, HTTPS host allowlist, tenant + property-level RBAC enforced on every API route.

---

### Slide 5 · Measured Model Advantage on Nebius Token Factory (40s) — *Criteria: Measurable Model Advantage (20%)*
- **Reproducible 4-Arm, 8-Metric Ground-Truth Benchmark (`BENCH-RUN-500528`, Seed `20261001`):**
  - **`Qwen/Qwen3-30B-A3B-Instruct-2507` (Nebius Primary):** **100%** root-cause accuracy (5/5 seeded scenarios only) | **100%** Financial Explanation | **100%** Evidence Coverage | **100%** Opportunity Precision | **89.33%** Recall | **100%** Schema Validity | **0%** Failure Rate | **$0.000539 / investigation**.
  - **vs. `openai/gpt-oss-120b` (Nebius Open Baseline):** `Qwen3-30B-A3B` beats the 120B model on root-cause accuracy (**100% vs. 60%**) at **2.55x lower cost** (`$0.000539` vs. `$0.001375`).
  - **vs. `gemini-4-hydrogen` (Closed Cloud Baseline):** lower observed cost than the single completed Gemini call (`$0.000539` vs. `$0.003625`); Gemini completed only 1/5 cases, with four service/quota failures, so this is not a robust model-quality comparison.
- **Honest Trade-Offs Highlighted:** Slightly higher latency (`14.4s` vs. `12.1s` for `gpt-oss-120b`) and narrower opportunity recall (`89.33%` vs. `100%` because `Qwen3-30B-A3B` focuses on top-priority fixes).

---

### Slide 6 · Live Product Demonstration (90s) — *Criteria: Demo Clarity (10%)*
- Execute the live path from [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md):
  1. Show the Occupancy ↑ / GOPPAR ↓ paradox on Command Center.
  2. Run the live Nebius investigation on *"Why did our profitability decline despite increasing occupancy?"*
  3. Approve `OPP-BER-001` in Opportunity Center + show `OPP-MUC-001` observed post-close baseline comparison + live audit log.
  4. Switch role to `Property Viewer` to demonstrate instant property-level isolation.

---

### Slide 7 · Responsible Enterprise Design (20s) — *Criteria: Responsible Design (5%)*
- **Human-in-the-Loop:** Decision-support only—zero autonomous rate or staffing edits.
- **Data Isolation:** Verified server-enforced property RBAC (`Property Viewer` gets `200` on `PROP-BER`, `403` on `PROP-MUC` and all mutations) and multi-tenant header enforcement (`403` on mismatched tenant).
- **Transparency:** Explicit synthetic dataset disclosure (`seed=20261001`), append-only in-memory audit logs held for the running prototype process, and forecast-vs-realized impact separation.

---

### Slide 8 · Market Potential & Go-To-Market (35s) — *Criteria: Problem & Company Potential (20%)*
- **ICP:** Mid-market & enterprise multi-property hotel groups (5–100 properties (initial ICP hypothesis; size and willingness to pay require customer validation)) using Opera/Mews PMS, Micros POS, and USALI accounting.
- **Why Open-Weight on Nebius Wins Enterprise Deals:** Open-weight deployment can offer provider choice and more control over model selection. Data residency, contractual protections and total cost must be validated for each customer deployment; the current demo does not establish enterprise compliance or willingness to pay.
- **Expansion Path:** Read-only USALI & PMS/POS connectors → daily GOPPAR variance monitoring → group-wide CFO & GM profit governance platform.
