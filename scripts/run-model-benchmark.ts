import 'dotenv/config';
import { buildSyntheticDataset } from '../src/server/data/syntheticDataset.ts';
import { FinancialIntelligenceEngine } from '../src/server/engine/financialEngine.ts';
import { DecisionGovernanceStore } from '../src/server/governance/decisionStore.ts';
import { runModelAdvantageBenchmark } from '../src/server/evaluation/modelBenchmark.ts';

async function main() {
  const dataset = buildSyntheticDataset(20261001);
  const engine = new FinancialIntelligenceEngine(dataset);
  const store = new DecisionGovernanceStore(engine);

  console.log('Running TRM Intelligence Reproducible Model Advantage Benchmark (seed=20261001)...');
  const report = await runModelAdvantageBenchmark(engine, store);

  console.log(`\nBenchmark ID: ${report.benchmarkId} | Executed: ${report.executedAt}`);
  console.log(`Nebius Token Factory Configured: ${report.nebiusConfigured} | Gemini Baseline Configured: ${report.geminiConfigured}`);
  console.log('--------------------------------------------------------------------------------------------');

  for (const arm of report.arms) {
    console.log(`\n[${arm.role}] ${arm.label}`);
    console.log(`  Status: ${arm.executionStatus} — ${arm.statusNote}`);
    if (arm.executionStatus !== 'CREDENTIALS_REQUIRED') {
      console.log(`  Root-Cause Accuracy:        ${arm.rootCauseAccuracyPct}%`);
      console.log(`  Financial Correctness:      ${arm.financialExplanationCorrectnessPct}%`);
      console.log(`  Evidence Coverage:          ${arm.evidenceCoveragePct}%`);
      console.log(`  Opportunity Precision/Rec:  ${arm.opportunityPrecisionPct}% / ${arm.opportunityRecallPct}%`);
      console.log(`  Structured Output Validity: ${arm.structuredOutputValidityPct}%`);
      console.log(`  Latency (Avg / P95):        ${arm.avgLatencyMs}ms / ${arm.p95LatencyMs}ms`);
      console.log(
        `  Cost / Investigation:       ${arm.avgCostPerInvestigationUsd !== null ? `$${arm.avgCostPerInvestigationUsd.toFixed(6)}` : 'N/A'}`
      );
      console.log(`  Failure Rate:               ${arm.failureRatePct}%`);
      if (arm.auditorModelId) {
        console.log(`  Auditor Model:              ${arm.auditorModelId}`);
        console.log(
          `  Auditor Added Latency:      ${typeof arm.auditorAvgLatencyMs === 'number' ? `+${arm.auditorAvgLatencyMs}ms` : 'N/A'}`
        );
        console.log(
          `  Auditor Added Cost:         ${typeof arm.auditorAvgCostUsd === 'number' ? `+$${arm.auditorAvgCostUsd.toFixed(6)}` : 'N/A'}`
        );
        console.log(
          `  Auditor Schema Validity:    ${typeof arm.auditorSchemaValidityPct === 'number' ? `${arm.auditorSchemaValidityPct}%` : 'N/A'}`
        );
        console.log(
          `  Unsupported Claim Catch:    ${typeof arm.unsupportedClaimCatchRatePct === 'number' ? `${arm.unsupportedClaimCatchRatePct}%` : 'N/A'}`
        );
      }
    }
  }
}

main().catch((err) => {
  console.error('Benchmark execution failed:', err);
  process.exit(1);
});
