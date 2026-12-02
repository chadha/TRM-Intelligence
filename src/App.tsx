import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Sparkles,
  Target,
  CheckSquare,
  ClipboardCheck,
  Shield,
} from 'lucide-react';
import type {
  AuditLogEntry,
  ConnectorDefinition,
  DataQualityCheckResult,
  DepartmentDefinition,
  EvaluationSuiteReport,
  HotelProperty,
  InvestigationResult,
  ModelBenchmarkReport,
  OpportunityStatus,
  ProfitOpportunity,
  UserRole,
} from './shared/types.ts';
import { apiFetch, formatPeriodLabel, ROLE_ACTORS, type ApiAuthSession } from './client/api.ts';
import { CommandCenterView, type CommandCenterPayload } from './client/components/CommandCenterView.tsx';
import { ProfitabilityView, type ProfitabilityPayload } from './client/components/ProfitabilityView.tsx';
import { InvestigationView } from './client/components/InvestigationView.tsx';
import { OpportunityCenterView } from './client/components/OpportunityCenterView.tsx';
import { DecisionImpactView } from './client/components/DecisionImpactView.tsx';
import { EvaluationCenterView } from './client/components/EvaluationCenterView.tsx';

type ActiveScreen =
  | 'command'
  | 'profitability'
  | 'investigation'
  | 'opportunities'
  | 'decisions'
  | 'evaluation';

interface BootstrapPayload {
  isSyntheticDataset: boolean;
  latestPeriod: string;
  periods: string[];
  properties: HotelProperty[];
  departments: DepartmentDefinition[];
  dataQualityChecks: DataQualityCheckResult[];
  connectors: ConnectorDefinition[];
  inferenceConfig?: {
    nebiusConfigured: boolean;
    nebiusPrimaryModel: string;
    nebiusBaseHost: string;
    geminiBaselineConfigured: boolean;
  };
}

const NAV_ITEMS: Array<{ id: ActiveScreen; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'command', label: 'Group Command Center', icon: LayoutDashboard },
  { id: 'profitability', label: 'Profitability Intelligence', icon: TrendingUp },
  { id: 'investigation', label: 'AI Investigation Center', icon: Sparkles },
  { id: 'opportunities', label: 'Opportunity Center', icon: Target },
  { id: 'decisions', label: 'Decision & Impact', icon: CheckSquare },
  { id: 'evaluation', label: 'Evaluation Center', icon: ClipboardCheck },
];

