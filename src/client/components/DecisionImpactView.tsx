import React, { useState } from 'react';
import { CheckCircle2, Clock, FileCheck } from 'lucide-react';
import type { AuditLogEntry, OpportunityStatus, ProfitOpportunity, UserRole } from '../../shared/types.ts';
import { formatEur, formatSignedPct } from '../api.ts';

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
    // Suggest conservative realistic close figure (e.g., 94% of monthly forecast)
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
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">Verified Realized GOP Impact</div>
          <div className="mt-2 text-2xl font-mono tabular-nums font-semibold text-emerald-700">
            {formatEur(verifiedRealizedTotal)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across {measuredOpps.length} initiatives with closed post-implementation ledger evidence (vs{' '}
            <span className="font-mono tabular-nums">{formatEur(forecastMeasuredTotal)}</span> forecast)
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">Approved &amp; In-Execution Pipeline</div>
          <div className="mt-2 text-2xl font-mono tabular-nums font-semibold text-slate-900">
            {formatEur(approvedForecastMonthly)}/mo
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {approvedPendingOpps.length} approved actions · €0 verified realized until post-implementation close
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">Evidence Integrity Rule</div>
          <div className="mt-2 text-sm font-semibold text-slate-900">No Unverified Revenue Claims</div>
          <div className="mt-1 text-xs text-slate-600">
            TRM Intelligence never counts projected savings as realized profit until post-implementation monthly ledger data is verified.
          </div>
        </div>
      </div>

      {actionError && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
          {actionError}
        </div>
      )}

      {/* Forecast vs Observed Impact Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Decision Execution &amp; Forecast vs. Observed Financial Outcomes
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Track implementation lifecycle and compare projected GOP uplift against ledger-verified results
            </p>
          </div>
          <span className="text-xs text-slate-500">Role: {userRole}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="text-left py-2.5 px-5">Initiative</th>
                <th className="text-left py-2.5 px-3">Governance Status</th>
                <th className="text-right py-2.5 px-3">Forecast (€)</th>
                <th className="text-right py-2.5 px-3">Observed (€)</th>
                <th className="text-right py-2.5 px-3">Variance</th>
                <th className="text-left py-2.5 px-3">Measurement Basis</th>
                <th className="text-right py-2.5 px-5">Lifecycle Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {opportunities.map((opp) => {
                const imp = opp.impactMeasurement;
                return (
                  <tr key={opp.opportunityId} className="align-top">
                    <td className="py-3.5 px-5 max-w-xs">
                      <div className="text-xs font-mono text-slate-500">
                        {opp.opportunityId} · {opp.propertyName}
                      </div>
                      <div className="font-medium text-slate-900 mt-0.5">{opp.title}</div>
                      {opp.approvedBy && (
                        <div className="text-xs text-slate-500 mt-0.5">Approved by {opp.approvedBy}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium whitespace-nowrap">
                      {opp.status === 'MEASURED' && (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Measured
                        </span>
                      )}
                      {opp.status === 'APPROVED' && <span className="text-emerald-700">Approved</span>}
                      {opp.status === 'IN_PROGRESS' && <span className="text-amber-700">In Progress</span>}
                      {opp.status === 'IMPLEMENTED' && <span className="text-blue-700">Implemented</span>}
                      {opp.status === 'PROPOSED' && (
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Clock className="w-3.5 h-3.5" />
                          Awaiting Approval
                        </span>
                      )}
                      {opp.status === 'REJECTED' && <span className="text-slate-400">Rejected</span>}
                      {opp.status === 'NEEDS_INVESTIGATION' && (
                        <span className="text-amber-700">Further Investigation</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatEur(imp.forecastCumulativeEur)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {imp.hasObservedPostImplementationData && imp.observedCumulativeEur !== null ? (
                        <span className="font-semibold text-emerald-700">
                          {formatEur(imp.observedCumulativeEur)}
                        </span>
                      ) : (
                        <span className="text-slate-400">€0 (Pending)</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {imp.variancePct !== null ? (
                        <span className={imp.variancePct >= -5 ? 'text-emerald-700' : 'text-amber-700'}>
                          {formatSignedPct(imp.variancePct)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 max-w-xs">
                      <div>{imp.evidenceBasis}</div>
                      {imp.ledgerVerificationRef && (
                        <div className="font-mono text-slate-500 mt-0.5">{imp.ledgerVerificationRef}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="flex flex-col items-end gap-1.5">
                        {opp.status === 'APPROVED' && (
                          <button
                            onClick={() =>
                              onUpdateStatus(opp.opportunityId, 'IN_PROGRESS', 'Implementation launched by property GM.')
                            }
                            className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                          >
                            Start Implementation
                          </button>
                        )}
                        {opp.status === 'IN_PROGRESS' && (
                          <button
                            onClick={() =>
                              onUpdateStatus(opp.opportunityId, 'IMPLEMENTED', 'Operational changes live across PMS/POS.')
                            }
                            className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                          >
                            Mark Implemented
                          </button>
                        )}
                        {(opp.status === 'APPROVED' ||
                          opp.status === 'IN_PROGRESS' ||
                          opp.status === 'IMPLEMENTED') && (
                          <button
                            onClick={() => handleOpenRecorder(opp)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
                          >
                            <FileCheck className="w-3.5 h-3.5" />
                            <span>Record Period Close</span>
                          </button>
                        )}
                        {opp.status === 'MEASURED' && (
                          <span className="text-xs font-mono text-slate-400">Closed</span>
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
      {recordingId && (
        <div className="bg-white border border-blue-200 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Record Post-Implementation Monthly Close · {recordingId}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Synthetic demo close entry: posts verified observed monthly GOP recovery to compare against forecast
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRecordingId(null)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <form onSubmit={handleSaveOutcome} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Closed Period (YYYY-MM)</label>
              <input
                type="text"
                required
                value={periodClosed}
                onChange={(e) => setPeriodClosed(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Observed Monthly GOP Impact (€)</label>
              <input
                type="number"
                required
                value={observedAmount}
                onChange={(e) => setObservedAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Reconciliation Reference Note</label>
              <input
                type="text"
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap cursor-pointer"
            >
              {submitting ? 'Recording...' : 'Post Verified Outcome'}
            </button>
          </form>
        </div>
      )}

      {/* Immutable Governance Audit Trail */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">Executive Decision &amp; Investigation Audit Trail</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Tenant-isolated governance ledger recording every investigation, authorization, rejection, and outcome verification
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 font-medium">
                <th className="text-left py-2.5 px-5">Timestamp</th>
                <th className="text-left py-2.5 px-3">Actor &amp; Role</th>
                <th className="text-left py-2.5 px-3">Event</th>
                <th className="text-left py-2.5 px-3">Entity</th>
                <th className="text-left py-2.5 px-5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.auditId}>
                  <td className="py-2.5 px-5 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('en-GB', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 whitespace-nowrap">
                    {log.actor} · <span className="text-slate-500">{log.role}</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">{log.action}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">{log.entityId}</td>
                  <td className="py-2.5 px-5 text-slate-700">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
