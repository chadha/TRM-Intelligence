import React, { useCallback, useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  LayoutDashboard,
  TrendingUp,
  FileSearch,
  Target,
  CheckSquare,
  ClipboardCheck,
  Shield,
  Sun,
  Moon,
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
import { PageStage, SILK_EASE, TactileButton } from './client/components/MotionPrimitives.tsx';

type ActiveScreen =
  | 'command'
  | 'profitability'
  | 'investigation'
  | 'opportunities'
  | 'decisions'
  | 'evaluation';

type ThemeMode = 'heritage-ivory' | 'midnight-navy';

const THEME_STORAGE_KEY = 'trm-atelier-theme';

function resolveSavedTheme(raw: string | null): ThemeMode {
  if (!raw) return 'heritage-ivory';
  const normalized = raw.trim().toLowerCase();
  if (
    normalized === 'midnight-navy' ||
    normalized === 'dark' ||
    normalized === 'midnight' ||
    normalized === 'midnight-concierge'
  ) {
    return 'midnight-navy';
  }
  // Maps 'heritage-ivory', 'light', 'ledger', 'grand-hotel-ledger', or unknown to Heritage Ivory
  return 'heritage-ivory';
}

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
  { id: 'investigation', label: 'AI Investigation Center', icon: FileSearch },
  { id: 'opportunities', label: 'Opportunity Center', icon: Target },
  { id: 'decisions', label: 'Decision & Impact', icon: CheckSquare },
  { id: 'evaluation', label: 'Evaluation Center', icon: ClipboardCheck },
];