const FLAGSHIP_DEFAULT_QUESTION =
  'Why did our profitability decline this month despite increasing occupancy, and what should I do?';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('command');
  const [role, setRole] = useState<UserRole>('General Manager');
  const [period, setPeriod] = useState<string>('2026-10');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');

  const [bootstrap, setBootstrap] = useState<BootstrapPayload | null>(null);
  const [commandData, setCommandData] = useState<CommandCenterPayload | null>(null);
  const [profitabilityData, setProfitabilityData] = useState<ProfitabilityPayload | null>(null);
  const [opportunities, setOpportunities] = useState<ProfitOpportunity[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [evaluationReport, setEvaluationReport] = useState<EvaluationSuiteReport | null>(null);
  const [benchmarkReport, setBenchmarkReport] = useState<ModelBenchmarkReport | null>(null);

  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>('OPP-BER-001');
  const [investigations, setInvestigations] = useState<InvestigationResult[]>([]);
  const [activeInvestigation, setActiveInvestigation] = useState<InvestigationResult | null>(null);
  const [questionInput, setQuestionInput] = useState<string>(FLAGSHIP_DEFAULT_QUESTION);

  const [loadingView, setLoadingView] = useState<boolean>(false);
  const [runningInvestigation, setRunningInvestigation] = useState<boolean>(false);
  const [runningEval, setRunningEval] = useState<boolean>(false);
  const [runningBenchmark, setRunningBenchmark] = useState<boolean>(false);
  const [submittingDecision, setSubmittingDecision] = useState<boolean>(false);
  const [investigationError, setInvestigationError] = useState<string | null>(null);
  const [decisionError, setDecisionError] = useState<string | null>(null);

  const session: ApiAuthSession = {
    role,
    actor: ROLE_ACTORS[role],
  };

  // Load role-scoped bootstrap metadata (enforces property-level access control in property selector)
  useEffect(() => {
    apiFetch<BootstrapPayload>('/api/bootstrap', { role, actor: ROLE_ACTORS[role] })
      .then((data) => {
        setBootstrap(data);
        setPeriod((prev) => prev || data.latestPeriod);
        if (data.properties.length === 1) {
          setSelectedPropertyId(data.properties[0].propertyId);
        }
      })
      .catch((err) => console.error('Bootstrap load failed:', err));
  }, [role]);

  const loadCommandCenter = useCallback(async () => {
    setLoadingView(true);
    try {
      const qs = new URLSearchParams({ period });
      if (selectedPropertyId) qs.set('propertyId', selectedPropertyId);
      const data = await apiFetch<CommandCenterPayload>(`/api/command-center?${qs}`, {
        role,
        actor: ROLE_ACTORS[role],
      });
      setCommandData(data);
    } finally {
      setLoadingView(false);
    }
  }, [period, selectedPropertyId, role]);

  const loadProfitability = useCallback(async () => {
    setLoadingView(true);
    try {
      const qs = new URLSearchParams({ period, departmentId: departmentFilter });
      if (selectedPropertyId) qs.set('propertyId', selectedPropertyId);
      const data = await apiFetch<ProfitabilityPayload>(`/api/profitability?${qs}`, {
        role,
        actor: ROLE_ACTORS[role],
      });
      setProfitabilityData(data);
    } finally {
      setLoadingView(false);
    }
  }, [period, selectedPropertyId, departmentFilter, role]);

  const loadOpportunitiesAndAudit = useCallback(async () => {
    const qs = new URLSearchParams();
    if (selectedPropertyId) qs.set('propertyId', selectedPropertyId);
    const data = await apiFetch<{ opportunities: ProfitOpportunity[]; auditLogs: AuditLogEntry[] }>(
      `/api/opportunities?${qs}`,
      { role, actor: ROLE_ACTORS[role] }
    );
    setOpportunities(data.opportunities);
    setAuditLogs(data.auditLogs);
  }, [selectedPropertyId, role]);

  const loadEvaluations = useCallback(async () => {
    const [evalData, benchData] = await Promise.all([
      apiFetch<EvaluationSuiteReport>('/api/evaluations', {
        role,
        actor: ROLE_ACTORS[role],
      }),
      apiFetch<{ latestReport: ModelBenchmarkReport | null }>('/api/benchmarks/model-advantage', {
        role,
        actor: ROLE_ACTORS[role],
      }),
    ]);
    setEvaluationReport(evalData);
    if (benchData.latestReport) {
      setBenchmarkReport(benchData.latestReport);
    }
  }, [role]);

  useEffect(() => {
    if (activeScreen === 'command') {
      void loadCommandCenter();
    } else if (activeScreen === 'profitability') {
      void loadProfitability();
    } else if (activeScreen === 'opportunities' || activeScreen === 'decisions') {
      void loadOpportunitiesAndAudit();
    } else if (activeScreen === 'evaluation') {
      void loadEvaluations();
    } else if (activeScreen === 'investigation') {
      void loadOpportunitiesAndAudit();
    }
  }, [activeScreen, loadCommandCenter, loadProfitability, loadOpportunitiesAndAudit, loadEvaluations]);

  const handleRunInvestigation = async (question: string) => {
    setInvestigationError(null);
    setRunningInvestigation(true);
    try {
      const result = await apiFetch<InvestigationResult>('/api/investigations/run', session, {
        method: 'POST',
        body: JSON.stringify({
          question,
          propertyId: selectedPropertyId,
          period,
        }),
      });
      setActiveInvestigation(result);
      setInvestigations((prev) => [result, ...prev.filter((i) => i.investigationId !== result.investigationId)]);
      await loadOpportunitiesAndAudit();
    } catch (err) {
      setInvestigationError(err instanceof Error ? err.message : 'Investigation failed.');
    } finally {
      setRunningInvestigation(false);
    }
  };

  const handleNavigateInvestigation = (prompt?: string) => {
    setActiveScreen('investigation');
    if (prompt) {
      setQuestionInput(prompt);
      void handleRunInvestigation(prompt);
    } else if (!activeInvestigation) {
      void handleRunInvestigation(questionInput);
    }
  };

  const handleSubmitDecision = async (params: {
    opportunityId: string;
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_INVESTIGATION';
    notes: string;
  }) => {
    setDecisionError(null);
    setSubmittingDecision(true);
    try {
      const res = await apiFetch<{ opportunity: ProfitOpportunity; auditLogs: AuditLogEntry[] }>(
        `/api/opportunities/${params.opportunityId}/decision`,
        session,
        {
          method: 'POST',
          body: JSON.stringify({
            decision: params.decision,
            notes: params.notes,
          }),
        }
      );
      setOpportunities((prev) =>
        prev.map((o) => (o.opportunityId === res.opportunity.opportunityId ? res.opportunity : o))
      );
      setAuditLogs(res.auditLogs);
      if (activeScreen === 'command') {
        void loadCommandCenter();
      }
    } catch (err) {
      setDecisionError(err instanceof Error ? err.message : 'Unable to submit decision.');
    } finally {
      setSubmittingDecision(false);
    }
  };

  const handleUpdateStatus = async (opportunityId: string, newStatus: OpportunityStatus, notes: string) => {
    setDecisionError(null);
    try {
      const res = await apiFetch<{ opportunity: ProfitOpportunity; auditLogs: AuditLogEntry[] }>(
        `/api/opportunities/${opportunityId}/decision`,
        session,
        {
          method: 'POST',
          body: JSON.stringify({
            decision: 'UPDATE_STATUS',
            newStatus,
            notes,
          }),
        }
      );
      setOpportunities((prev) =>
        prev.map((o) => (o.opportunityId === res.opportunity.opportunityId ? res.opportunity : o))
      );
      setAuditLogs(res.auditLogs);
    } catch (err) {
      setDecisionError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleRecordOutcome = async (params: {
    opportunityId: string;
    observedMonthlyEur: number;
    periodClosed: string;
    evidenceNote: string;
  }) => {
    setDecisionError(null);
    try {
      const res = await apiFetch<{ opportunity: ProfitOpportunity; auditLogs: AuditLogEntry[] }>(
        `/api/opportunities/${params.opportunityId}/record-outcome`,
        session,
        {
          method: 'POST',
          body: JSON.stringify({
            observedMonthlyEur: params.observedMonthlyEur,
            periodClosed: params.periodClosed,
            evidenceNote: params.evidenceNote,
          }),
        }
      );
      setOpportunities((prev) =>
        prev.map((o) => (o.opportunityId === res.opportunity.opportunityId ? res.opportunity : o))
      );
      setAuditLogs(res.auditLogs);
    } catch (err) {
      setDecisionError(err instanceof Error ? err.message : 'Unable to record period close.');
    }
  };

  const handleRunEvaluationSuite = async () => {
    setRunningEval(true);
    try {
      const report = await apiFetch<EvaluationSuiteReport>('/api/evaluations/run', session, {
        method: 'POST',
      });
      setEvaluationReport(report);
    } finally {
      setRunningEval(false);
    }
  };

  const handleRunModelBenchmark = async () => {
    setRunningBenchmark(true);
    try {
      const report = await apiFetch<ModelBenchmarkReport>('/api/benchmarks/model-advantage/run', session, {
        method: 'POST',
      });
      setBenchmarkReport(report);
    } finally {
      setRunningBenchmark(false);
    }
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeScreen)!;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Fixed 256px Executive Sidebar */}
      <aside className="w-64 shrink-0 bg-white border-r border-slate-200 hidden lg:flex flex-col justify-between">
        <div>
          {/* Clean Brand Wordmark */}
          <div className="h-14 px-5 flex items-center border-b border-slate-200">
            <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              TRM Intelligence
            </span>
          </div>

          <div className="px-4 py-4">
            <div className="px-2 pb-2 text-xs font-medium text-slate-400">Aurelia Hospitality Group</div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDecisionError(null);
                      setActiveScreen(item.id);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Governance & Role Context Selector */}
        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="role-select" className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Shield className="w-3.5 h-3.5 text-slate-500" />
              <span>Active Governance Role</span>
            </label>
            <select
              id="role-select"
              value={role}
              onChange={(e) => {
                setDecisionError(null);
                setRole(e.target.value as UserRole);
              }}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:border-[#1D4ED8]"
            >
              <option value="General Manager">General Manager (Approve)</option>
              <option value="Finance Director">Finance Director (Approve)</option>
              <option value="Group Revenue Manager">Group Revenue Manager</option>
              <option value="Property Viewer">Property Viewer (Read-Only)</option>
            </select>
            <div className="text-[11px] text-slate-500 truncate">{session.actor}</div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
            Synthetic 5-property dataset (Oct 2025–Oct 2026) · Decision-support only
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Header Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-6 shrink-0">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-500 hidden sm:inline whitespace-nowrap">Aurelia Group</span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
            <h1 className="font-semibold text-slate-900 truncate whitespace-nowrap">{activeNavMeta.label}</h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Property Filter (strictly reflects role-authorized properties) */}
            <select
              aria-label="Filter by hotel property"
              value={selectedPropertyId ?? 'ALL'}
              onChange={(e) => setSelectedPropertyId(e.target.value === 'ALL' ? null : e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-[#1D4ED8]"
            >
              {(bootstrap?.properties?.length ?? 5) > 1 && (
                <option value="ALL">All {bootstrap?.properties?.length ?? 5} Properties (Group)</option>
              )}
              {(bootstrap?.properties ?? []).map((p) => (
                <option key={p.propertyId} value={p.propertyId}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* Reporting Period Filter */}
            <select
              aria-label="Select reporting period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium font-mono bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-[#1D4ED8]"
            >
              {[...(bootstrap?.periods ?? ['2026-10'])].reverse().map((p) => (
                <option key={p} value={p}>
                  {formatPeriodLabel(p)}
                </option>
              ))}
            </select>

            {/* Single Primary CTA */}
            <button
              type="button"
              onClick={() => handleNavigateInvestigation(FLAGSHIP_DEFAULT_QUESTION)}
              className="px-4 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Investigate Profitability
            </button>
          </div>
        </header>

        {/* Mobile Navigation Fallback */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveScreen(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                activeScreen === item.id ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Active Screen Viewport */}
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
          {activeScreen === 'command' && (
            <CommandCenterView
              data={commandData}
              loading={loadingView}
              onSelectProperty={(id) => setSelectedPropertyId(id)}
              onNavigateInvestigation={handleNavigateInvestigation}
              onNavigateOpportunities={(id) => {
                if (id) setSelectedOpportunityId(id);
                setActiveScreen('opportunities');
              }}
              onNavigateProfitability={(propId) => {
                if (propId !== undefined) setSelectedPropertyId(propId);
                setActiveScreen('profitability');
              }}
            />
          )}

          {activeScreen === 'profitability' && (
            <ProfitabilityView
              data={profitabilityData}
              loading={loadingView}
              departmentDefinitions={bootstrap?.departments ?? []}
              departmentFilter={departmentFilter}
              onChangeDepartmentFilter={setDepartmentFilter}
              onSelectProperty={(id) => setSelectedPropertyId(id)}
            />
          )}

          {activeScreen === 'investigation' && (
            <InvestigationView
              activeInvestigation={activeInvestigation}
              history={investigations}
              opportunities={opportunities}
              running={runningInvestigation}
              error={investigationError}
              questionInput={questionInput}
              onChangeQuestion={setQuestionInput}
              onRunInvestigation={handleRunInvestigation}
              onSelectHistory={(inv) => setActiveInvestigation(inv)}
              onReviewOpportunity={(id) => {
                setSelectedOpportunityId(id);
                setActiveScreen('opportunities');
              }}
            />
          )}

          {activeScreen === 'opportunities' && (
            <OpportunityCenterView
              opportunities={opportunities}
              selectedOpportunityId={selectedOpportunityId}
              onSelectOpportunity={setSelectedOpportunityId}
              userRole={role}
              onSubmitDecision={handleSubmitDecision}
              decisionError={decisionError}
              submitting={submittingDecision}
            />
          )}

          {activeScreen === 'decisions' && (
            <DecisionImpactView
              opportunities={opportunities}
              auditLogs={auditLogs}
              userRole={role}
              onUpdateStatus={handleUpdateStatus}
              onRecordOutcome={handleRecordOutcome}
              actionError={decisionError}
            />
          )}

          {activeScreen === 'evaluation' && (
            <EvaluationCenterView
              report={evaluationReport}
              benchmarkReport={benchmarkReport}
              nebiusConfigured={bootstrap?.inferenceConfig?.nebiusConfigured ?? false}
              nebiusPrimaryModel={bootstrap?.inferenceConfig?.nebiusPrimaryModel ?? 'Qwen/Qwen3-30B-A3B-Instruct-2507'}
              dataQualityChecks={bootstrap?.dataQualityChecks ?? []}
              connectors={bootstrap?.connectors ?? []}
              running={runningEval}
              runningBenchmark={runningBenchmark}
              onRunSuite={handleRunEvaluationSuite}
              onRunBenchmark={handleRunModelBenchmark}
            />
          )}
        </main>
      </div>
    </div>
  );
}
