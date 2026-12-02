<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hero/hero-dark.png">
  <img alt="TRM Intelligence in three layers: hotel revenue flowing to GOP, the 8-agent investigation ending in human approval, and the system architecture" src="docs/hero/hero-light.png">
</picture>

# TRM Intelligence

**Find out why a hotel group is busier but less profitable, decide what to do, and check whether it worked.**

[![Live demo](https://img.shields.io/badge/live_demo-open-bf4520?style=flat-square)](https://trm-intelligence-production.up.railway.app/)
![TypeScript](https://img.shields.io/badge/TypeScript-555555?style=flat-square)
![React 19](https://img.shields.io/badge/React-19-555555?style=flat-square)
![Express](https://img.shields.io/badge/Express-4-555555?style=flat-square)

**[Open the live demo](https://trm-intelligence-production.up.railway.app/)** · **[Presentation (PDF)](https://assets.api.gamma.app/export/pdf/ii9wwnh2rnukmry/3e57a11e377c26fd711b924b564370bc/TRM-Intelligence-or-5-Minute-Hackathon-Pitch.pdf)** · [Product case](#why-it-matters) · [How it works](#how-it-works) · [Model results](#why-this-model) · [Glossary](#glossary) · [Quick start](#quick-start) · [Documentation](#documentation)

TRM Intelligence is a decision-support prototype for General Managers, Group Revenue Managers and Finance Directors who run several hotels. TRM stands for Total Revenue Management. New to hotel abbreviations? Start with the [glossary](#glossary).

Built by `team_SoloSpark`.

## The problem

In the October 2026 demo data, the hotels are fuller and revenue is up, yet profit per available room (GOPPAR) is down:

| Occupancy | Total revenue | GOPPAR |
| :---: | :---: | :---: |
| 80.72% | €7.53M | €82.78 |
| **+6.21 pts** on last month | **+10.63%** on last month | **-6.75%** on last month |

The causes sit in different systems: booking commissions, kitchen waste and agency overtime. TRM Intelligence brings them together and ranks what to do next.

[![Group Command Center showing revenue and occupancy up while GOPPAR is down](docs/screenshots/command-center.png)](https://trm-intelligence-production.up.railway.app/)

## Why it matters

**Who it is for:** groups running several full-service hotels. The General Manager is the main user, alongside revenue and finance leaders.

**What it answers:**

| Question | Answer in the demo data |
| :--- | :--- |
| Where are we losing profit? | Mostly Hotel Berlin Mitte, where GOPPAR fell 38% in a month |
| Why? | Booking commissions, kitchen waste and agency overtime |
| Which areas underperform? | Profit and loss by hotel and by six departments |
| What could we recover? | Five ranked actions, estimated at €167k per month |
| What should we do next? | A decision brief, with each action left to a manager |
| Did it work? | Observed results compared with forecast after month-end |

**Where it could go:** the same accounting structure (USALI) is used across the hotel industry, so the approach could extend to regional and global chains. Time saved and willingness to pay are still assumptions to test with hotel groups.

Read the [full product case](SUBMISSION.md) or view the [5-minute presentation](https://assets.api.gamma.app/export/pdf/ii9wwnh2rnukmry/3e57a11e377c26fd711b924b564370bc/TRM-Intelligence-or-5-Minute-Hackathon-Pitch.pdf) (PDF).

## Try it

The [live demo](https://trm-intelligence-production.up.railway.app/) needs no login and uses only synthetic data.

1. **Group Command Center:** see occupancy rise while GOPPAR falls.
2. **AI Investigation Center:** ask why profitability declined and follow the eight steps.
3. **Opportunity Center:** review `OPP-BER-001` and approve it.
4. **Decision & Impact:** compare forecast with observed results.
5. Switch the role to **Property Viewer:** it sees only Berlin and cannot approve anything.

When last checked on 2 December 2026, the live demo had no model API key configured. Investigations there use the built-in deterministic text, not a live language model. For a timed walkthrough, see the [90-second demo script](DEMO_SCRIPT.md).

## What it does

| Screen | What you can do |
| :--- | :--- |
| **Group Command Center** | Compare five hotels and spot profit problems |
| **Profitability Intelligence** | Trace revenue to profit by hotel, month and department |
| **AI Investigation Center** | Ask a question and get a cited explanation |
| **Opportunity Center** | Compare actions by impact, confidence, effort and risk |
| **Decision & Impact** | Approve actions and compare forecast with observed results |
| **Evaluation Center** | Run the 23 checks and the model benchmark |

## How it works

### Business flow

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/business-dark.png">
  <img alt="Business flow: hotel data is used to detect, explain and recommend; a manager approves, the hotel acts, and results are measured at the next monthly close" src="docs/diagrams/business-light.png">
</picture>

### Agentic flow

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/agents-dark.png">
  <img alt="Agentic flow: a question passes through eight agents that read the financial engine and policies; step 7 uses Nebius, then Gemini, then code; a person approves" src="docs/diagrams/agents-light.png">
</picture>

Three design rules:

- **Code does the maths.** The [financial engine](src/server/engine/financialEngine.ts) calculates every KPI. The language model only explains verified figures.
- **People decide.** No agent can approve an action, and an action cannot be marked as implemented before approval.
- **Forecasts are not results.** An action shows no observed profit until figures from a closed month are recorded.

## Why this model

The main model is the open-weight `Qwen/Qwen3-30B-A3B-Instruct-2507`, served by Nebius Token Factory. It was compared with a larger open model on the same five synthetic cases:

| Result | Qwen3 30B | gpt-oss-120b |
| :--- | ---: | ---: |
| Correct root cause | **5 of 5** | 3 of 5 |
| Cost per investigation | **$0.000539** | $0.001375 |
| Valid structured output | 100% | 100% |
| Relevant actions found | 89.33% | **100%** |
| Average response time | 14.4 s | **12.1 s** |

Qwen found the cause more often at 2.55 times lower cost, but was slower and missed some actions. Gemini completed only one of five cases because of quota and availability errors, so it is not ranked here. Five cases are too few to prove general accuracy. See the [method and full results](MODEL_BENCHMARK.md).

## Glossary

| Term | In plain language |
| :--- | :--- |
| **TRM** | Total Revenue Management: revenue from the whole hotel, not only rooms |
| **Occupancy** | Share of available rooms that were sold |
| **ADR** | Average price of a room that was sold |
| **RevPAR** | Room revenue per available room |
| **TRevPAR** | Revenue from all departments per available room |
| **GOP** | Gross Operating Profit: what remains after operating costs |
| **GOPPAR** | GOP per available room, used to compare hotels |
| **OTA** | Online travel agency, such as Booking.com, which charges commission |
| **F&B** | Food and beverage |
| **USALI** | Standard accounting layout for hotels |

The [full glossary](GLOSSARY.md) explains 51 terms, with an A–Z index.

## Quick start

You need [Bun](https://bun.sh) and Node.js 20.19+ or 22.12+. Install with Bun: plain `npm install` currently fails because the pinned `esbuild` version conflicts with Vite 8.

```bash
git clone https://github.com/chadha/TRM-Intelligence.git
cd TRM-Intelligence
bun install
bun run dev
```

Open <http://localhost:3000>. No API key is required: without one, investigations use deterministic text.

### Use a live model

Copy `.env.example` to `.env`, then set the keys you have:

| Variable | Purpose |
| :--- | :--- |
| `NEBIUS_API_KEY` | Primary model, through Nebius Token Factory |
| `NEBIUS_MODEL` | Optional. Defaults to `Qwen/Qwen3-30B-A3B-Instruct-2507` |
| `GEMINI_API_KEY` | Optional fallback if Nebius is missing or fails |
| `PORT` | Optional. Defaults to `3000` |

Keys stay on the server. Never commit `.env` or prefix a key with `VITE_`.

### Commands

| Command | What it does |
| :--- | :--- |
| `bun run dev` | Start the API and web app for development |
| `bun run lint` | Check types |
| `bun run build` | Build the web app into `dist/` |
| `bun run start` | Serve the production build |
| `bun run benchmark` | Compare models; needs API keys and may incur cost |

Railway builds and starts the app using [railway.json](railway.json).

## Quality checks

The Evaluation Center runs **23 scenarios** covering financial maths, anomaly detection, evidence and access rules. All 23 passed on the live demo on 2 December 2026.

Other safeguards: model output is checked against a strict schema, API keys stay on the server, and the server blocks access to hotels outside a user's role.

## Project structure

```text
server.ts              Express API and web server
src/client/            React screens
src/server/agents/     Eight-step investigation
src/server/engine/     Financial calculations
src/server/llm/        Nebius and Gemini calls
src/server/rag/        Policy and knowledge search
src/server/governance/ Decisions and audit log
src/server/security/   Roles and property access
src/server/evaluation/ Scenarios and model benchmark
src/server/data/       Synthetic data and connector interfaces
src/shared/            Shared types
docs/                  Images and diagram sources
```

## Prototype limits

- **Synthetic data only.** Five fictional hotels and 13 months (October 2025 to October 2026), generated with seed `20261001`.
- **No live hotel systems.** PMS, POS, ERP, WFM and CRS connectors are interfaces only.
- **No real login.** The role switcher uses request headers that anyone can change. Do not enter real customer data.
- **No database.** Decisions and the audit log reset when the server restarts.
- **Estimates are not guarantees.** The €167k per month is a scenario estimate. Across the two measured actions, €45.5k was observed against €58.5k forecast: Munich met its forecast and Zurich did not. A before-and-after comparison does not prove cause.

See [SECURITY.md](SECURITY.md) and [RESPONSIBLE_AI.md](RESPONSIBLE_AI.md) for what production use would require.

## Documentation

| Topic | Documents |
| :--- | :--- |
| **Start here** | [Glossary](GLOSSARY.md) · [Product spec](PRODUCT_SPEC.md) · [Architecture](ARCHITECTURE.md) |
| **Business** | [Revenue model](HOSPITALITY_REVENUE_MODEL.md) · [Business rules](TRM_BUSINESS_RULES.md) · [Domain knowledge](DOMAIN_KNOWLEDGE.md) · [Book mapping](BOOK_TO_PRODUCT_MAPPING.md) |
| **Data and KPIs** | [KPI definitions](KPI_DEFINITIONS.md) · [Financial formulas](KPI_AND_FINANCIAL_FORMULAS.md) · [Domain model](DOMAIN_MODEL.md) · [Data dictionary](DATA_DICTIONARY.md) |
| **Agents and models** | [Agent design](AGENT_DESIGN.md) · [Agent contracts](AGENT_CONTRACTS.md) · [Model usage](MODEL_USAGE.md) · [Model benchmark](MODEL_BENCHMARK.md) |
| **Quality and safety** | [Evaluation](EVALUATION.md) · [Evaluation framework](EVALUATION_FRAMEWORK.md) · [Security](SECURITY.md) · [Responsible AI](RESPONSIBLE_AI.md) |
| **Delivery** | [Deployment](DEPLOYMENT.md) · [Implementation plan](IMPLEMENTATION_PLAN.md) · [Acceptance report](FINAL_ACCEPTANCE_REPORT.md) |
| **Product case** | [Full product case](SUBMISSION.md) · [Presentation](https://assets.api.gamma.app/export/pdf/ii9wwnh2rnukmry/3e57a11e377c26fd711b924b564370bc/TRM-Intelligence-or-5-Minute-Hackathon-Pitch.pdf) · [Evidence map](HACKATHON_JUDGING_EVIDENCE.md) · [Pitch outline](PITCH_DECK_OUTLINE.md) · [Demo script](DEMO_SCRIPT.md) |
