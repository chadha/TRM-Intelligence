import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Clock, FileCheck } from 'lucide-react';
import type { AuditLogEntry, OpportunityStatus, ProfitOpportunity, UserRole } from '../../shared/types.ts';
import { formatEur, formatSignedPct } from '../api.ts';
import { AnimatedNumber, BrassHairline, SILK_EASE, TactileButton } from './MotionPrimitives.tsx';

interface DecisionImpactViewProps {
  opportunities: ProfitOpportunity[];
  auditLogs: AuditLogEntry[];
  userRole: UserRole;
  onUpdateStatus: (opportunityId: string, newStatus: OpportunityStatus, notes: string) => Promise<void>;
  onRecordOutcome: (params: {
    opportunityId: string;
    observedMonthlyEur: number;
    periodClosed: string;
    evidenceNote: string;
  }) => Promise<void>;
  actionError: string | null;
}

export const DecisionImpactView: React.FC<DecisionImpactViewProps> = ({
  opportunities,
  auditLogs,
  userRole,
  onUpdateStatus,
  onRecordOutcome,
  actionError,
}) => {
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [observedAmount, setObservedAmount] = useState<string>('');
  const [periodClosed, setPeriodClosed] = useState<string>('2026-11');
  const [evidenceNote, setEvidenceNote] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const measuredOpps = opportunities.filter((o) => o.impactMeasurement.hasObservedPostImplementationData);
  const approvedPendingOpps = opportunities.filter(
    (o) =>
      (o.status === 'APPROVED' || o.status === 'IN_PROGRESS' || o.status === 'IMPLEMENTED') &&
      !o.impactMeasurement.hasObservedPostImplementationData
  );

  const verifiedRealizedTotal = measuredOpps.reduce(
    (s, o) => s + (o.impactMeasurement.observedCumulativeEur ?? 0),
    0
  );
  const forecastMeasuredTotal = measuredOpps.reduce(
    (s, o) => s + o.impactMeasurement.forecastCumulativeEur,
    0
  );
  const approvedForecastMonthly = approvedPendingOpps.reduce(
    (s, o) => s + o.expectedMonthlyImpactEur,
    0
  );

  const handleOpenRecorder = (opp: ProfitOpportunity) => {
    setRecordingId(opp.opportunityId);
    setObservedAmount(String(Math.round(opp.expectedMonthlyImpactEur * 0.94)));
    setPeriodClosed('2026-11');
    setEvidenceNote(
      `Synthetic Nov 2026 monthly GL reconciliation for ${opp.propertyName} (${opp.departmentName}).`
    );
  };

  const handleSaveOutcome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordingId) return;
    setSubmitting(true);
    try {
      await onRecordOutcome({
        opportunityId: recordingId,
        observedMonthlyEur: Number(observedAmount),
        periodClosed,
        evidenceNote,
      });
      setRecordingId(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Honest Impact Governance Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="hotel-surface p-5">
          <div className="text-xs font-medium text-[var(--text-muted)]">Verified Realized GOP Impact</div>
          <div className="mt-2 text-2xl font-semibold text-[var(--signal-gain)]">
            <AnimatedNumber value={verifiedRealizedTotal} formatter={(n) => formatEur(n)} />
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)]">
            Across {measuredOpps.length} initiatives with closed post-implementation ledger evidence (vs{' '}
            <span className="font-mono tabular-nums text-[var(--text-secondary)]">
              {formatEur(forecastMeasuredTotal)}
            </span>{' '}
            forecast)
          </div>
        </div>

        <div className="hotel-surface p-5">
          <div className="text-xs font-medium text-[var(--text-muted)]">Approved &amp; In-Execution Pipeline</div>
          <div className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            <AnimatedNumber value={approvedForecastMonthly} formatter={(n) => `${formatEur(n)}/mo`} />
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)]">
            {approvedPendingOpps.length} approved actions · €0 verified realized until post-implementation close
          </div>
        </div>

        <div className="hotel-surface p-5">
          <div className="text-xs font-medium text-[var(--text-muted)]">Evidence Integrity Rule</div>
          <div className="mt-2 font-display text-xl font-semibold text-[var(--text-primary)]">
            No Unverified Revenue Claims
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            TRM Intelligence never counts projected savings as realized profit until post-implementation monthly ledger
            data is verified.
          </div>
        </div>
      </div>

      {actionError && (
        <div
          className="p-3.5 rounded-lg text-xs border"
          style={{
            backgroundColor: 'var(--signal-loss-soft)',
            borderColor: 'var(--signal-loss-border)',
            color: 'var(--signal-loss)',
          }}
        >
          {actionError}
        </div>
      )}

      {/* Forecast vs Observed Impact Ledger Table */}
      <div className="hotel-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Decision Execution &amp; Forecast vs. Observed Financial Outcomes
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Track implementation lifecycle and compare projected GOP uplift against ledger-verified results
            </p>
          </div>
          <span className="text-xs text-[var(--text-muted)]">Role: {userRole}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                <th className="text-left py-2.5 px-5">Initiative</th>
                <th className="text-left py-2.5 px-3">Governance Status</th>
                <th className="text-right py-2.5 px-3">Forecast (€ · Basis)</th>
                <th className="text-right py-2.5 px-3">Observed (€ · Basis)</th>
                <th className="text-right py-2.5 px-3">Variance</th>
                <th className="text-left py-2.5 px-3">Measurement Basis</th>
                <th className="text-right py-2.5 px-5">Lifecycle Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {opportunities.map((opp) => {
                const imp = opp.impactMeasurement;
                const monthsMatch = imp.measurementWindow?.match(/(\d+)\s+closed\s+months?/i);
                const unitBasisLabel = imp.hasObservedPostImplementationData
                  ? monthsMatch
                    ? `cumulative · ${monthsMatch[1]} months`
                    : imp.measurementWindow ?? 'cumulative'
                  : 'per month';
                return (
                  <tr key={opp.opportunityId} className="align-top hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="py-3.5 px-5 max-w-xs">
                      <div className="text-xs font-mono text-[var(--text-muted)]">
                        <span className="text-[var(--accent-text)] font-medium">{opp.opportunityId}</span> ·{' '}
                        {opp.propertyName}
                      </div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">{opp.title}</div>
                      {opp.approvedBy && (
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">Approved by {opp.approvedBy}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium whitespace-nowrap">
                      {opp.status === 'MEASURED' && (
                        <span className="inline-flex items-center gap-1 text-[var(--signal-gain)]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Measured
                        </span>
                      )}
                      {opp.status === 'APPROVED' && <span className="text-[var(--signal-gain)]">Approved</span>}
                      {opp.status === 'IN_PROGRESS' && <span className="text-[var(--signal-warn)]">In Progress</span>}
                      {opp.status === 'IMPLEMENTED' && <span className="text-[var(--accent-text)]">Implemented</span>}
                      {opp.status === 'PROPOSED' && (
                        <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                          <Clock className="w-3.5 h-3.5" />
                          Awaiting Approval
                        </span>
                      )}
                      {opp.status === 'REJECTED' && <span className="text-[var(--text-muted)]">Rejected</span>}
                      {opp.status === 'NEEDS_INVESTIGATION' && (
                        <span className="text-[var(--signal-warn)]">Further Investigation</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                      <div>{formatEur(imp.forecastCumulativeEur)}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{unitBasisLabel}</div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {imp.hasObservedPostImplementationData && imp.observedCumulativeEur !== null ? (
                        <div>
                          <div className="font-semibold text-[var(--signal-gain)]">
                            {formatEur(imp.observedCumulativeEur)}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">{unitBasisLabel}</div>
                        </div>
                      ) : (
                        <div>
                          <div className="text-[var(--text-muted)]">€0 (Pending)</div>
                          <div className="text-[11px] text-[var(--text-muted)]">post-close required</div>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {imp.variancePct !== null ? (
                        <span
                          className={
                            imp.variancePct >= -5 ? 'text-[var(--signal-gain)]' : 'text-[var(--signal-warn)]'
                          }
                        >
                          {formatSignedPct(imp.variancePct)}
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[var(--text-secondary)] max-w-xs">
                      <div>{imp.evidenceBasis}</div>
                      {imp.ledgerVerificationRef && (
                        <div className="font-mono text-[var(--text-muted)] mt-0.5">{imp.ledgerVerificationRef}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="flex flex-col items-end gap-1.5">
                        {opp.status === 'APPROVED' && (
                          <button
                            onClick={() =>
                              onUpdateStatus(opp.opportunityId, 'IN_PROGRESS', 'Implementation launched by property GM.')
                            }
                            className="text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                          >
                            Start Implementation
                          </button>
                        )}
                        {opp.status === 'IN_PROGRESS' && (
                          <button
                            onClick={() =>
                              onUpdateStatus(
                                opp.opportunityId,
                                'IMPLEMENTED',
                                'Operational changes live across PMS/POS.'
                              )
                            }
                            className="text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                          >
                            Mark Implemented
                          </button>
                        )}
                        {(opp.status === 'APPROVED' ||
                          opp.status === 'IN_PROGRESS' ||
                          opp.status === 'IMPLEMENTED') && (
                          <button
                            onClick={() => handleOpenRecorder(opp)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--signal-gain)] hover:underline cursor-pointer"
                          >
                            <FileCheck className="w-3.5 h-3.5" />
                            <span>Record Period Close</span>
                          </button>
                        )}
                        {opp.status === 'MEASURED' && (
                          <span className="text-xs font-mono text-[var(--text-muted)]">Closed</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Synthetic Post-Implementation Close Recorder Panel */}
      <AnimatePresence>
        {recordingId && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: SILK_EASE }}
            className="hotel-surface p-5 space-y-4"
            style={{ borderColor: 'var(--accent-gold)' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Record Post-Implementation Monthly Close · {recordingId}
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Synthetic demo close entry: posts verified observed monthly GOP recovery to compare against forecast
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRecordingId(null)}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleSaveOutcome} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Closed Period (YYYY-MM)
                </label>
                <input
                  type="text"
                  required
                  value={periodClosed}
                  onChange={(e) => setPeriodClosed(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono hotel-control"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Observed Monthly GOP Impact (€)
                </label>
                <input
                  type="number"
                  required
                  value={observedAmount}
                  onChange={(e) => setObservedAmount(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono hotel-control"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Reconciliation Reference Note
                </label>
                <input
                  type="text"
                  value={evidenceNote}
                  onChange={(e) => setEvidenceNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs hotel-control"
                />
              </div>
              <TactileButton type="submit" variant="primary" disabled={submitting} className="px-4 py-2 text-xs">
                {submitting ? 'Recording...' : 'Post Verified Outcome'}
              </TactileButton>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <BrassHairline />

      {/* Immutable Governance Audit Trail */}
      <div className="hotel-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
          <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Executive Decision &amp; Investigation Audit Trail
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Tenant-isolated governance ledger recording every investigation, authorization, rejection, and outcome
            verification
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)] font-medium">
                <th className="text-left py-2.5 px-5">Timestamp</th>
                <th className="text-left py-2.5 px-3">Actor &amp; Role</th>
                <th className="text-left py-2.5 px-3">Event</th>
                <th className="text-left py-2.5 px-3">Entity</th>
                <th className="text-left py-2.5 px-5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {auditLogs.map((log) => (
                <tr key={log.auditId} className="hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="py-2.5 px-5 font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('en-GB', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="py-2.5 px-3 text-[var(--text-primary)] whitespace-nowrap">
                    {log.actor} · <span className="text-[var(--text-muted)]">{log.role}</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-medium text-[var(--accent-text)] whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                    {log.entityId}
                  </td>
                  <td className="py-2.5 px-5 text-[var(--text-secondary)]">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
