import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ShieldAlert,
  ShieldCheck,
  Search,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import type { InvestigationResult, ProfitOpportunity } from '../../shared/types.ts';
import { formatEur, formatPeriodLabel } from '../api.ts';
import { BrassHairline, SILK_EASE, TactileButton } from './MotionPrimitives.tsx';

interface InvestigationViewProps {
  activeInvestigation: InvestigationResult | null;
  history: InvestigationResult[];
  opportunities: ProfitOpportunity[];
  running: boolean;
  error: string | null;
  questionInput: string;
  onChangeQuestion: (q: string) => void;
  onRunInvestigation: (question: string) => void;
  onSelectHistory: (inv: InvestigationResult) => void;
  onReviewOpportunity: (opportunityId: string) => void;
}

const FLAGSHIP_PROMPTS = [
  'Why did our profitability decline this month despite increasing occupancy, and what should I do?',
  'Why did Hotel Berlin Mitte’s GOPPAR decline while occupancy increased?',
  'What is causing F&B and MICE margin compression across Berlin and Vienna?',
  'Which distribution channels are eroding Net RevPAR across the hotel group?',
];

const POLICY_PLAIN_NAMES: Record<string, string> = {
  'KB-POL-001': 'OTA commission cap policy',
  'KB-POL-002': 'F&B COGS & waste policy',
  'KB-POL-003': 'agency labour cap policy',
  'KB-POL-004': 'MICE operations standard',
  'KB-HIST-001': 'Munich Q2 OTA precedent',
  'KB-DEC-001': 'Munich rate-fencing decision',
  'KB-OUT-001': 'Zurich F&B verified outcome',
  'KB-TRM-001': 'TRM 8R & 3C pricing policy',
};

function humanizePolicyProse(text: string): string {
  return text
    .replace(/\s*\(\s*KB-(?:POL|HIST|DEC|OUT|TRM)-\d{3}\s*\)/g, '')
    .replace(/\bKB-(?:POL|HIST|DEC|OUT|TRM)-\d{3}\b/g, (code) => POLICY_PLAIN_NAMES[code] ?? code);
}

