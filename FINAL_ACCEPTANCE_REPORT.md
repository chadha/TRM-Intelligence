# TRM Intelligence — Final Acceptance Report

**Review date:** 2026-12-02  
**Branch:** `submission/final-acceptance-fixes`  
**Pull request:** https://github.com/chadha/TRM-Intelligence/pull/1

## Status

**Recommendation: CONDITIONAL GO.** The repository's submission claims and supporting documentation have been corrected on this branch. The public deployment and runtime acceptance checks remain unverified and are the release blockers.

## Completed in this branch

- Reconciled README and architecture descriptions with the implemented inference path: Qwen on Nebius Token Factory is primary; Gemini is a secondary fallback; GPT-OSS-120B is the recorded Nebius benchmark comparison model.
- Reconciled the evaluation suite count to 23 scenarios, including EVAL-23 property-level isolation.
- Clarified that the 4% FF&E reserve is a synthetic-demo modeling assumption, not a universal USALI-mandated rate.
- Explicitly documented that GOPPAR uses GOP divided by available room nights and does not subtract the modeled FF&E reserve.
- Qualified the model benchmark as five synthetic ground-truth scenarios, not a general accuracy claim.
- Separated Gemini upstream/quota failures from model-quality evaluation and limited claims to the single successful call.
- Marked deterministic fallback quality metrics as not comparable to LLM reasoning.
- Replaced causal-savings language with observed before/after financial variance language.
- Disclosed that governance/audit state is in-memory and resets on process restart.
- Disclosed that role-switch request headers are demo controls, not production authentication.
- Qualified market size, time-to-diagnosis, willingness-to-pay and data-residency statements as hypotheses requiring customer validation.
- Aligned the pitch outline to five minutes total, including the 90-second live demo.
- Updated `.env.example` to use GPT-OSS-120B as the baseline model for reproducing the recorded benchmark.

## Not verified / external blockers

1. **Public application deployment:** The public Shared App URL was last recorded as HTTP 404 before publication. This review could not access the private Google AI Studio deployment controls. The URL must be published and checked anonymously; `/api/bootstrap` must return HTTP 200 and indicate Nebius is configured.
2. **Runtime build and tests:** This review did not execute `npm run lint`, `npm run build`, or the live benchmark. The GitHub Actions connector reported no workflow runs for the PR head commit. These commands must be run in the actual project runtime with its configured dependencies and secrets.
3. **Live benchmark:** Do not rerun the Gemini arm repeatedly on its free-tier key; the previous benchmark recorded quota exhaustion. Preserve the recorded run and report its limitations.
4. **Pitch deck:** A public-facing pitch deck is being generated separately. The Gamma editor link is not a public share URL until generation completes and external view access is verified.
5. **Submission form:** Paste the final public product URL and public slide URL only after both have been tested in an incognito browser.

## Required final release checks

- [ ] Merge PR only after reviewing the diff and confirming the build/typecheck.
- [ ] Publish the application from Google AI Studio.
- [ ] Verify public app URL and `/api/bootstrap` anonymously.
- [ ] Run the 90-second demo once from a clean browser.
- [ ] Verify that the deployed runtime reports the expected Qwen model ID and Nebius configuration.
- [ ] Verify the pitch deck opens publicly in an incognito browser.
- [ ] Submit the exact public URLs and accurately describe any remaining prototype limitations.

## Claims that must remain qualified

- Qwen's 100% root-cause accuracy is 5/5 on the specific seeded synthetic test cases only.
- Gemini's 100% quality result applies to its one successful completed case; four other requests failed from observed upstream/quota errors.
- Historical opportunity results are observed before/after comparisons, not causal proof that an intervention produced the change.
- Opportunity recovery values are synthetic scenario estimates, not guaranteed or customer-validated savings.
- The demo's role headers demonstrate authorization logic but do not authenticate real identities.
- The demo's in-memory audit log is not durable immutable enterprise audit storage.
