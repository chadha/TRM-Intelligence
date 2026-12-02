import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import type {
  ConnectorDefinition,
  DataQualityCheckResult,
  EvaluationSuiteReport,
  ModelBenchmarkReport,
} from '../../shared/types.ts';
import { BrassHairline, SILK_EASE, STAGGER_CONTAINER, STAGGER_ITEM, TactileButton } from './MotionPrimitives.tsx';

interface EvaluationCenterViewProps {
  report: EvaluationSuiteReport | null;
  benchmarkReport: ModelBenchmarkReport | null;
  nebiusConfigured: boolean;
  nebiusPrimaryModel: string;
  dataQualityChecks: DataQualityCheckResult[];
  connectors: ConnectorDefinition[];
  running: boolean;
  runningBenchmark: boolean;
  onRunSuite: () => Promise<void>;
  onRunBenchmark: () => Promise<void>;
}

export const EvaluationCenterView: React.FC<EvaluationCenterViewProps> = ({
  report,
  benchmarkReport,
  nebiusConfigured,
  nebiusPrimaryModel,
  dataQualityChecks,
  connectors,
  running,
  runningBenchmark,
  onRunSuite,
  onRunBenchmark,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [expandedScenario, setExpandedScenario] = useState<string | null>('EVAL-05');

  const scenarios = useMemo(() => {
    if (!report) return [];
    if (categoryFilter === 'ALL') return report.scenarios;
    return report.scenarios.filter((s) => s.category === categoryFilter);
  }, [report, categoryFilter]);

  if (!report) {
    return <div className="h-64 hotel-surface animate-pulse" />;
  }

  const metricCards = [
    {
      label: 'Financial Calculation Accuracy',
      value: `${report.metrics.financialCalculationAccuracyPct.toFixed(0)}%`,
      sub: 'Deterministic arithmetic',
    },
    {
      label: 'Root Cause Accuracy',
      value: `${report.metrics.rootCauseAccuracyPct.toFixed(0)}%`,
      sub: 'Seeded ground truth',
    },
    {
      label: 'Evidence Traceability',
      value: `${report.metrics.evidenceTraceabilityPct.toFixed(0)}%`,
      sub: 'Source ref coverage',
    },
    {
      label: 'Recommendation Quality',
      value: `${report.metrics.recommendationQualityPct.toFixed(0)}%`,
      sub: 'Complete dossier check',
    },
    {
      label: 'Agent Execution Success',
      value: `${report.metrics.agentExecutionSuccessPct.toFixed(0)}%`,
      sub: 'Tool & reconciliation',
    },
    {
      label: 'Human Approval Rate',
      value: `${report.metrics.humanApprovalRatePct.toFixed(0)}%`,
      sub: 'From live governance store',
    },
    {
      label: 'Forecast vs. Actual Accuracy',
      value:
        report.metrics.forecastVsActualAccuracyPct !== null
          ? `${report.metrics.forecastVsActualAccuracyPct.toFixed(1)}%`
          : 'Pending',
      sub: 'Verified closed cohorts',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Reproducible Model Advantage Benchmark (Nebius Token Factory vs Baseline) */}
      <div className="hotel-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[var(--text-muted)] font-mono">
              Nebius Token Factory ({nebiusPrimaryModel}) ·{' '}
              {nebiusConfigured ? 'Live Credentials Ready' : 'Server NEBIUS_API_KEY Not Set'} · Identical Ground-Truth
              Inputs
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mt-0.5">
              Reproducible Model Advantage Benchmark (5 Ground-Truth Scenarios)
            </h2>
          </div>
          <TactileButton
            type="button"
            variant="secondary"
            disabled={runningBenchmark}
            onClick={onRunBenchmark}
            className="px-4 py-2 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${runningBenchmark ? 'animate-spin' : ''}`} />
            <span>
              {runningBenchmark
                ? 'Running Benchmark...'
                : benchmarkReport
                  ? 'Re-run Model Benchmark'
                  : 'Run Model Benchmark'}
            </span>
          </TactileButton>
        </div>

        {benchmarkReport ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28, ease: SILK_EASE }}
            className="overflow-x-auto"
          >
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-medium text-[var(--text-muted)]">
                  <th className="text-left py-2.5 px-5">Model / Arm</th>
                  <th className="text-left py-2.5 px-3">Status</th>
                  <th className="text-right py-2.5 px-3">Root-Cause</th>
                  <th className="text-right py-2.5 px-3">Fin. Correct</th>
                  <th className="text-right py-2.5 px-3">Evidence Cov.</th>
                  <th className="text-right py-2.5 px-3">Opp. Prec / Rec</th>
                  <th className="text-right py-2.5 px-3">Valid Schema</th>
                  <th className="text-right py-2.5 px-3">Avg / P95 Latency</th>
                  <th className="text-right py-2.5 px-3">Cost / Inv.</th>
                  <th className="text-right py-2.5 px-5">Failure Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {benchmarkReport.arms.map((arm) => {
                  const isPrimary = arm.armId === 'nebius-open-primary';
                  const isAuditorArm = arm.role === 'PRIMARY_PLUS_AUDITOR';
                  const isGeminiQuotaError =
                    arm.armId === 'gemini-cloud-baseline' && arm.executionStatus === 'PARTIAL_ERROR';
                  return (
                    <tr
                      key={arm.armId}
                      className={
                        isPrimary || isAuditorArm
                          ? 'bg-[var(--accent-soft)]'
                          : 'hover:bg-[var(--bg-hover)] transition-colors'
                      }
                    >
                      <td className="py-3 px-5">
                        <div className="font-medium text-[var(--text-primary)]">{arm.label}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{arm.pricingReference}</div>
                        {isAuditorArm && arm.auditorAvgLatencyMs !== null && arm.auditorAvgLatencyMs !== undefined && (
                          <div className="text-[11px] font-mono text-[var(--accent-text)] mt-0.5">
                            Auditor overhead: +{arm.auditorAvgLatencyMs.toFixed(0)}ms
                            {arm.auditorAvgCostUsd !== null && arm.auditorAvgCostUsd !== undefined
                              ? ` · +$${arm.auditorAvgCostUsd.toFixed(5)}`
                              : ''}
                            {arm.unsupportedClaimCatchRatePct !== null &&
                            arm.unsupportedClaimCatchRatePct !== undefined
                              ? ` · Unsupported-claim catch: ${arm.unsupportedClaimCatchRatePct.toFixed(0)}%`
                              : ''}
                          </div>
                        )}
                        {isGeminiQuotaError && (
                          <div className="text-[11px] text-[var(--signal-warn)] mt-0.5">
                            Failures were quota / HTTP 429–503 errors, not quality failures
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`font-mono ${
                            arm.executionStatus === 'COMPLETED'
                              ? 'text-[var(--signal-gain)] font-semibold'
                              : arm.executionStatus === 'CREDENTIALS_REQUIRED'
                                ? 'text-[var(--signal-warn)] font-semibold'
                                : 'text-[var(--signal-warn)] font-semibold'
                          }`}
                        >
                          {arm.executionStatus === 'COMPLETED'
                            ? 'LIVE MEASURED'
                            : arm.executionStatus === 'CREDENTIALS_REQUIRED'
                              ? 'NEEDS API KEY'
                              : isGeminiQuotaError
                                ? 'QUOTA / 429–503'
                                : 'PARTIAL ERROR'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {arm.rootCauseAccuracyPct !== null ? `${arm.rootCauseAccuracyPct.toFixed(0)}%` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {arm.financialExplanationCorrectnessPct !== null
                          ? `${arm.financialExplanationCorrectnessPct.toFixed(0)}%`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {arm.evidenceCoveragePct !== null ? `${arm.evidenceCoveragePct.toFixed(0)}%` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {arm.opportunityPrecisionPct !== null && arm.opportunityRecallPct !== null
                          ? `${arm.opportunityPrecisionPct.toFixed(0)}% / ${arm.opportunityRecallPct.toFixed(0)}%`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {arm.structuredOutputValidityPct !== null
                          ? `${arm.structuredOutputValidityPct.toFixed(0)}%`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                        {arm.avgLatencyMs !== null && arm.p95LatencyMs !== null
                          ? `${arm.avgLatencyMs.toFixed(0)}ms / ${arm.p95LatencyMs.toFixed(0)}ms`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)] font-medium">
                        {arm.avgCostPerInvestigationUsd !== null
                          ? `$${arm.avgCostPerInvestigationUsd.toFixed(5)}`
                          : '—'}
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {arm.failureRatePct !== null ? `${arm.failureRatePct.toFixed(0)}%` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="px-5 py-2.5 bg-[var(--bg-subtle)] border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
              <span>{benchmarkReport.methodologyNote}</span>
              <span className="font-mono text-[var(--text-muted)]">
                {benchmarkReport.benchmarkId} · {new Date(benchmarkReport.executedAt).toLocaleDateString('en-GB')} ·
                Seed {benchmarkReport.datasetSeed}
              </span>
            </div>
          </motion.div>
        ) : (
          <div className="px-5 py-4 text-xs text-[var(--text-secondary)]">
            Click <span className="font-medium text-[var(--text-primary)]">Run Model Benchmark</span> (or run{' '}
            <span className="font-mono text-[var(--accent-text)]">npm run benchmark</span>) to evaluate Nebius Token
            Factory against cloud and deterministic baselines across identical ground-truth hospitality scenarios.
            Metrics are measured live and never fabricated.
          </div>
        )}
      </div>

      <BrassHairline />

      {/* Evaluation Header */}
      <div className="hotel-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)] font-mono">
            {report.runId} · Executed {new Date(report.executedAt).toLocaleTimeString('en-GB')} · Never uses LLM-only
            math judging
          </div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mt-0.5">
            AI &amp; Financial Engine Evaluation Suite ({report.passedScenarios}/{report.totalScenarios} Passed ·{' '}
            {report.passRatePct.toFixed(1)}%)
          </h2>
        </div>
        <TactileButton
          type="button"
          variant="secondary"
          disabled={running}
          onClick={onRunSuite}
          className="px-4 py-2 text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`} />
          <span>{running ? 'Running Suite...' : `Re-Run ${report.totalScenarios} Scenarios`}</span>
        </TactileButton>
      </div>

      {/* 7 Evaluation KPI Cards */}
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3"
      >
        {metricCards.map((m) => (
          <motion.div key={m.label} variants={STAGGER_ITEM} className="hotel-surface p-3.5">
            <div className="text-[11px] font-medium text-[var(--text-muted)] leading-tight">{m.label}</div>
            <div className="mt-2 text-xl font-mono tabular-nums font-semibold text-[var(--text-primary)]">
              {m.value}
            </div>
            <div className="mt-1 text-[11px] text-[var(--text-muted)]">{m.sub}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Category Filter Bar & Scenario Table */}
      <div className="hotel-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Ground-Truth Evaluation Scenarios
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Click any scenario row to inspect dataset condition, expected financial result, criteria, and actual
              output
            </p>
          </div>
          <select
            aria-label="Filter evaluation category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium hotel-control"
          >
            <option value="ALL">All 10 Categories ({report.totalScenarios})</option>
            {report.categoryBreakdown.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category} ({c.passed}/{c.total})
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                <th className="text-left py-2.5 px-5">ID</th>
                <th className="text-left py-2.5 px-3">Category</th>
                <th className="text-left py-2.5 px-3">Scenario</th>
                <th className="text-left py-2.5 px-3">Evaluator</th>
                <th className="text-left py-2.5 px-3">Actual Result</th>
                <th className="text-right py-2.5 px-5">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {scenarios.map((sc) => {
                const isOpen = expandedScenario === sc.scenarioId;
                return (
                  <React.Fragment key={sc.scenarioId}>
                    <tr
                      onClick={() => setExpandedScenario(isOpen ? null : sc.scenarioId)}
                      className={`cursor-pointer transition-colors ${
                        isOpen ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      <td className="py-3 px-5 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {sc.scenarioId}
                      </td>
                      <td className="py-3 px-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {sc.category}
                      </td>
                      <td className="py-3 px-3 font-medium text-[var(--text-primary)]">{sc.title}</td>
                      <td className="py-3 px-3 font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {sc.evaluatorType}
                      </td>
                      <td
                        className="py-3 px-3 text-xs font-mono text-[var(--text-secondary)] max-w-xs truncate"
                        title={sc.actualResult}
                      >
                        {sc.actualResult}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        {sc.passed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--signal-gain)]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--signal-loss)]">
                            <XCircle className="w-3.5 h-3.5" />
                            Fail
                          </span>
                        )}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-[var(--bg-subtle)]">
                        <td colSpan={6} className="px-6 py-4 text-xs space-y-2 border-t border-[var(--border-subtle)]">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="font-semibold text-[var(--text-primary)]">Input Question: </span>
                              <span className="text-[var(--text-secondary)]">{sc.inputQuestion}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[var(--text-primary)]">Dataset Condition: </span>
                              <span className="text-[var(--text-secondary)]">{sc.datasetCondition}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[var(--text-primary)]">
                                Expected Financial Result:{' '}
                              </span>
                              <span className="font-mono text-[var(--text-primary)]">{sc.expectedFinancialResult}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[var(--text-primary)]">Evaluation Criteria: </span>
                              <span className="font-mono text-[var(--text-primary)]">{sc.evaluationCriteria}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[var(--text-primary)]">Expected Root Cause: </span>
                              <span className="text-[var(--text-secondary)]">{sc.expectedRootCause}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[var(--text-primary)]">Observed Result: </span>
                              <span className="font-mono text-[var(--signal-gain)]">{sc.actualResult}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Quality Pipeline & Honest Connector Interface Registry */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="hotel-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Data Quality &amp; Ledger Reconciliation
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Automated validation over the reproducible 5-property, 13-month synthetic dataset
            </p>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {dataQualityChecks.map((dq) => (
              <div key={dq.checkId} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium text-[var(--text-primary)]">
                    {dq.name} <span className="font-mono text-[var(--text-muted)]">({dq.checkId})</span>
                  </div>
                  <div className="text-[var(--text-muted)] mt-0.5">{dq.details}</div>
                </div>
                <div className="text-right shrink-0 font-mono tabular-nums">
                  <div
                    className={
                      dq.status === 'PASS'
                        ? 'text-[var(--signal-gain)] font-semibold'
                        : 'text-[var(--signal-loss)] font-semibold'
                    }
                  >
                    {dq.status}
                  </div>
                  <div className="text-[var(--text-muted)]">{dq.recordsChecked.toLocaleString('en-US')} rows</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hotel-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Hospitality System Connectors (Interface-Ready)
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Explicit boundary: live PMS/POS/ERP connections are NOT simulated — interfaces are ready for deployment
            </p>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {connectors.map((c) => (
              <div key={c.connectorId} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium text-[var(--text-primary)]">{c.name}</div>
                  <div className="text-[var(--text-muted)] mt-0.5">
                    Target adapters: {c.targetSystems.join(', ')}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-[var(--text-secondary)]">Synthetic Demo</div>
                  <div className="text-[var(--text-muted)]">{c.category}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
