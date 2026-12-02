import React, { useMemo, useState } from 'react';
import { Check, X, Search, ShieldAlert } from 'lucide-react';
import type { OpportunityStatus, ProfitOpportunity, UserRole } from '../../shared/types.ts';
import { formatEur } from '../api.ts';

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
  PROPOSED: { text: 'Proposed', className: 'text-[#1D4ED8]' },
  APPROVED: { text: 'Approved', className: 'text-emerald-700' },
  IN_PROGRESS: { text: 'In Progress', className: 'text-amber-700' },
  IMPLEMENTED: { text: 'Implemented', className: 'text-emerald-700' },
  MEASURED: { text: 'Measured (Verified)', className: 'text-emerald-800' },
  REJECTED: { text: 'Rejected', className: 'text-slate-500' },
  NEEDS_INVESTIGATION: { text: 'Needs Investigation', className: 'text-amber-700' },
};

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
      {/* Header Controls */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Opportunity Center</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Financially quantified profit recovery opportunities ranked by GOP impact, confidence, effort, risk, and speed
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: 'ACTIVE', label: 'Active Queue' },
              { id: 'ALL', label: 'All' },
              { id: 'PROPOSED', label: 'Proposed' },
              { id: 'APPROVED', label: 'Approved' },
              { id: 'MEASURED', label: 'Measured' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Sort opportunities"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-[#1D4ED8]"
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
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>{filtered.length} opportunities matching filter</span>
            <span className="font-mono tabular-nums">
              Total +{formatEur(filtered.reduce((s, o) => s + o.expectedMonthlyImpactEur, 0))}/mo
            </span>
          </div>
          {filtered.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No opportunities match this status filter. Switch to &ldquo;All&rdquo; to view all initiatives.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((opp, idx) => {
                const isSelected = selected?.opportunityId === opp.opportunityId;
                const statusMeta = STATUS_LABELS[opp.status];
                return (
                  <button
                    key={opp.opportunityId}
                    type="button"
                    onClick={() => onSelectOpportunity(opp.opportunityId)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-500">
                        <span className="font-mono font-medium text-slate-700">#{idx + 1}</span>
                        <span className="font-mono">{opp.opportunityId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.propertyName}</span>
                      </div>
                      <span className={`font-medium ${statusMeta.className}`}>{statusMeta.text}</span>
                    </div>
                    <div className="mt-1.5 text-sm font-medium text-slate-900">{opp.title}</div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Conf {opp.confidencePct}% · Effort {opp.implementationEffort} · Risk {opp.riskLevel} · {opp.timeToRealizeDays}d
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-emerald-700 shrink-0">
                        +{formatEur(opp.expectedMonthlyImpactEur)}/mo
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Full Executive Decision Dossier */}
        {selected && (
          <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono text-slate-700">{selected.opportunityId}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selected.propertyName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selected.responsibleDepartment}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`font-medium ${STATUS_LABELS[selected.status].className}`}>
                    {STATUS_LABELS[selected.status].text}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{selected.title}</h3>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs text-slate-500">Expected Monthly Impact</div>
                <div className="text-2xl font-mono tabular-nums font-semibold text-emerald-700">
                  +{formatEur(selected.expectedMonthlyImpactEur)}
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-500">
                  Annualized +{formatEur(selected.expectedAnnualizedImpactEur)}
                </div>
              </div>
            </div>

            {/* Scoring Matrix Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-b border-slate-100 text-xs">
              <div>
                <div className="text-slate-500">Confidence</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {selected.confidencePct}% ({selected.confidenceTier})
                </div>
              </div>
              <div>
                <div className="text-slate-500">Implementation Effort</div>
                <div className="font-semibold text-slate-900 mt-0.5">{selected.implementationEffort}</div>
              </div>
              <div>
                <div className="text-slate-500">Operational Risk</div>
                <div className="font-semibold text-slate-900 mt-0.5">{selected.riskLevel}</div>
              </div>
              <div>
                <div className="text-slate-500">Time to Realize</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {selected.timeToRealizeDays} days
                </div>
              </div>
            </div>

            {/* Problem & Proposed Action */}
            <div className="space-y-4 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Problem Identified</div>
                <p className="text-slate-700 leading-relaxed">{selected.problemIdentified}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Proposed Management Action</div>
                <p className="text-slate-800 leading-relaxed">{selected.proposedAction}</p>
              </div>
            </div>

            {/* Supporting Evidence */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-500">Supporting Evidence &amp; Ledger Citations</div>
              <div className="divide-y divide-slate-100">
                {selected.supportingEvidence.map((ev) => (
                  <div key={ev.citationId} className="py-2 flex items-start justify-between gap-4 text-xs">
                    <div>
                      <div className="font-medium text-slate-900">{ev.label}</div>
                      <div className="font-mono text-slate-500">{ev.sourceRef}</div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-slate-900 font-medium">{ev.exactValue}</div>
                      {ev.comparison && <div className="text-slate-500">{ev.comparison}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assumptions & Risks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-100 text-xs">
              <div>
                <div className="font-semibold text-slate-500 mb-1.5">Calculation Assumptions</div>
                <ul className="space-y-1.5 text-slate-700">
                  {selected.calculationAssumptions.map((a, i) => (
                    <li key={i}>• {a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-slate-500 mb-1.5">Risks &amp; Limitations</div>
                <ul className="space-y-1.5 text-slate-700">
                  {selected.risksAndLimitations.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Risk & Challenge Analyst Note */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900">Risk &amp; Challenge Review: </span>
                {selected.riskChallengeNote}
              </div>
            </div>

            {/* Human Approval Gate Controls */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900">
                  Executive Decision Gate (Owner: {selected.ownerRole})
                </span>
                <span className="text-slate-500">
                  Active role: <span className="font-medium text-slate-800">{userRole}</span>
                </span>
              </div>

              {selected.approvedBy && (
                <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                  Authorized by {selected.approvedBy} · {selected.decisionNotes}
                </div>
              )}

              {decisionError && (
                <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2">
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
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 disabled:bg-slate-50 focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleAction('APPROVE')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Action</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleAction('REQUEST_INVESTIGATION')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Request Further Investigation</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleAction('REJECT')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