export const InvestigationView: React.FC<InvestigationViewProps> = ({
  activeInvestigation,
  history,
  opportunities,
  running,
  error,
  questionInput,
  onChangeQuestion,
  onRunInvestigation,
  onSelectHistory,
  onReviewOpportunity,
}) => {
  const [selectedStep, setSelectedStep] = useState<number>(1);
  const [traceExpanded, setTraceExpanded] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (questionInput.trim().length >= 5) {
      setSelectedStep(1);
      setTraceExpanded(false);
      onRunInvestigation(questionInput.trim());
    }
  };

  const currentTrace =
    activeInvestigation?.agentTraces.find((t) => t.stepNumber === selectedStep) ??
    activeInvestigation?.agentTraces[0] ??
    null;

  const recommendedOpps = activeInvestigation
    ? opportunities.filter((o) => activeInvestigation.recommendedOpportunityIds.includes(o.opportunityId))
    : [];

  const totalActiveOppsCount = opportunities.filter((o) => o.status !== 'MEASURED' && o.status !== 'REJECTED').length;

  const isStepLlm = (stepNumber: number, inv: InvestigationResult): boolean => {
    if (stepNumber === 7 && inv.llmSynthesisMode !== 'DETERMINISTIC_FALLBACK') return true;
    if (stepNumber === 6 && inv.independentAudit?.status === 'COMPLETED') return true;
    return false;
  };

  const getStepBadge = (stepNumber: number, inv: InvestigationResult): { label: string; isLlm: boolean } => {
    if (stepNumber === 6 && inv.independentAudit?.status === 'COMPLETED') {
      return {
        label: `LLM Auditor · ${inv.independentAudit.modelTelemetry.modelId} · Nebius Token Factory`,
        isLlm: true,
      };
    }
    if (stepNumber === 7 && inv.llmSynthesisMode !== 'DETERMINISTIC_FALLBACK') {
      const modelId = inv.modelTelemetry?.modelId ?? 'Open Model';
      const providerLabel =
        inv.llmSynthesisMode === 'NEBIUS_TOKEN_FACTORY' ? 'Nebius Token Factory' : 'Cloud Baseline';
      return { label: `LLM Primary · ${modelId} · ${providerLabel}`, isLlm: true };
    }
    return { label: 'Deterministic tool', isLlm: false };
  };

  const getTraceSummaryLine = (inv: InvestigationResult): string => {
    const totalSteps = inv.agentTraces.length;
    const llmSteps = inv.agentTraces.filter((t) => isStepLlm(t.stepNumber, inv)).length;
    const detSteps = totalSteps - llmSteps;
    const totalMs = inv.agentTraces.reduce((s, t) => s + t.durationMs, 0);
    const secs = (totalMs / 1000).toFixed(1);
    const primaryCost = inv.modelTelemetry?.estimatedCostUsd ?? 0;
    const auditCost =
      inv.independentAudit?.status === 'COMPLETED'
        ? inv.independentAudit.modelTelemetry.estimatedCostUsd ?? 0
        : 0;
    const cost = `$${(primaryCost + auditCost).toFixed(5)}`;
    return `${totalSteps} steps · ${detSteps} deterministic · ${llmSteps} LLM · ${secs} s · ${cost}`;
  };

  const formatAuditVerdict = (
    verdict: 'SUPPORTED_WITH_CAVEATS' | 'CHALLENGED_NEEDS_REVIEW' | 'INSUFFICIENT_EVIDENCE'
  ): { label: string; tone: 'gain' | 'warn' | 'loss' } => {
    if (verdict === 'SUPPORTED_WITH_CAVEATS') {
      return { label: 'Supported with caveats', tone: 'gain' };
    }
    if (verdict === 'CHALLENGED_NEEDS_REVIEW') {
      return { label: 'Challenged — GM review advised', tone: 'warn' };
    }
    return { label: 'Insufficient evidence', tone: 'loss' };
  };

  return (
    <div className="space-y-6">
      {/* Executive Question Input Panel */}
      <div className="hotel-surface p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              AI Investigation Center
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              Ask an executive profitability question. The deterministic engine computes every figure, Qwen drafts the
              root-cause brief, and NVIDIA Nemotron independently audits every claim before manager approval.
            </p>
          </div>
          <div className="text-xs text-[var(--text-muted)] font-mono shrink-0">
            Deterministic Math · Read-Only Tools · Human Approval Gated
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={questionInput}
              onChange={(e) => onChangeQuestion(e.target.value)}
              placeholder="e.g., Why did our profitability decline this month despite increasing occupancy, and what should I do?"
              className="w-full pl-10 pr-4 py-2.5 text-sm hotel-control placeholder:text-[var(--text-muted)]"
            />
          </div>
          <TactileButton
            type="submit"
            variant="primary"
            disabled={running || questionInput.trim().length < 5}
            className="px-5 py-2.5 text-sm"
          >
            {running ? 'Running Investigation...' : 'Run Investigation'}
          </TactileButton>
        </form>

        {/* Suggested Flagship Scenarios */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="text-[var(--text-muted)] font-medium">Executive prompts:</span>
          {FLAGSHIP_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                onChangeQuestion(prompt);
                setSelectedStep(1);
                setTraceExpanded(false);
                onRunInvestigation(prompt);
              }}
              className="text-[var(--accent-text)] hover:underline text-left cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {error && (
          <div
            className="mt-4 p-3 rounded-lg text-sm flex items-center gap-2 border"
            style={{
              backgroundColor: 'var(--signal-loss-soft)',
              borderColor: 'var(--signal-loss-border)',
              color: 'var(--signal-loss)',
            }}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Loading State with Brass Progress Shimmer */}
      {running && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: SILK_EASE }}
          className="hotel-surface p-8 text-center space-y-3"
        >
          <div className="mx-auto w-48 h-0.5 bg-[var(--border-subtle)] overflow-hidden rounded-full">
            <motion.div
              className="h-full w-20 bg-[var(--accent-gold)]"
              animate={{ x: [-80, 192] }}
              transition={{ repeat: Infinity, duration: 1.25, ease: 'easeInOut' }}
            />
          </div>
          <div className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Running Hospitality Profitability Investigation
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            6 deterministic ledger &amp; policy tools + Qwen primary brief + NVIDIA Nemotron independent evidence audit
          </div>
        </motion.div>
      )}

      {/* Active Investigation Output (Ordered: Answer → Actions → Calculations → Risk/Policy → Collapsible Trace) */}
      {!running && activeInvestigation && (
        <motion.div
          key={activeInvestigation.investigationId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: SILK_EASE }}
          className="space-y-6"
        >
          {/* LLM Notice if running in deterministic fallback mode */}
          {activeInvestigation.llmNotice && (
            <div
              className="rounded-lg px-4 py-3 text-xs flex items-center justify-between gap-4 border"
              style={{
                backgroundColor: 'var(--signal-warn-soft)',
                borderColor: 'var(--signal-warn-border)',
                color: 'var(--signal-warn)',
              }}
            >
              <span>{activeInvestigation.llmNotice}</span>
              <span className="font-mono shrink-0">Mode: Deterministic Engine</span>
            </div>
          )}

          {/* 0. Four-Role Decision Separation Strip (15-second executive clarity) */}
          <div className="hotel-surface overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] text-xs">
              <div className="px-4 py-3 space-y-0.5">
                <div className="font-mono text-[11px] text-[var(--text-muted)]">01 · FINANCIAL ENGINE</div>
                <div className="font-semibold text-[var(--text-primary)]">Verified USALI Facts</div>
                <div className="text-[var(--text-secondary)]">
                  Deterministic math · {activeInvestigation.keyCalculations.length} traced KPIs
                </div>
              </div>
              <div className="px-4 py-3 space-y-0.5">
                <div className="font-mono text-[11px] text-[var(--accent-text)]">02 · QWEN (PRIMARY AI)</div>
                <div className="font-semibold text-[var(--text-primary)]">Proposed Root Cause</div>
                <div className="text-[var(--text-secondary)] truncate" title={activeInvestigation.modelTelemetry?.modelId}>
                  {activeInvestigation.modelTelemetry?.modelId ?? 'Deterministic fallback'} ·{' '}
                  {activeInvestigation.modelTelemetry?.latencyMs ?? 0}ms
                </div>
              </div>
              <div className="px-4 py-3 space-y-0.5">
                <div className="font-mono text-[11px] text-[var(--accent-text)]">03 · NEMOTRON (AUDITOR)</div>
                <div className="font-semibold text-[var(--text-primary)]">Independent Audit</div>
                <div className="text-[var(--text-secondary)]">
                  {activeInvestigation.independentAudit?.status === 'COMPLETED' &&
                  activeInvestigation.independentAudit.findings ? (
                    <span
                      style={{
                        color:
                          formatAuditVerdict(activeInvestigation.independentAudit.findings.auditVerdict).tone === 'gain'
                            ? 'var(--signal-gain)'
                            : formatAuditVerdict(activeInvestigation.independentAudit.findings.auditVerdict).tone ===
                                'warn'
                              ? 'var(--signal-warn)'
                              : 'var(--signal-loss)',
                      }}
                      className="font-medium"
                    >
                      {formatAuditVerdict(activeInvestigation.independentAudit.findings.auditVerdict).label} (
                      {activeInvestigation.independentAudit.findings.overallConfidencePct}%)
                    </span>
                  ) : (
                    <span>Deterministic stress fallback</span>
                  )}
                </div>
              </div>
              <div className="px-4 py-3 space-y-0.5">
                <div className="font-mono text-[11px] text-[var(--text-muted)]">04 · HUMAN MANAGER</div>
                <div className="font-semibold text-[var(--text-primary)]">Final Approval Gate</div>
                <div className="text-[var(--text-secondary)]">
                  {recommendedOpps.length} action{recommendedOpps.length === 1 ? '' : 's'} awaiting GM sign-off
                </div>
              </div>
            </div>
          </div>

          {/* 1. Executive Brief Dossier Card (Qwen Proposed Investigation) */}
          <div className="hotel-surface p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
              <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-2">
                <span className="font-mono text-[var(--text-secondary)]">
                  {activeInvestigation.investigationId}
                </span>
                <span aria-hidden="true">·</span>
                <span>Period {formatPeriodLabel(activeInvestigation.targetPeriod)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Brief author:{' '}
                  <span className="text-[var(--text-primary)] font-medium">
                    {activeInvestigation.llmSynthesisMode === 'NEBIUS_TOKEN_FACTORY'
                      ? `Nebius Token Factory (${activeInvestigation.modelTelemetry?.modelId ?? 'Open Model'})`
                      : activeInvestigation.llmSynthesisMode === 'GEMINI_BASELINE'
                        ? `Cloud Baseline (${activeInvestigation.modelTelemetry?.modelId ?? 'gemini-2.5-flash'})`
                        : 'Deterministic Financial Engine'}
                  </span>
                </span>
                {activeInvestigation.modelTelemetry && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {activeInvestigation.modelTelemetry.latencyMs}ms
                      {activeInvestigation.modelTelemetry.estimatedCostUsd !== null
                        ? ` · $${activeInvestigation.modelTelemetry.estimatedCostUsd.toFixed(5)}`
                        : ''}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>Confidence: {activeInvestigation.executiveAnswer.confidenceLabel}</span>
              </div>
              <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                Requested by {activeInvestigation.actor} ({activeInvestigation.actorRole})
              </div>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                {humanizePolicyProse(activeInvestigation.executiveAnswer.headline)}
              </h3>
            </div>

            {/* Executive Summary Pillars + 3 Verified Metric Tiles */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1">
              <div className="lg:col-span-4 space-y-1.5">
                <div className="text-xs font-semibold text-[var(--text-muted)]">What happened</div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {humanizePolicyProse(activeInvestigation.executiveAnswer.whatHappened)}
                </p>
              </div>
              <div className="lg:col-span-5 space-y-1.5">
                <div className="text-xs font-semibold text-[var(--text-muted)]">
                  Why it happened (verified root causes)
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {humanizePolicyProse(activeInvestigation.executiveAnswer.whyItHappened)}
                </p>
              </div>
              <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] pt-4 lg:pt-0 lg:pl-5 space-y-3">
                <div>
                  <div className="text-xs text-[var(--text-muted)]">Primary Responsible Property</div>
                  <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                    {activeInvestigation.executiveAnswer.primaryResponsibleProperty}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-muted)]">Monthly GOP Contraction</div>
                  <div className="text-lg font-mono tabular-nums font-semibold text-[var(--signal-loss)] mt-0.5">
                    −{formatEur(activeInvestigation.executiveAnswer.totalGopShortfallEur)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-muted)]">Quantified Recovery Potential</div>
                  <div className="text-lg font-mono tabular-nums font-semibold text-[var(--signal-gain)] mt-0.5">
                    +{formatEur(activeInvestigation.executiveAnswer.recoverableMonthlyGopEur)}/mo
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Top {recommendedOpps.length} of {Math.max(totalActiveOppsCount, recommendedOpps.length)} active
                    actions
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 1b. Independent AI Auditor Panel (NVIDIA Nemotron via Nebius Token Factory) */}
          {activeInvestigation.independentAudit && (
            <div className="hotel-surface overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                    <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                      Independent Evidence Audit (NVIDIA Nemotron)
                    </h3>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    Read-only second-model challenge of Qwen&apos;s brief against verified ledger facts — never overrides
                    engine math or approves actions
                  </p>
                </div>
                <div className="text-right space-y-0.5">
                  {activeInvestigation.independentAudit.status === 'COMPLETED' &&
                  activeInvestigation.independentAudit.findings ? (
                    <>
                      <div
                        className="text-xs font-semibold"
                        style={{
                          color:
                            formatAuditVerdict(activeInvestigation.independentAudit.findings.auditVerdict).tone ===
                            'gain'
                              ? 'var(--signal-gain)'
                              : formatAuditVerdict(activeInvestigation.independentAudit.findings.auditVerdict).tone ===
                                  'warn'
                                ? 'var(--signal-warn)'
                                : 'var(--signal-loss)',
                        }}
                      >
                        {formatAuditVerdict(activeInvestigation.independentAudit.findings.auditVerdict).label} ·{' '}
                        {activeInvestigation.independentAudit.findings.overallConfidencePct}% evidence confidence
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                        {activeInvestigation.independentAudit.modelTelemetry.modelId} ·{' '}
                        {activeInvestigation.independentAudit.modelTelemetry.latencyMs}ms
                        {activeInvestigation.independentAudit.modelTelemetry.estimatedCostUsd !== null
                          ? ` · $${activeInvestigation.independentAudit.modelTelemetry.estimatedCostUsd.toFixed(5)}`
                          : ''}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs font-mono text-[var(--signal-warn)]">Deterministic Stress Fallback</div>
                  )}
                </div>
              </div>

              {activeInvestigation.independentAudit.status === 'COMPLETED' &&
              activeInvestigation.independentAudit.findings ? (
                <div className="p-5 space-y-5 text-xs">
                  {/* Audit Summary + Root-Cause Challenge + Unsupported Claims */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-2">
                      <div className="font-semibold text-[var(--text-muted)]">
                        Independent Root-Cause Challenge
                      </div>
                      <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                        {activeInvestigation.independentAudit.findings.rootCauseChallenge}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {activeInvestigation.independentAudit.findings.executiveSummary}
                      </p>
                    </div>
                    <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] pt-4 lg:pt-0 lg:pl-5 space-y-2">
                      <div className="font-semibold text-[var(--text-muted)]">
                        Unsupported Claims Check (
                        {activeInvestigation.independentAudit.findings.unsupportedClaimsDetected.length})
                      </div>
                      {activeInvestigation.independentAudit.findings.unsupportedClaimsDetected.length > 0 ? (
                        <ul className="space-y-1.5">
                          {activeInvestigation.independentAudit.findings.unsupportedClaimsDetected.map((claim, idx) => (
                            <li
                              key={idx}
                              className="p-2 rounded border text-xs leading-snug"
                              style={{
                                backgroundColor: 'var(--signal-loss-soft)',
                                borderColor: 'var(--signal-loss-border)',
                                color: 'var(--signal-loss)',
                              }}
                            >
                              {claim}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-xs text-[var(--signal-gain)] font-medium">
                          0 unsupported claims detected — every material figure in Qwen&apos;s brief traces to the
                          Financial Intelligence Engine.
                        </div>
                      )}

                      {activeInvestigation.independentAudit.findings.contradictionsAndGaps.length > 0 && (
                        <div className="pt-2 space-y-1">
                          <div className="font-semibold text-[var(--text-muted)]">
                            Contradictions &amp; Confidence Gaps
                          </div>
                          <ul className="space-y-1 text-[var(--text-secondary)]">
                            {activeInvestigation.independentAudit.findings.contradictionsAndGaps.map((gap, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-[var(--signal-warn)] font-mono">•</span>
                                <span>{gap}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Claim-by-Claim Evidence Audit */}
                  <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2">
                    <div className="font-semibold text-[var(--text-muted)]">
                      Claim-Level Evidence Verification
                    </div>
                    <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-md overflow-hidden">
                      {activeInvestigation.independentAudit.findings.evidenceAudit.map((item, idx) => (
                        <div
                          key={idx}
                          className="px-3.5 py-2.5 flex flex-col md:flex-row md:items-start justify-between gap-2 bg-[var(--bg-surface)]"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="font-medium text-[var(--text-primary)]">{item.claim}</div>
                            <div className="text-[var(--text-secondary)]">{item.note}</div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
                            {item.sourceRef && (
                              <span className="text-[var(--text-muted)]">{item.sourceRef}</span>
                            )}
                            <span
                              className="font-semibold"
                              style={{
                                color:
                                  item.status === 'VERIFIED'
                                    ? 'var(--signal-gain)'
                                    : item.status === 'PARTIALLY_SUPPORTED'
                                      ? 'var(--signal-warn)'
                                      : 'var(--signal-loss)',
                              }}
                            >
                              {item.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Missing Evidence, Alternative Explanations, and Opportunity Critique */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 border-t border-[var(--border-subtle)] pt-4">
                    <div className="space-y-1.5">
                      <div className="font-semibold text-[var(--text-muted)]">Missing Evidence to Verify</div>
                      <ul className="space-y-1.5 text-[var(--text-secondary)]">
                        {activeInvestigation.independentAudit.findings.missingEvidence.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-[var(--accent-text)] font-mono">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-semibold text-[var(--text-muted)]">Alternative Explanations</div>
                      <ul className="space-y-1.5 text-[var(--text-secondary)]">
                        {activeInvestigation.independentAudit.findings.alternativeExplanations.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-[var(--accent-text)] font-mono">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-semibold text-[var(--text-muted)]">Opportunity Challenges</div>
                      <div className="space-y-2">
                        {activeInvestigation.independentAudit.findings.opportunityChallenges.map((oc) => (
                          <div key={oc.opportunityId} className="space-y-0.5">
                            <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                              <span className="text-[var(--accent-text)] font-medium">{oc.opportunityId}</span>
                              <span
                                className="font-semibold"
                                style={{
                                  color:
                                    oc.verdict === 'SOUND'
                                      ? 'var(--signal-gain)'
                                      : oc.verdict === 'CHALLENGED'
                                        ? 'var(--signal-warn)'
                                        : 'var(--signal-loss)',
                                }}
                              >
                                {oc.verdict.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <div className="text-[var(--text-secondary)] leading-snug">{oc.challenge}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                  {activeInvestigation.independentAudit.notice ??
                    'Independent AI auditor unavailable; deterministic adversarial stress checks remain active below.'}
                </div>
              )}
            </div>
          )}

          <BrassHairline />

          {/* 2. Recommended Interventions for GM Approval */}
          <div className="hotel-surface overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  Recommended Interventions for GM Approval
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Select an action to inspect the calculation chain and approve or reject in the Opportunity Center
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-[var(--signal-gain)] font-medium">
                Top {recommendedOpps.length} of {Math.max(totalActiveOppsCount, recommendedOpps.length)} actions · +
                {formatEur(activeInvestigation.executiveAnswer.recoverableMonthlyGopEur)}/mo
              </span>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {recommendedOpps.map((opp) => (
                <div
                  key={opp.opportunityId}
                  className="px-5 py-4 hover:bg-[var(--bg-hover)] transition-colors flex items-start justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
                      <span className="font-mono font-medium text-[var(--accent-text)]">{opp.opportunityId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.propertyName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.responsibleDepartment}</span>
                    </div>
                    <div className="text-sm font-medium text-[var(--text-primary)]">{opp.title}</div>
                    <p className="text-xs text-[var(--text-secondary)]">{opp.proposedAction}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-1.5">
                    <div className="text-sm font-mono tabular-nums font-semibold text-[var(--signal-gain)]">
                      +{formatEur(opp.expectedMonthlyImpactEur)}/mo
                    </div>
                    <button
                      onClick={() => onReviewOpportunity(opp.opportunityId)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      <span>Review &amp; Decide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Traceable Financial Calculations Table */}
          <div className="hotel-surface overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Traceable Financial Calculations
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Every metric below is computed deterministically by the Financial Intelligence Engine — math is never
                done by the model
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                    <th className="text-left py-2.5 px-5">Metric</th>
                    <th className="text-left py-2.5 px-3">Property</th>
                    <th className="text-left py-2.5 px-3">Exact Formula</th>
                    <th className="text-right py-2.5 px-3">Prior (Sep 26)</th>
                    <th className="text-right py-2.5 px-3">Current (Oct 26)</th>
                    <th className="text-right py-2.5 px-3">Movement</th>
                    <th className="text-right py-2.5 px-5">Source Ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {activeInvestigation.keyCalculations.map((calc) => (
                    <tr key={`${calc.metric}-${calc.property}`} className="hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="py-2.5 px-5 font-medium text-[var(--text-primary)]">{calc.metric}</td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">{calc.property}</td>
                      <td className="py-2.5 px-3 font-mono text-xs text-[var(--text-muted)]">{calc.formula}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                        {calc.priorValue}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                        {calc.currentValue}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {calc.delta}
                      </td>
                      <td className="py-2.5 px-5 text-right font-mono text-xs text-[var(--text-muted)]">
                        {calc.sourceRef}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Risk Challenge & Policy Grounding */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Adversarial Challenges */}
            <div className="hotel-surface p-5 space-y-3">
              <div className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                <ShieldAlert className="w-4 h-4 text-[var(--signal-warn)]" />
                <span>Adversarial Review (Risk &amp; Challenge)</span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {activeInvestigation.adversarialChallenges.slice(0, 3).map((ch) => (
                  <div key={ch.targetOpportunityId} className="py-2.5 first:pt-0 last:pb-0 space-y-1 text-xs">
                    <div className="font-mono font-medium text-[var(--accent-text)]">{ch.targetOpportunityId}</div>
                    <div className="text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--signal-warn)]">Challenge:</span> {ch.challenge}
                    </div>
                    <div className="text-[var(--text-muted)]">
                      <span className="font-medium text-[var(--text-primary)]">Stress Check:</span> {ch.mitigation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RAG Knowledge Citations */}
            <div className="hotel-surface p-5 space-y-3">
              <div className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                <BookOpen className="w-4 h-4 text-[var(--accent-text)]" />
                <span>Retrieved Knowledge &amp; Policy Grounding</span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {activeInvestigation.ragReferences.map((doc) => (
                  <div key={doc.docId} className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">{doc.title}</span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">{doc.docId}</span>
                    </div>
                    <div className="text-[var(--text-muted)]">
                      {doc.factType.replace('_', ' ')} · {doc.sourceRef}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Collapsible Honest 8-Step Agent Execution Trace (Collapsed by Default) */}
          <div className="hotel-surface overflow-hidden">
            <button
              type="button"
              onClick={() => setTraceExpanded((prev) => !prev)}
              aria-expanded={traceExpanded}
              className="w-full px-5 py-4 text-left flex flex-wrap items-center justify-between gap-4 hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  {traceExpanded ? (
                    <ChevronDown className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                  )}
                  <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    Execution Trace (Audit &amp; Provenance)
                  </h3>
                </div>
                <p className="text-xs text-[var(--text-secondary)] pl-6">
                  Math is never done by the model.{' '}
                  <span className="font-mono tabular-nums text-[var(--text-muted)]">
                    {getTraceSummaryLine(activeInvestigation)}
                  </span>
                </p>
              </div>
              <span className="text-xs font-medium text-[var(--accent-text)] shrink-0">
                {traceExpanded ? 'Hide trace' : 'Inspect all 8 steps'}
              </span>
            </button>

            {traceExpanded && (
              <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-[var(--border-subtle)]">
                {/* Left Rail: Ordered 8 Agent Steps with Honest Tool vs LLM Badges */}
                <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                  {activeInvestigation.agentTraces.map((step) => {
                    const isActive = currentTrace?.stepNumber === step.stepNumber;
                    const badge = getStepBadge(step.stepNumber, activeInvestigation);
                    return (
                      <button
                        key={step.stepNumber}
                        type="button"
                        onClick={() => setSelectedStep(step.stepNumber)}
                        className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                          isActive ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono text-[var(--text-muted)]">0{step.stepNumber}</span>
                            <span
                              className={`font-semibold ${
                                isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {step.agent}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                            <span
                              className={
                                badge.isLlm
                                  ? 'text-[var(--accent-text)] font-medium'
                                  : 'text-[var(--text-muted)]'
                              }
                            >
                              {badge.label}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-[var(--signal-gain)] shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{step.durationMs}ms</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Panel: Selected Agent Step Inspection */}
                <div className="lg:col-span-7 p-6">
                  <AnimatePresence mode="wait">
                    {currentTrace && (
                      <motion.div
                        key={currentTrace.stepNumber}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: SILK_EASE }}
                        className="space-y-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                          <div>
                            <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-2">
                              <span>
                                Step 0{currentTrace.stepNumber} · {currentTrace.phase}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-mono ${
                                  getStepBadge(currentTrace.stepNumber, activeInvestigation).isLlm
                                    ? 'text-[var(--accent-text)] font-semibold'
                                    : 'text-[var(--text-secondary)]'
                                }`}
                              >
                                {getStepBadge(currentTrace.stepNumber, activeInvestigation).label}
                              </span>
                            </div>
                            <h4 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-0.5">
                              {currentTrace.agent}
                            </h4>
                          </div>
                          <div className="text-xs text-[var(--text-muted)] font-mono">
                            Handoff →{' '}
                            <span className="text-[var(--text-primary)] font-medium">{currentTrace.handoffTo}</span>
                          </div>
                        </div>

                        <div>
                          <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">Step Output</div>
                          <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                            {humanizePolicyProse(currentTrace.summary)}
                          </p>
                        </div>

                        <div>
                          <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                            Structured Findings
                          </div>
                          <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                            {currentTrace.structuredFindings.map((finding, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-[var(--accent-text)] font-mono text-xs mt-0.5">•</span>
                                <span>{finding}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-subtle)]">
                          <div>
                            <div className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                              Controlled Tools Invoked
                            </div>
                            <div className="space-y-1">
                              {currentTrace.toolsInvoked.map((tool) => (
                                <div key={tool} className="text-xs font-mono text-[var(--text-secondary)]">
                                  {tool}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                              Traceable Evidence Citations
                            </div>
                            <div className="space-y-2">
                              {currentTrace.citations.map((cit) => (
                                <div key={cit.citationId} className="text-xs">
                                  <div className="font-medium text-[var(--text-primary)]">
                                    {cit.label}{' '}
                                    <span className="font-mono text-[var(--text-muted)]">({cit.sourceRef})</span>
                                  </div>
                                  <div className="font-mono tabular-nums text-[var(--text-secondary)]">
                                    {cit.exactValue}
                                    {cit.comparison ? ` · ${cit.comparison}` : ''}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Investigation History */}
      {history.length > 1 && (
        <div className="hotel-surface p-5">
          <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mb-3">
            Recent Investigations
          </h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {history.slice(0, 5).map((inv) => (
              <button
                key={inv.investigationId}
                type="button"
                onClick={() => {
                  setSelectedStep(1);
                  setTraceExpanded(false);
                  onSelectHistory(inv);
                }}
                className="w-full py-2.5 text-left flex items-center justify-between gap-4 hover:bg-[var(--bg-hover)] px-2 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--text-primary)] truncate">{inv.question}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {inv.investigationId} · {formatPeriodLabel(inv.targetPeriod)} · {inv.actor}
                  </div>
                </div>
                <span className="text-xs font-mono text-[var(--accent-text)] shrink-0">Open</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