const FLAGSHIP_DEFAULT_QUESTION =
  'Why did our profitability decline this month despite increasing occupancy, and what should I do?';

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'heritage-ivory';
    try {
      return resolveSavedTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return 'heritage-ivory';
    }
  });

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

  const isDark = themeMode === 'midnight-navy';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage restrictions inside sandboxed iframes
    }
  }, [isDark, themeMode]);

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
      void loadOpportunitiesAndAudit();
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
  const hotelCount = bootstrap?.properties?.length ?? 5;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-300">
        {/* Persistent Identity Bar — visible at every viewport width */}
        <div className="w-full bg-[var(--bg-subtle)] border-b border-[var(--border-subtle)] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs shrink-0 transition-colors duration-300">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-sm font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              TRM Intelligence
            </span>
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              ·
            </span>
            <span className="text-[var(--text-secondary)] truncate">Profit intelligence for hotel groups</span>
          </div>
          <div className="text-[var(--text-secondary)] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span>
              Viewing as: <span className="font-medium text-[var(--text-primary)]">{role}</span>
            </span>
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              ·
            </span>
            <span>
              Aurelia Hospitality Group ({hotelCount} {hotelCount === 1 ? 'hotel' : 'hotels'})
            </span>
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              ·
            </span>
            <span className="text-[var(--text-muted)]">Synthetic demo data</span>
          </div>
        </div>

        <div className="flex-1 flex min-w-0">
          {/* Fixed 264px Executive Hospitality Sidebar */}
          <aside className="w-[264px] shrink-0 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] hidden lg:flex flex-col justify-between transition-colors duration-300">
            <div>
              {/* Editorial Grand Hotel Brand Wordmark */}
              <div className="h-14 px-6 flex items-center border-b border-[var(--border-subtle)]">
                <span className="font-display text-[21px] font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                  TRM Intelligence
                </span>
              </div>

              <div className="px-4 py-5">
                <div className="px-2.5 pb-2.5 text-xs font-medium text-[var(--text-muted)]">
                  Aurelia Hospitality Group
                </div>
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
                        className={`relative w-full flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] ${
                          active
                            ? 'text-[var(--accent-text)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="sidebar-active-surface"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-gold)]/30"
                          />
                        )}
                        <Icon
                          className={`relative z-10 w-4 h-4 shrink-0 transition-colors ${
                            active ? 'text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
                          }`}
                        />
                        <span className="relative z-10 truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* Bottom Theme Switch & Governance Role Context */}
            <div className="p-4 border-t border-[var(--border-subtle)] space-y-4">
              {/* Heritage Ivory (Light) / Midnight Navy (Dark) Switch */}
              <div
                role="group"
                aria-label="Theme selection"
                className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
              >
                <button
                  type="button"
                  onClick={() => setThemeMode('heritage-ivory')}
                  aria-pressed={!isDark}
                  className={`relative flex items-center justify-center gap-1 py-1.5 px-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] ${
                    !isDark
                      ? 'text-[var(--accent-text)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {!isDark && (
                    <motion.span
                      layoutId="theme-switcher-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xs"
                    />
                  )}
                  <Sun className="relative z-10 w-3 h-3 shrink-0 text-[var(--accent-text)]" />
                  <span className="relative z-10">Heritage Ivory</span>
                </button>
                <button
                  type="button"
                  onClick={() => setThemeMode('midnight-navy')}
                  aria-pressed={isDark}
                  className={`relative flex items-center justify-center gap-1 py-1.5 px-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] ${
                    isDark
                      ? 'text-[var(--accent-text)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isDark && (
                    <motion.span
                      layoutId="theme-switcher-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xs"
                    />
                  )}
                  <Moon className="relative z-10 w-3 h-3 shrink-0 text-[var(--accent-text)]" />
                  <span className="relative z-10">Midnight Navy</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="role-select"
                  className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]"
                >
                  <Shield className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>Active Governance Role</span>
                </label>
                <select
                  id="role-select"
                  value={role}
                  onChange={(e) => {
                    setDecisionError(null);
                    setRole(e.target.value as UserRole);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs hotel-control"
                >
                  <option value="General Manager">General Manager (Approve)</option>
                  <option value="Finance Director">Finance Director (Approve)</option>
                  <option value="Group Revenue Manager">Group Revenue Manager</option>
                  <option value="Property Viewer">Property Viewer (Read-Only)</option>
                </select>
                <div className="text-[11px] text-[var(--text-muted)] truncate">{session.actor}</div>
              </div>

              <div className="pt-2.5 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] leading-relaxed">
                Synthetic 5-property dataset (Oct 2025–Oct 2026) · Seed 20261001 · Decision-support only
              </div>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="flex-1 min-w-0 flex flex-col">
            {/* Contextual Single-Row Top Header Bar */}
            <header className="h-14 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 transition-colors duration-300">
              <div className="flex items-center gap-2.5 text-sm min-w-0">
                <span className="text-[var(--text-muted)] hidden sm:inline whitespace-nowrap">Aurelia Group</span>
                <span className="text-[var(--border-strong)] hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <motion.h1
                  key={activeNavMeta.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: SILK_EASE }}
                  className="font-display text-[21px] font-semibold text-[var(--text-primary)] truncate whitespace-nowrap leading-none"
                >
                  {activeNavMeta.label}
                </motion.h1>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {/* Property Filter (strictly reflects role-authorized properties) */}
                <select
                  aria-label="Filter by hotel property"
                  value={selectedPropertyId ?? 'ALL'}
                  onChange={(e) => setSelectedPropertyId(e.target.value === 'ALL' ? null : e.target.value)}
                  className="px-3 py-1.5 text-xs font-medium hotel-control max-w-[200px]"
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
                  className="px-3 py-1.5 text-xs font-medium font-mono hotel-control"
                >
                  {[...(bootstrap?.periods ?? ['2026-10'])].reverse().map((p) => (
                    <option key={p} value={p}>
                      {formatPeriodLabel(p)}
                    </option>
                  ))}
                </select>

                {/* Secondary quick-jump CTA on non-command, non-investigation screens only (keeps Hero CTA singular on first screen) */}
                {activeScreen !== 'command' && activeScreen !== 'investigation' && (
                  <TactileButton
                    type="button"
                    variant="secondary"
                    onClick={() => handleNavigateInvestigation(FLAGSHIP_DEFAULT_QUESTION)}
                    className="px-3.5 py-1.5 text-xs hidden sm:inline-flex"
                  >
                    Investigate Profitability
                  </TactileButton>
                )}
              </div>
            </header>

            {/* Mobile Navigation & Theme Fallback */}
            <div className="lg:hidden bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-4 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreen(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      activeScreen === item.id
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold border border-[var(--accent-gold)]/30'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label={isDark ? 'Switch to Heritage Ivory theme' : 'Switch to Midnight Navy theme'}
                onClick={() => setThemeMode(isDark ? 'heritage-ivory' : 'midnight-navy')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--accent-text)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                <span>{isDark ? 'Midnight Navy' : 'Heritage Ivory'}</span>
              </button>
            </div>

            {/* Active Screen Viewport with Architectural Crossfade */}
            <main className="flex-1 px-4 sm:px-6 py-5 max-w-[1440px] w-full mx-auto">
              <PageStage screenKey={activeScreen}>
                {activeScreen === 'command' && (
                  <CommandCenterView
                    data={commandData}
                    allOpportunities={opportunities}
                    loading={loadingView}
                    isDark={isDark}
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
                    onNavigateDecisions={() => setActiveScreen('decisions')}
                    onResetToGroupLatest={() => {
                      setSelectedPropertyId(null);
                      setPeriod('2026-10');
                    }}
                  />
                )}

                {activeScreen === 'profitability' && (
                  <ProfitabilityView
                    data={profitabilityData}
                    loading={loadingView}
                    isDark={isDark}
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
                    nebiusPrimaryModel={
                      bootstrap?.inferenceConfig?.nebiusPrimaryModel ?? 'Qwen/Qwen3-30B-A3B-Instruct-2507'
                    }
                    dataQualityChecks={bootstrap?.dataQualityChecks ?? []}
                    connectors={bootstrap?.connectors ?? []}
                    running={runningEval}
                    runningBenchmark={runningBenchmark}
                    onRunSuite={handleRunEvaluationSuite}
                    onRunBenchmark={handleRunModelBenchmark}
                  />
                )}
              </PageStage>
            </main>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
