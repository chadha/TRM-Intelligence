import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Search, ShieldAlert } from 'lucide-react';
import type { OpportunityStatus, ProfitOpportunity, UserRole } from '../../shared/types.ts';
import { formatEur } from '../api.ts';
import { AnimatedNumber, SILK_EASE, SilkSegmentedControl, TactileButton } from './MotionPrimitives.tsx';

interface OpportunityCenterViewProps {
  opportunities: ProfitOpportunity[];
  selectedOpportunityId: string | null;
  onSelectOpportunity: (id: string) => void;
  userRole: UserRole;
  onSubmitDecision: (params: {
    opportunityId: string;
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_INVESTIGATION';
    notes: string;
  }) => Promise<void>;
  decisionError: string | null;
  submitting: boolean;
}

type SortKey = 'priorityScore' | 'expectedMonthlyImpactEur' | 'confidencePct' | 'timeToRealizeDays';

const STATUS_LABELS: Record<OpportunityStatus, { text: string; className: string }> = {
  PROPOSED: { text: 'Proposed', className: 'text-[var(--accent-text)]' },
  APPROVED: { text: 'Approved', className: 'text-[var(--signal-gain)]' },
  IN_PROGRESS: { text: 'In Progress', className: 'text-[var(--signal-warn)]' },
  IMPLEMENTED: { text: 'Implemented', className: 'text-[var(--signal-gain)]' },
  MEASURED: { text: 'Measured (Verified)', className: 'text-[var(--signal-gain)]' },
  REJECTED: { text: 'Rejected', className: 'text-[var(--text-muted)]' },
  NEEDS_INVESTIGATION: { text: 'Needs Investigation', className: 'text-[var(--signal-warn)]' },
};

const FILTER_TABS = [
  { id: 'ACTIVE', label: 'Active Queue' },
  { id: 'ALL', label: 'All' },
  { id: 'PROPOSED', label: 'Proposed' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'MEASURED', label: 'Measured' },
];

function getAnnualisedBasisLabel(monthly: number, annualized: number): string | null {
  if (monthly <= 0) return null;
  const ratio = annualized / monthly;
  if (Math.abs(ratio - 10) < 0.05) return '10 months after a 2-month ramp';
  if (Math.abs(ratio - 9) < 0.05) return '9 peak/normal months';
  if (Math.abs(ratio - 12) < 0.05) return '12 months';
  return null;
}

function buildCalculationChain(opp: ProfitOpportunity): string {
  const ledgerRef = opp.supportingEvidence[0]?.sourceRef ?? opp.opportunityId;
  const firstEv = opp.supportingEvidence[0];
  const monthlyFormatted = `${formatEur(opp.expectedMonthlyImpactEur)}/mo`;

  // Derive exact excess-vs-prior + haircut arithmetic directly from supportingEvidence & calculationAssumptions when present
  const currMatch = firstEv?.exactValue?.match(/€([0-9][0-9,]*(?:\.[0-9]+)?)/);
  const priorMatch = firstEv?.comparison?.match(/vs\s+€([0-9][0-9,]*(?:\.[0-9]+)?)/i);
  const haircutMatch = opp.calculationAssumptions.join(' ').match(/(\d+(?:\.\d+)?)%\s+haircut/i);
  if (currMatch && priorMatch && haircutMatch) {
    const curr = Number(currMatch[1].replace(/,/g, ''));
    const prior = Number(priorMatch[1].replace(/,/g, ''));
    const delta = Math.round(Math.abs(curr - prior));
    return `€${delta.toLocaleString('en-US')} excess commission × (1 − ${haircutMatch[1]}% haircut) = ${monthlyFormatted} · ${ledgerRef}`;
  }

  // Extract explicit MoM/budget profit swing when present in supporting evidence
  const momSwingMatch = firstEv?.comparison?.match(/€-?([0-9][0-9,]*(?:\.[0-9]+)?)/);
  if (momSwingMatch) {
    const swing = Math.round(Number(momSwingMatch[1].replace(/,/g, '')));
    const capturePct = swing > 0 ? Math.round((opp.expectedMonthlyImpactEur / swing) * 100) : null;
    if (capturePct !== null && capturePct > 0 && capturePct <= 115) {
      return `€${swing.toLocaleString('en-US')} ledger variance × ${capturePct}% target recovery = ${monthlyFormatted} · ${ledgerRef}`;
    }
  }

  // Fallback: concise primary assumption + verified monthly output + ledger ref
  const leadAssumption = opp.calculationAssumptions[0]?.replace(/\.$/, '') ?? opp.departmentName;
  return `${leadAssumption} → ${monthlyFormatted} · ${ledgerRef}`;
}

