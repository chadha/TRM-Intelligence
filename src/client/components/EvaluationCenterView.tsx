import React, { useMemo, useState } from 'react';
import { RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import type {
  ConnectorDefinition,
  DataQualityCheckResult,
  EvaluationSuiteReport,
  ModelBenchmarkReport,
} from '../../shared/types.ts';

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
    return <div className="h-64 bg-white border border-slate-200 rounded-lg animate-pulse" />;
  }

  const metricCards = [
    { label: 'Financial Calculation Accuracy', value: `${report.metrics.financialCalculationAccuracyPct.toFixed(0)}%`, sub: 'Deterministic arithmetic' },
    { label: 'Root Cause Accuracy', value: `${report.metrics.rootCauseAccuracyPct.toFixed(0)}%`, sub: 'Seeded ground truth' },
    { label: 'Evidence Traceability', value: `${report.metrics.evidenceTraceabilityPct.toFixed(0)}%`, sub: 'Source ref coverage' },
    { label: 'Recommendation Quality', value: `${report.metrics.recommendationQualityPct.toFixed(0)}%`, sub: 'Complete dossier check' },
    { label: 'Agent Execution Success', value: `${report.metrics.agentExecutionSuccessPct.toFixed(0)}%`, sub: 'Tool & reconciliation' },
    { label: 'Human Approval Rate', value: `${report.metrics.humanApprovalRatePct.toFixed(0)}%`, sub: 'From live governance store' },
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
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 font-mono">
              Nebius Token Factory ({nebiusPrimaryModel}) · {nebiusConfigured ? 'Live Credentials Ready' : 'Server NEBIUS_API_KEY Not Set'} · Identical Ground-Truth Inputs
            </div>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">
              Reproducible Model Advantage Benchmark (5 Ground-Truth Scenarios)
            </h2>
          </div>
          <button
            type="button"
            disabled={runningBenchmark}
            onClick={onRunBenchmark}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${runningBenchmark ? 'animate-spin' : ''}`} />
            <span>{runningBenchmark ? 'Running Benchmark...' : 'Run Model Benchmark'}</span>
          </button>
        </div>

        {benchmarkReport ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 font-medium text-slate-500">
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
              <tbody className="divide-y divide-slate-100">
                {benchmarkReport.arms.map((arm) => (
                  <tr key={arm.armId}>
                    <td className="py-3 px-5">
                      <div className="font-medium text-slate-900">{arm.label}</div>
                      <div className="text-[11px] text-slate-500">{arm.pricingReference}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-mono ${
                          arm.executionStatus === 'COMPLETED'
                            ? 'text-emerald-700 font-semibold'
                            : arm.executionStatus === 'CREDENTIALS_REQUIRED'
                              ? 'text-amber-700 font-semibold'
                              : 'text-red-700 font-semibold'
                        }`}
                      >
                        {arm.executionStatus === 'COMPLETED'
                          ? 'LIVE MEASURED'
                          : arm.executionStatus === 'CREDENTIALS_REQUIRED'
                            ? 'NEEDS API KEY'
                            : 'PARTIAL ERROR'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {arm.rootCauseAccuracyPct !== null ? `${arm.rootCauseAccuracyPct.toFixed(0)}%` : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {arm.financialExplanationCorrectnessPct !== null
                        ? `${arm.financialExplanationCorrectnessPct.toFixed(0)}%`
                        : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {arm.evidenceCoveragePct !== null ? `${arm.evidenceCoveragePct.toFixed(0)}%` : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {arm.opportunityPrecisionPct !== null && arm.opportunityRecallPct !== null
                        ? `${arm.opportunityPrecisionPct.toFixed(0)}% / ${arm.opportunityRecallPct.toFixed(0)}%`
                        : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {arm.structuredOutputValidityPct !== null
                        ? `${arm.structuredOutputValidityPct.toFixed(0)}%`
                        : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {arm.avgLatencyMs !== null && arm.p95LatencyMs !== null
                        ? `${arm.avgLatencyMs.toFixed(0)}ms / ${arm.p95LatencyMs.toFixed(0)}ms`
                        : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {arm.avgCostPerInvestigationUsd !== null
                        ? `$${arm.avgCostPerInvestigationUsd.toFixed(5)}`
                        : '—'}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-900">
                      {arm.failureRatePct !== null ? `${arm.failureRatePct.toFixed(0)}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
              <span>{benchmarkReport.methodologyNote}</span>
              <span className="font-mono text-slate-500">
                {benchmarkReport.benchmarkId} · Seed {benchmarkReport.datasetSeed}
              </span>
            </div>
          </div>
        ) : (
          <div className="px-5 py-4 text-xs text-slate-600">
            Click <span className="font-medium text-slate-900">Run Model Benchmark</span> (or run{' '}
            <span className="font-mono">npm run benchmark</span>) to evaluate Nebius Token Factory against cloud and deterministic baselines across identical ground-truth hospitality scenarios. Metrics are measured live and never fabricated.
          </div>
        )}
      </div>

      {/* Evaluation Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-mono">
            {report.runId} · Executed {new Date(report.executedAt).toLocaleTimeString('en-GB')} · Never uses LLM-only math judging
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
            AI &amp; Financial Engine Evaluation Suite ({report.passedScenarios}/{report.totalScenarios} Passed ·{' '}
            {report.passRatePct.toFixed(1)}%)
          </h2>
        </div>
        <button
          type="button"
          disabled={running}
          onClick={onRunSuite}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`} />
          <span>{running ? 'Running Suite...' : `Re-Run ${report.totalScenarios} Scenarios`}</span>
        </button>
      </div>

      {/* 7 Evaluation KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        {metricCards.map((m) => (
          <div key={m.label} className="bg-white border border-slate-200 rounded-lg p-3.5">
            <div className="text-[11px] font-medium text-slate-500 leading-tight">{m.label}</div>
            <div className="mt-2 text-xl font-mono tabular-nums font-semibold text-slate-900">{m.value}</div>
            <div className="mt-1 text-[11px] text-slate-500">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Category Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Ground-Truth Evaluation Scenarios</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any scenario row to inspect dataset condition, expected financial result, criteria, and actual output
            </p>
          </div>
          <select
            aria-label="Filter evaluation category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700"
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
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="text-left py-2.5 px-5">ID</th>
                <th className="text-left py-2.5 px-3">Category</th>
                <th className="text-left py-2.5 px-3">Scenario</th>
                <th className="text-left py-2.5 px-3">Evaluator</th>
                <th className="text-left py-2.5 px-3">Actual Result</th>
                <th className="text-right py-2.5 px-5">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scenarios.map((sc) => {
                const isOpen = expandedScenario === sc.scenarioId;
                return (
                  <React.Fragment key={sc.scenarioId}>
                    <tr
                      onClick={() => setExpandedScenario(isOpen ? null : sc.scenarioId)}
                      className={`cursor-pointer transition-colors ${isOpen ? 'bg-blue-50/40' : 'hover:bg-slate-50'}`}
                    >
                      <td className="py-3 px-5 font-mono text-xs text-slate-600 whitespace-nowrap">{sc.scenarioId}</td>
                      <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">{sc.category}</td>
                      <td className="py-3 px-3 font-medium text-slate-900">{sc.title}</td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-500 whitespace-nowrap">{sc.evaluatorType}</td>
                      <td className="py-3 px-3 text-xs font-mono text-slate-700 max-w-xs truncate" title={sc.actualResult}>
                        {sc.actualResult}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        {sc.passed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                            <XCircle className="w-3.5 h-3.5" />
                            Fail
                          </span>
                        )}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={6} className="px-6 py-4 text-xs space-y-2 border-t border-slate-100">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="font-semibold text-slate-700">Input Question: </span>
                              <span className="text-slate-700">{sc.inputQuestion}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-slate-700">Dataset Condition: </span>
                              <span className="text-slate-700">{sc.datasetCondition}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-slate-700">Expected Financial Result: </span>
                              <span className="font-mono text-slate-800">{sc.expectedFinancialResult}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-slate-700">Evaluation Criteria: </span>
                              <span className="font-mono text-slate-800">{sc.evaluationCriteria}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-slate-700">Expected Root Cause: </span>
                              <span className="text-slate-700">{sc.expectedRootCause}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-slate-700">Observed Result: </span>
                              <span className="font-mono text-emerald-800">{sc.actualResult}</span>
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
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">Data Quality &amp; Ledger Reconciliation</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated validation over the reproducible 5-property, 13-month synthetic dataset
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {dataQualityChecks.map((dq) => (
              <div key={dq.checkId} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium text-slate-900">
                    {dq.name} <span className="font-mono text-slate-400">({dq.checkId})</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">{dq.details}</div>
                </div>
                <div className="text-right shrink-0 font-mono tabular-nums">
                  <div className={dq.status === 'PASS' ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                    {dq.status}
                  </div>
                  <div className="text-slate-500">{dq.recordsChecked.toLocaleString('en-US')} rows</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">Hospitality System Connectors (Interface-Ready)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Explicit boundary: live PMS/POS/ERP connections are NOT simulated — interfaces are ready for deployment
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {connectors.map((c) => (
              <div key={c.connectorId} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium text-slate-900">{c.name}</div>
                  <div className="text-slate-500 mt-0.5">
                    Target adapters: {c.targetSystems.join(', ')}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-slate-600">Synthetic Demo</div>
                  <div className="text-slate-400">{c.category}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
