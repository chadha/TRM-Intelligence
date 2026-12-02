import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, BookOpen, ShieldAlert, Search } from 'lucide-react';
import type { InvestigationResult, ProfitOpportunity } from '../../shared/types.ts';
import { formatEur, formatPeriodLabel } from '../api.ts';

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (questionInput.trim().length >= 5) {
      setSelectedStep(1);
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

  return (
    <div className="space-y-6">
      {/* Executive Question Input Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AI Investigation Center</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Ask an executive profitability question. Eight specialized agents execute deterministic ledger queries, RAG policy checks, and adversarial risk review.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono shrink-0">
            Authoritative Engine · Read-Only Agent Tools · Human Approval Gated
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={questionInput}
              onChange={(e) => onChangeQuestion(e.target.value)}
              placeholder="e.g., Why did our profitability decline this month despite increasing occupancy, and what should I do?"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>
          <button
            type="submit"
            disabled={running || questionInput.trim().length < 5}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {running ? 'Running 8-Agent Workflow...' : 'Run Investigation'}
          </button>
        </form>

        {/* Suggested Flagship Scenarios */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="text-slate-500 font-medium">Executive prompts:</span>
          {FLAGSHIP_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                onChangeQuestion(prompt);
                setSelectedStep(1);
                onRunInvestigation(prompt);
              }}
              className="text-[#1D4ED8] hover:underline text-left cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Loading State */}
      {running && (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-2">
          <div className="text-sm font-medium text-slate-900">
            Orchestrating 8-Agent Hospitality Financial Investigation...
          </div>
          <div className="text-xs text-slate-500">
            TRM Supervisor → Revenue Analyst → Profitability Analyst → Root Cause Investigator → Opportunity Analyst → Risk &amp; Challenge → Decision Analyst → Impact Evaluator
          </div>
        </div>
      )}

      {/* Active Investigation Output */}
      {!running && activeInvestigation && (
        <div className="space-y-6">
          {/* LLM Notice if running in deterministic fallback mode */}
          {activeInvestigation.llmNotice && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-xs text-amber-900 flex items-center justify-between gap-4">
              <span>{activeInvestigation.llmNotice}</span>
              <span className="font-mono shrink-0">Mode: Deterministic Engine</span>
            </div>
          )}

          {/* Executive Brief Answer Card */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                <span className="font-mono text-slate-700">{activeInvestigation.investigationId}</span>
                <span aria-hidden="true">·</span>
                <span>Period {formatPeriodLabel(activeInvestigation.targetPeriod)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Model:{' '}
                  {activeInvestigation.llmSynthesisMode === 'NEBIUS_TOKEN_FACTORY'
                    ? `Nebius Token Factory (${activeInvestigation.modelTelemetry?.modelId ?? 'Open Model'})`
                    : activeInvestigation.llmSynthesisMode === 'GEMINI_BASELINE'
                      ? `Cloud Baseline (${activeInvestigation.modelTelemetry?.modelId ?? 'gemini-4-hydrogen'})`
                      : 'Deterministic Financial Engine'}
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
              <div className="text-xs text-slate-500 font-mono tabular-nums">
                Requested by {activeInvestigation.actor} ({activeInvestigation.actorRole})
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-slate-900 leading-snug">
                {activeInvestigation.executiveAnswer.headline}
              </h3>
            </div>

            {/* 4 Executive Summary Pillars: What Happened / Why / Responsible / Worth */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1">
              <div className="lg:col-span-4 space-y-1.5">
                <div className="text-xs font-semibold text-slate-500">What happened</div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeInvestigation.executiveAnswer.whatHappened}
                </p>
              </div>
              <div className="lg:col-span-5 space-y-1.5">
                <div className="text-xs font-semibold text-slate-500">Why it happened (verified root causes)</div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeInvestigation.executiveAnswer.whyItHappened}
                </p>
              </div>
              <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-5 space-y-3">
                <div>
                  <div className="text-xs text-slate-500">Primary Responsible Property</div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">
                    {activeInvestigation.executiveAnswer.primaryResponsibleProperty}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Monthly GOP Contraction</div>
                  <div className="text-lg font-mono tabular-nums font-semibold text-red-700 mt-0.5">
                    -{formatEur(activeInvestigation.executiveAnswer.totalGopShortfallEur)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Quantified Recovery Potential</div>
                  <div className="text-lg font-mono tabular-nums font-semibold text-emerald-700 mt-0.5">
                    +{formatEur(activeInvestigation.executiveAnswer.recoverableMonthlyGopEur)}/mo
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 8-Agent Orchestration Execution Trace */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Multi-Agent Execution Trace (8 Specialized Agents)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Inspect each agent’s typed handoff, read-only tool calls, findings, and traceable evidence citations
                </p>
              </div>
              <div className="text-xs text-slate-500 font-mono">
                8 / 8 steps completed
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Rail: Ordered 8 Agent Steps */}
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 divide-y divide-slate-100">
                {activeInvestigation.agentTraces.map((step) => {
                  const isActive = currentTrace?.stepNumber === step.stepNumber;
                  return (
                    <button
                      key={step.stepNumber}
                      type="button"
                      onClick={() => setSelectedStep(step.stepNumber)}
                      className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        isActive ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono text-slate-500">0{step.stepNumber}</span>
                          <span className={`font-semibold ${isActive ? 'text-[#1D4ED8]' : 'text-slate-900'}`}>
                            {step.agent}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">{step.phase}</div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{step.durationMs}ms</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Panel: Selected Agent Step Inspection */}
              {currentTrace && (
                <div className="lg:col-span-8 p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="text-xs text-slate-500">
                        Step 0{currentTrace.stepNumber} · {currentTrace.phase}
                      </div>
                      <h4 className="text-base font-semibold text-slate-900 mt-0.5">{currentTrace.agent}</h4>
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      Handoff → <span className="text-slate-900 font-medium">{currentTrace.handoffTo}</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1">Agent Analysis</div>
                    <p className="text-sm text-slate-800 leading-relaxed">{currentTrace.summary}</p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-2">Structured Findings</div>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {currentTrace.structuredFindings.map((finding, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-slate-400 font-mono text-xs mt-0.5">•</span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-1.5">Controlled Tools Invoked</div>
                      <div className="space-y-1">
                        {currentTrace.toolsInvoked.map((tool) => (
                          <div key={tool} className="text-xs font-mono text-slate-700">
                            {tool}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-1.5">Traceable Evidence Citations</div>
                      <div className="space-y-2">
                        {currentTrace.citations.map((cit) => (
                          <div key={cit.citationId} className="text-xs">
                            <div className="font-medium text-slate-900">
                              {cit.label}{' '}
                              <span className="font-mono text-slate-500">({cit.sourceRef})</span>
                            </div>
                            <div className="font-mono tabular-nums text-slate-700">
                              {cit.exactValue}
                              {cit.comparison ? ` · ${cit.comparison}` : ''}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Traceable Financial Calculations Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">Traceable Financial Calculations</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Every metric below is computed deterministically by the Financial Intelligence Engine — never generated by an LLM
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="text-left py-2.5 px-5">Metric</th>
                    <th className="text-left py-2.5 px-3">Property</th>
                    <th className="text-left py-2.5 px-3">Exact Formula</th>
                    <th className="text-right py-2.5 px-3">Prior (Sep 26)</th>
                    <th className="text-right py-2.5 px-3">Current (Oct 26)</th>
                    <th className="text-right py-2.5 px-3">Movement</th>
                    <th className="text-right py-2.5 px-5">Source Ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeInvestigation.keyCalculations.map((calc) => (
                    <tr key={`${calc.metric}-${calc.property}`}>
                      <td className="py-2.5 px-5 font-medium text-slate-900">{calc.metric}</td>
                      <td className="py-2.5 px-3 text-slate-600">{calc.property}</td>
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-500">{calc.formula}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">{calc.priorValue}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {calc.currentValue}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">{calc.delta}</td>
                      <td className="py-2.5 px-5 text-right font-mono text-xs text-slate-500">{calc.sourceRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recommended Interventions + Adversarial Challenges & Policy RAG */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-base font-semibold text-slate-900">Recommended Interventions for GM Approval</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select an action to inspect full calculation assumptions and approve or reject in the Opportunity Center
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {recommendedOpps.map((opp) => (
                  <div key={opp.opportunityId} className="px-5 py-4 flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span className="font-mono text-slate-700">{opp.opportunityId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.propertyName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.responsibleDepartment}</span>
                      </div>
                      <div className="text-sm font-medium text-slate-900">{opp.title}</div>
                      <p className="text-xs text-slate-600">{opp.proposedAction}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1.5">
                      <div className="text-sm font-mono tabular-nums font-semibold text-emerald-700">
                        +{formatEur(opp.expectedMonthlyImpactEur)}/mo
                      </div>
                      <button
                        onClick={() => onReviewOpportunity(opp.opportunityId)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        <span>Review &amp; Decide</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-5 space-y-6">
              {/* Adversarial Challenges */}
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <ShieldAlert className="w-4 h-4 text-amber-700" />
                  <span>Adversarial Review (Risk &amp; Challenge Analyst)</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeInvestigation.adversarialChallenges.slice(0, 3).map((ch) => (
                    <div key={ch.targetOpportunityId} className="py-2.5 first:pt-0 last:pb-0 space-y-1 text-xs">
                      <div className="font-mono font-medium text-slate-800">{ch.targetOpportunityId}</div>
                      <div className="text-slate-700">
                        <span className="font-medium text-amber-800">Challenge:</span> {ch.challenge}
                      </div>
                      <div className="text-slate-600">
                        <span className="font-medium text-slate-800">Stress Check:</span> {ch.mitigation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RAG Knowledge Citations */}
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <BookOpen className="w-4 h-4 text-slate-600" />
                  <span>Retrieved Knowledge &amp; Policy Grounding</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeInvestigation.ragReferences.map((doc) => (
                    <div key={doc.docId} className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900">{doc.title}</span>
                        <span className="font-mono text-slate-500 shrink-0">{doc.docId}</span>
                      </div>
                      <div className="text-slate-500">
                        {doc.factType.replace('_', ' ')} · {doc.sourceRef}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Investigation History */}
      {history.length > 1 && (
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Recent Investigations</h3>
          <div className="divide-y divide-slate-100">
            {history.slice(0, 5).map((inv) => (
              <button
                key={inv.investigationId}
                type="button"
                onClick={() => {
                  setSelectedStep(1);
                  onSelectHistory(inv);
                }}
                className="w-full py-2.5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 px-2 rounded cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{inv.question}</div>
                  <div className="text-xs text-slate-500">
                    {inv.investigationId} · {formatPeriodLabel(inv.targetPeriod)} · {inv.actor}
                  </div>
                </div>
                <span className="text-xs font-mono text-[#1D4ED8] shrink-0">Open</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