export const OpportunityCenterView: React.FC<OpportunityCenterViewProps> = ({
  opportunities,
  selectedOpportunityId,
  onSelectOpportunity,
  userRole,
  onSubmitDecision,
  decisionError,
  submitting,
}) => {
  const [sortBy, setSortBy] = useState<SortKey>('expectedMonthlyImpactEur');
  const [statusFilter, setStatusFilter] = useState<string>('ACTIVE');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const list = opportunities.filter((o) => {
      if (statusFilter === 'ACTIVE') return o.status !== 'MEASURED' && o.status !== 'REJECTED';
      if (statusFilter === 'ALL') return true;
      return o.status === statusFilter;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'timeToRealizeDays') return a.timeToRealizeDays - b.timeToRealizeDays;
      return b[sortBy] - a[sortBy];
    });
  }, [opportunities, sortBy, statusFilter]);

  const selected =
    opportunities.find((o) => o.opportunityId === selectedOpportunityId) ?? filtered[0] ?? opportunities[0] ?? null;

  const isReadOnly = userRole === 'Property Viewer';

  const handleAction = async (decision: 'APPROVE' | 'REJECT' | 'REQUEST_INVESTIGATION') => {
    if (!selected) return;
    await onSubmitDecision({
      opportunityId: selected.opportunityId,
      decision,
      notes: notes.trim(),
    });
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header Controls with Silk Segmented Tabs */}
      <div className="hotel-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Opportunity Center</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Financially quantified profit recovery opportunities ranked by GOP impact, confidence, effort, risk, and
            speed
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SilkSegmentedControl
            layoutGroupId="opportunity-status-tabs"
            options={FILTER_TABS}
            value={statusFilter}
            onChange={setStatusFilter}
          />

          <select
            aria-label="Sort opportunities"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="px-3 py-1.5 text-xs font-medium hotel-control"
          >
            <option value="expectedMonthlyImpactEur">Sort: Financial Impact (€)</option>
            <option value="priorityScore">Sort: Priority Rank</option>
            <option value="confidencePct">Sort: Confidence (%)</option>
            <option value="timeToRealizeDays">Sort: Fastest Realization</option>
          </select>
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Ranked Portfolio List */}
        <div className="xl:col-span-5 hotel-surface overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>{filtered.length} opportunities matching filter</span>
            <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
              Total +{formatEur(filtered.reduce((s, o) => s + o.expectedMonthlyImpactEur, 0))}/mo
            </span>
          </div>
          {filtered.length === 0 ? (
            <div className="p-6 text-sm text-[var(--text-muted)]">
              No opportunities match this status filter. Switch to &ldquo;All&rdquo; to view all initiatives.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((opp, idx) => {
                const isSelected = selected?.opportunityId === opp.opportunityId;
                const statusMeta = STATUS_LABELS[opp.status];
                return (
                  <button
                    key={opp.opportunityId}
                    type="button"
                    onClick={() => onSelectOpportunity(opp.opportunityId)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-[var(--text-muted)]">
                        <span className="font-mono font-medium text-[var(--accent-text)]">#{idx + 1}</span>
                        <span className="font-mono font-medium text-[var(--accent-text)]">{opp.opportunityId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.propertyName}</span>
                      </div>
                      <span className={`font-medium ${statusMeta.className}`}>{statusMeta.text}</span>
                    </div>
                    <div className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">{opp.title}</div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">
                        Conf {opp.confidencePct}% · Effort {opp.implementationEffort} · Risk {opp.riskLevel} ·{' '}
                        {opp.timeToRealizeDays}d
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[var(--signal-gain)] shrink-0">
                        +{formatEur(opp.expectedMonthlyImpactEur)}/mo
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Full Executive Decision Dossier with Smooth Crossfade */}
        <div className="xl:col-span-7">
          <AnimatePresence mode="wait">
            {selected && (
              <motion.div
                key={selected.opportunityId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="hotel-surface p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-mono font-medium text-[var(--accent-text)]">{selected.opportunityId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selected.propertyName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selected.responsibleDepartment}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${STATUS_LABELS[selected.status].className}`}>
                        {STATUS_LABELS[selected.status].text}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                      {selected.title}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs text-[var(--text-muted)]">Expected Monthly Impact</div>
                    <div className="text-2xl font-semibold text-[var(--signal-gain)]">
                      +<AnimatedNumber value={selected.expectedMonthlyImpactEur} formatter={(n) => formatEur(n)} />
                      <span className="text-sm font-normal text-[var(--text-muted)]">/mo</span>
                    </div>
                    {(() => {
                      const basis = getAnnualisedBasisLabel(
                        selected.expectedMonthlyImpactEur,
                        selected.expectedAnnualizedImpactEur
                      );
                      if (!basis) return null;
                      return (
                        <div className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                          Annualised +{formatEur(selected.expectedAnnualizedImpactEur)} ({basis})
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Calculation Chain — Explicit Arithmetic Trace */}
                <div className="px-3.5 py-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-muted)] uppercase tracking-wide text-[10px]">
                    Calculation Chain
                  </span>
                  <span className="font-mono tabular-nums text-[var(--text-primary)]">
                    {buildCalculationChain(selected)}
                  </span>
                </div>

                {/* Scoring Matrix Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-b border-[var(--border-subtle)] text-xs">
                  <div>
                    <div className="text-[var(--text-muted)]">Confidence</div>
                    <div className="font-mono tabular-nums font-semibold text-[var(--text-primary)] mt-0.5">
                      {selected.confidencePct}% ({selected.confidenceTier})
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Implementation Effort</div>
                    <div className="font-semibold text-[var(--text-primary)] mt-0.5">
                      {selected.implementationEffort}
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Operational Risk</div>
                    <div className="font-semibold text-[var(--text-primary)] mt-0.5">{selected.riskLevel}</div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Time to Realize</div>
                    <div className="font-mono tabular-nums font-semibold text-[var(--text-primary)] mt-0.5">
                      {selected.timeToRealizeDays} days
                    </div>
                  </div>
                </div>

                {/* Problem & Proposed Action */}
                <div className="space-y-4 text-sm">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">Problem Identified</div>
                    <p className="text-[var(--text-secondary)] leading-relaxed">{selected.problemIdentified}</p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">Proposed Management Action</div>
                    <p className="text-[var(--text-primary)] leading-relaxed">{selected.proposedAction}</p>
                  </div>
                </div>

                {/* Supporting Evidence */}
                <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    Supporting Evidence &amp; Ledger Citations
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {selected.supportingEvidence.map((ev) => (
                      <div key={ev.citationId} className="py-2 flex items-start justify-between gap-4 text-xs">
                        <div>
                          <div className="font-medium text-[var(--text-primary)]">{ev.label}</div>
                          <div className="font-mono text-[var(--text-muted)]">{ev.sourceRef}</div>
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-[var(--text-primary)] font-medium">{ev.exactValue}</div>
                          {ev.comparison && <div className="text-[var(--text-muted)]">{ev.comparison}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Assumptions & Risks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-[var(--border-subtle)] text-xs">
                  <div>
                    <div className="font-semibold text-[var(--text-muted)] mb-1.5">Calculation Assumptions</div>
                    <ul className="space-y-1.5 text-[var(--text-secondary)]">
                      {selected.calculationAssumptions.map((a, i) => (
                        <li key={i}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--text-muted)] mb-1.5">Risks &amp; Limitations</div>
                    <ul className="space-y-1.5 text-[var(--text-secondary)]">
                      {selected.risksAndLimitations.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Risk & Challenge Analyst Note */}
                <div className="p-3.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--text-secondary)] flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-[var(--signal-warn)] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">Risk &amp; Challenge Review: </span>
                    {selected.riskChallengeNote}
                  </div>
                </div>

                {/* Human Approval Gate Controls */}
                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Executive Decision Gate
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      Approver: <span className="font-medium text-[var(--text-primary)]">you ({userRole})</span> ·
                      Executes: <span className="font-medium text-[var(--text-primary)]">{selected.ownerRole}</span>
                    </span>
                  </div>

                  {selected.approvedBy && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs rounded-md px-3 py-2 border"
                      style={{
                        backgroundColor: 'var(--signal-gain-soft)',
                        borderColor: 'var(--signal-gain-border)',
                        color: 'var(--signal-gain)',
                      }}
                    >
                      Authorized by {selected.approvedBy} · {selected.decisionNotes}
                    </motion.div>
                  )}

                  {decisionError && (
                    <div
                      className="text-xs rounded-md px-3 py-2 border"
                      style={{
                        backgroundColor: 'var(--signal-loss-soft)',
                        borderColor: 'var(--signal-loss-border)',
                        color: 'var(--signal-loss)',
                      }}
                    >
                      {decisionError}
                    </div>
                  )}

                  {selected.status !== 'MEASURED' && (
                    <>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        disabled={isReadOnly}
                        placeholder={
                          isReadOnly
                            ? 'Property Viewer role is read-only. Switch role in sidebar to authorize actions.'
                            : 'Optional GM decision note for the immutable audit trail...'
                        }
                        className="w-full px-3.5 py-2 text-xs hotel-control placeholder:text-[var(--text-muted)] disabled:opacity-60"
                      />
                      <div className="flex flex-wrap items-center gap-2.5">
                        <TactileButton
                          type="button"
                          variant="primary"
                          disabled={submitting}
                          onClick={() => handleAction('APPROVE')}
                          className="px-4 py-2 text-xs"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve Action</span>
                        </TactileButton>
                        <TactileButton
                          type="button"
                          variant="secondary"
                          disabled={submitting}
                          onClick={() => handleAction('REQUEST_INVESTIGATION')}
                          className="px-4 py-2 text-xs"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>Request Further Investigation</span>
                        </TactileButton>
                        <TactileButton
                          type="button"
                          variant="danger"
                          disabled={submitting}
                          onClick={() => handleAction('REJECT')}
                          className="px-4 py-2 text-xs"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </TactileButton>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
