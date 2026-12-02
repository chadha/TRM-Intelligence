import type {
  AuditLogEntry,
  InvestigationResult,
  OpportunityStatus,
  ProfitOpportunity,
  UserRole,
} from '../../shared/types.ts';
import { FinancialIntelligenceEngine } from '../engine/financialEngine.ts';
import { TENANT_ID } from '../data/syntheticDataset.ts';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export class DecisionGovernanceStore {
  private opportunities: ProfitOpportunity[] = [];
  private auditLogs: AuditLogEntry[] = [];
  private investigations: InvestigationResult[] = [];
  private readonly engine: FinancialIntelligenceEngine;

  constructor(engine: FinancialIntelligenceEngine) {
    this.engine = engine;
    this.seedInitialOpportunities();
  }

  private seedInitialOpportunities(): void {
    const berKpi = this.engine.computeKPIs('2026-10', 'PROP-BER');
    const berPrev = this.engine.computeKPIs('2026-09', 'PROP-BER');
    const berChannels = this.engine.getChannelBreakdown('2026-10', 'PROP-BER');
    const bookingBer = berChannels.find((c) => c.channel === 'Booking.com OTA');
    const expediaBer = berChannels.find((c) => c.channel === 'Expedia OTA');
    const berDepts = this.engine.getDepartmentPerformance('2026-10', 'PROP-BER');
    const berFb = berDepts.find((d) => d.departmentId === 'FB_RESTAURANTS');
    const berRooms = berDepts.find((d) => d.departmentId === 'ROOMS');
    const vieDepts = this.engine.getDepartmentPerformance('2026-10', 'PROP-VIE');
    const vieMice = vieDepts.find((d) => d.departmentId === 'MEETINGS_EVENTS');
    const amsKpi = this.engine.computeKPIs('2026-10', 'PROP-AMS');

    const mucOutcome = this.engine.getObservedHistoricalOutcome('OPP-MUC-001');
    const zrhOutcome = this.engine.getObservedHistoricalOutcome('OPP-ZRH-001');

    const berOtaExcessMonthly = round2(
      Math.max(42000, (berKpi.distributionCostTotal - berPrev.distributionCostTotal) * 0.72)
    );
    const berFbRecoveryMonthly = round2(
      Math.max(45000, Math.abs(berFb?.momProfitDeltaEur ?? 68000) * 0.74)
    );
    const berHkRecoveryMonthly = round2(
      Math.max(24000, ((berRooms?.agencyTempHours ?? 440) * 36.5 + (berRooms?.overtimeHours ?? 290) * 28) * 0.85)
    );
    const vieMiceRecoveryMonthly = round2(
      Math.max(22000, Math.abs(vieMice?.momProfitDeltaEur ?? 28000) * 0.78 + 7500)
    );
    const amsChannelRecoveryMonthly = round2(
      Math.max(16500, (amsKpi.distributionCostTotal - amsKpi.roomRevenue * 0.08) * 0.7)
    );

    const now = new Date().toISOString();

    this.opportunities = [
      {
        opportunityId: 'OPP-BER-001',
        tenantId: TENANT_ID,
        propertyId: 'PROP-BER',
        propertyName: 'Hotel Berlin Mitte',
        departmentId: 'ROOMS',
        departmentName: 'Rooms & Accommodation',
        title: 'Deactivate Unapproved OTA Commission Boosters & Re-Fence Direct Corporate Rates',
        problemIdentified: `Hotel Berlin Mitte OTA share surged to 56.0% in Oct 2026 (Booking.com ${bookingBer?.effectiveCommissionPct ?? 22.4}%, Expedia ${expediaBer?.effectiveCommissionPct ?? 20.8}%), raising distribution costs to ${berKpi.distributionCostRatioPct}% of room revenue (+${berKpi.momDeltas?.distributionRatioPts ?? 6.3} pts MoM) despite trade-fair compression.`,
        supportingEvidence: [
          {
            citationId: 'EV-BER-OTA-1',
            sourceType: 'LEDGER_TABLE',
            sourceRef: 'GL-BER-2026-10-ROOMS',
            label: 'Berlin Oct 2026 Distribution Cost',
            formula: 'Distribution Ratio = Distribution Cost / Gross Room Revenue',
            exactValue: `€${berKpi.distributionCostTotal.toLocaleString('en-US')} (${berKpi.distributionCostRatioPct}%)`,
            comparison: `vs €${berPrev.distributionCostTotal.toLocaleString('en-US')} (${berPrev.distributionCostRatioPct}%) in Sep 2026`,
          },
          {
            citationId: 'EV-BER-OTA-2',
            sourceType: 'KNOWLEDGE_BASE',
            sourceRef: 'KB-POL-001',
            label: 'Commercial Policy §4.2 Breach',
            exactValue: '56.0% OTA Share vs 35.0% Policy Cap',
            comparison: 'Booster rate 22.4% exceeds 17.5% GM sign-off ceiling',
          },
        ],
        proposedAction:
          'Immediately disable Booking.com Preferred Partner Accelerator and Expedia Visibility Booster on compression dates (>78% forecast occupancy), restore corporate direct parity codes, and cap OTA allocation at 34% using Munich’s proven Q3 rate-fencing playbook.',
        expectedMonthlyImpactEur: berOtaExcessMonthly,
        expectedAnnualizedImpactEur: round2(berOtaExcessMonthly * 10), // 10 compression/normal months
        confidencePct: 89,
        confidenceTier: 'High',
        implementationEffort: 'Low',
        riskLevel: 'Medium',
        timeToRealizeDays: 14,
        priorityScore: 95,
        calculationAssumptions: [
          'Reduces blended OTA commission rate from 21.8% back to 16.0% policy norm.',
          'Shifts 18 percentage points of room nights from OTAs to Direct Web / Corporate Direct (2.2%–1.5% acquisition cost).',
          'Applies a conservative 28% haircut for potential 1.5–2.0 pt shoulder-night occupancy softening.',
        ],
        risksAndLimitations: [
          'Temporary OTA search-ranking dip during low-demand Sunday shoulder nights.',
          'Requires 48-hour CRS rate-parity sync check to avoid automated OTA penalties.',
        ],
        riskChallengeNote:
          'Risk & Challenge Analyst stress-tested a 3.5 pt occupancy drop scenario: even with 3.5% fewer rooms sold, net GOP remains +€34,200/month higher because variable housekeeping and 22.4% commission costs are avoided.',
        responsibleDepartment: 'Revenue Management & Rooms',
        ownerRole: 'Group Revenue Manager',
        status: 'PROPOSED',
        requiresHumanApproval: true,
        createdAt: now,
        updatedAt: now,
        impactMeasurement: {
          hasObservedPostImplementationData: false,
          measurementWindow: null,
          forecastCumulativeEur: berOtaExcessMonthly,
          observedCumulativeEur: null,
          variancePct: null,
          evidenceBasis: 'Awaiting GM approval and post-implementation monthly close ledger data (€0 verified realized).',
          ledgerVerificationRef: null,
        },
      },
      {
        opportunityId: 'OPP-BER-002',
        tenantId: TENANT_ID,
        propertyId: 'PROP-BER',
        propertyName: 'Hotel Berlin Mitte',
        departmentId: 'FB_RESTAURANTS',
        departmentName: 'Restaurants & Food Service',
        title: 'Berlin F&B Menu Re-Pricing, Kitchen Waste Controls & Agency Shift Conversion',
        problemIdentified: `Berlin F&B departmental margin collapsed to ${berFb?.departmentalMarginPct ?? 7.2}% in Oct 2026 (down ${Math.abs(berFb?.momMarginDeltaPts ?? 24.1).toFixed(1)} pts MoM) due to 38.6% COGS (+14.8% supplier index + 5.6% kitchen waste) and ${berFb?.agencyTempHours ?? 640} external agency hours.`,
        supportingEvidence: [
          {
            citationId: 'EV-BER-FB-1',
            sourceType: 'LEDGER_TABLE',
            sourceRef: 'GL-BER-2026-10-FB_REST',
            label: 'Berlin F&B Departmental Profit',
            formula: 'Dept Profit = Net Rev - COGS - Labour - Direct Exp',
            exactValue: `€${(berFb?.departmentalProfit ?? 0).toLocaleString('en-US')} (${berFb?.departmentalMarginPct ?? 0}% margin)`,
            comparison: `€${(berFb?.momProfitDeltaEur ?? 0).toLocaleString('en-US')} MoM vs Sep 2026`,
          },
          {
            citationId: 'EV-BER-FB-2',
            sourceType: 'FB_OUTLET',
            sourceRef: 'FB-BER-2026-10-MAIN',
            label: 'Main Restaurant & Breakfast POS Audit',
            exactValue: '38.6% COGS · 5.6% Kitchen Waste · 114.8 Supplier Index',
            comparison: 'Violates KB-POL-002 (29.5% COGS ceiling / 3.0% waste cap)',
          },
        ],
        proposedAction:
          'Execute 6.5% targeted price re-engineering on top 18 high-cost protein/dairy dishes, lock secondary regional supplier bids, deploy daily breakfast buffet replenishment batches to cut waste to <2.5%, and replace 75% of F&B agency temp shifts with flexible internal cross-trained schedules.',
        expectedMonthlyImpactEur: berFbRecoveryMonthly,
        expectedAnnualizedImpactEur: round2(berFbRecoveryMonthly * 12),
        confidencePct: 86,
        confidenceTier: 'High',
        implementationEffort: 'Medium',
        riskLevel: 'Low',
        timeToRealizeDays: 21,
        priorityScore: 93,
        calculationAssumptions: [
          'Restores F&B COGS from 38.6% toward 30.2% (still 1.7 pts above historical baseline for conservatism).',
          'Cuts F&B agency temp hours from 640 hrs to 160 hrs/month, saving €13.80/hr net differential.',
          'Assumes 2.5% cover elasticity impact from menu repricing.',
        ],
        risksAndLimitations: [
          'Guest satisfaction sensitivity if breakfast variety appears reduced during waste control rollout.',
          'Internal flex-pool onboarding requires 2 weeks of scheduling lead time.',
        ],
        riskChallengeNote:
          'Risk & Challenge Analyst verified Zurich’s Sep–Oct 2026 pilot (KB-OUT-001), confirming menu engineering cut COGS by 2.4 pts with zero cover decline, though Berlin’s larger 8.4 pt gap requires both supplier renegotiation and labour roster overhaul.',
        responsibleDepartment: 'Food & Beverage Operations',
        ownerRole: 'General Manager',
        status: 'PROPOSED',
        requiresHumanApproval: true,
        createdAt: now,
        updatedAt: now,
        impactMeasurement: {
          hasObservedPostImplementationData: false,
          measurementWindow: null,
          forecastCumulativeEur: berFbRecoveryMonthly,
          observedCumulativeEur: null,
          variancePct: null,
          evidenceBasis: 'Awaiting GM approval and post-implementation monthly close ledger data (€0 verified realized).',
          ledgerVerificationRef: null,
        },
      },
      {
        opportunityId: 'OPP-BER-003',
        tenantId: TENANT_ID,
        propertyId: 'PROP-BER',
        propertyName: 'Hotel Berlin Mitte',
        departmentId: 'ROOMS',
        departmentName: 'Rooms & Accommodation',
        title: 'Occupancy-Linked Housekeeping Roster & Linen Buffer Optimization',
        problemIdentified: `Rooms labour ratio at Hotel Berlin Mitte rose to ${berRooms?.labourRatioPct ?? 20.8}% (+4.3 pts MoM) with ${berRooms?.agencyTempHours ?? 440} agency temp hours and ${berRooms?.overtimeHours ?? 290} overtime hours during peak check-out days.`,
        supportingEvidence: [
          {
            citationId: 'EV-BER-HK-1',
            sourceType: 'LEDGER_TABLE',
            sourceRef: 'GL-BER-2026-10-ROOMS',
            label: 'Rooms Labour & Overtime Ledger',
            formula: 'Labour Ratio = Departmental Labour Cost / Net Revenue',
            exactValue: `€${(berRooms?.labourCost ?? 0).toLocaleString('en-US')} (${berRooms?.labourRatioPct ?? 0}%)`,
            comparison: `440 agency hrs + 290 overtime hrs (KB-POL-003 cap: 150 agency hrs)`,
          },
        ],
        proposedAction:
          'Introduce 14-day PMS pickup-triggered housekeeping shifts, incentivize opt-in green stayover skips (€8 F&B voucher vs €16.50 marginal room turn cost), and negotiate fixed-rate backup linen inventory.',
        expectedMonthlyImpactEur: berHkRecoveryMonthly,
        expectedAnnualizedImpactEur: round2(berHkRecoveryMonthly * 9),
        confidencePct: 82,
        confidenceTier: 'High',
        implementationEffort: 'Medium',
        riskLevel: 'Low',
        timeToRealizeDays: 30,
        priorityScore: 84,
        calculationAssumptions: [
          'Reduces housekeeping agency hours by 65% and overtime hours by 55% during >80% occupancy periods.',
          'Assumes 22% multi-night stayover opt-in rate for green room skip.',
        ],
        risksAndLimitations: [
          'Requires strict QA inspections to protect room cleanliness scores above 4.6/5.0.',
        ],
        riskChallengeNote:
          'Risk & Challenge Analyst flagged that over-cutting housekeeping during 85%+ occupancy causes late check-ins; mitigated by retaining a 150-hour approved flex buffer.',
        responsibleDepartment: 'Rooms & Housekeeping',
        ownerRole: 'General Manager',
        status: 'PROPOSED',
        requiresHumanApproval: true,
        createdAt: now,
        updatedAt: now,
        impactMeasurement: {
          hasObservedPostImplementationData: false,
          measurementWindow: null,
          forecastCumulativeEur: berHkRecoveryMonthly,
          observedCumulativeEur: null,
          variancePct: null,
          evidenceBasis: 'Awaiting GM approval and post-implementation monthly close ledger data (€0 verified realized).',
          ledgerVerificationRef: null,
        },
      },
      {
        opportunityId: 'OPP-VIE-001',
        tenantId: TENANT_ID,
        propertyId: 'PROP-VIE',
        propertyName: 'Hotel Vienna Ring',
        departmentId: 'MEETINGS_EVENTS',
        departmentName: 'Meetings & Events (MICE)',
        title: 'Vienna MICE 72-Hour Headcount Lock & Conference BMS HVAC Alignment',
        problemIdentified: `Hotel Vienna Ring Meetings & Events margin fell to ${vieMice?.departmentalMarginPct ?? 20.5}% (-20.0 pts vs budget) driven by ${vieMice?.agencyTempHours ?? 420} unscheduled banquet agency hours and +€12,400 excess conference HVAC utilities.`,
        supportingEvidence: [
          {
            citationId: 'EV-VIE-MICE-1',
            sourceType: 'LEDGER_TABLE',
            sourceRef: 'GL-VIE-2026-10-MICE',
            label: 'Vienna Meetings & Events Profit',
            exactValue: `€${(vieMice?.departmentalProfit ?? 0).toLocaleString('en-US')} (${vieMice?.departmentalMarginPct ?? 0}% margin)`,
            comparison: `€${(vieMice?.profitVsBudgetEur ?? 0).toLocaleString('en-US')} vs budget`,
          },
          {
            citationId: 'EV-VIE-MICE-2',
            sourceType: 'KNOWLEDGE_BASE',
            sourceRef: 'KB-POL-004',
            label: 'MICE Operations Standard §3.4',
            exactValue: '38.0% Margin Target & 72h Headcount Lock Required',
          },
        ],
        proposedAction:
          'Enforce contractual 72-hour delegate guarantees with 15% late-change surcharge, pre-book cross-property banquet staff from Munich/Berlin pools, and integrate conference room bookings with Building Management System HVAC schedules.',
        expectedMonthlyImpactEur: vieMiceRecoveryMonthly,
        expectedAnnualizedImpactEur: round2(vieMiceRecoveryMonthly * 10),
        confidencePct: 80,
        confidenceTier: 'Medium',
        implementationEffort: 'Medium',
        riskLevel: 'Low',
        timeToRealizeDays: 30,
        priorityScore: 81,
        calculationAssumptions: [
          'Cuts MICE agency banquet hours from 420 to 120 hrs/month (-€12.3k) and trims overtime by 50%.',
          'Recovers 65% of €12.4k off-hours conference HVAC spike via automated BMS scheduling.',
        ],
        risksAndLimitations: [
          'Existing signed Q4 MICE contracts cannot be amended retroactively; impact applies to new bookings and BMS immediately.',
        ],
        riskChallengeNote:
          'Risk & Challenge Analyst noted contractual lock-in lag for already-signed November conferences; 40% of savings (HVAC + internal rostering) can begin immediately while surcharge clauses ramp in 30–45 days.',
        responsibleDepartment: 'Events & Engineering',
        ownerRole: 'General Manager',
        status: 'PROPOSED',
        requiresHumanApproval: true,
        createdAt: now,
        updatedAt: now,
        impactMeasurement: {
          hasObservedPostImplementationData: false,
          measurementWindow: null,
          forecastCumulativeEur: vieMiceRecoveryMonthly,
          observedCumulativeEur: null,
          variancePct: null,
          evidenceBasis: 'Awaiting GM approval and post-implementation monthly close ledger data (€0 verified realized).',
          ledgerVerificationRef: null,
        },
      },
      {
        opportunityId: 'OPP-AMS-001',
        tenantId: TENANT_ID,
        propertyId: 'PROP-AMS',
        propertyName: 'Hotel Amsterdam Canal',
        departmentId: 'ROOMS',
        departmentName: 'Rooms & Accommodation',
        title: 'Retire Discounted Weekend OTA Flash Promos in Favor of Direct Value-Add Packages',
        problemIdentified: `Hotel Amsterdam Canal lifted occupancy to ${amsKpi.occupancyPct}% via discounted OTA promotions, but ADR fell to €${amsKpi.adr} while distribution cost ratio climbed to ${amsKpi.distributionCostRatioPct}%.`,
        supportingEvidence: [
          {
            citationId: 'EV-AMS-1',
            sourceType: 'LEDGER_TABLE',
            sourceRef: 'GL-AMS-2026-10-ROOMS',
            label: 'Amsterdam Oct 2026 NRevPAR & Distribution',
            exactValue: `NRevPAR €${amsKpi.nRevPar} · Dist Ratio ${amsKpi.distributionCostRatioPct}%`,
            comparison: `GOPPAR ${amsKpi.momDeltas?.gopParPct ?? 0}% MoM despite Occ +${amsKpi.momDeltas?.occupancyPts ?? 0} pts`,
          },
        ],
        proposedAction:
          'Replace 12% OTA weekend flash discounts with direct-web member bundles (complimentary late checkout + €15 lobby bar credit) to restore ADR above €206 and lower OTA share from 46% back to 33%.',
        expectedMonthlyImpactEur: amsChannelRecoveryMonthly,
        expectedAnnualizedImpactEur: round2(amsChannelRecoveryMonthly * 12),
        confidencePct: 79,
        confidenceTier: 'Medium',
        implementationEffort: 'Low',
        riskLevel: 'Medium',
        timeToRealizeDays: 14,
        priorityScore: 76,
        calculationAssumptions: [
          'Restores +€5.50 Net ADR across 2,800 weekend/transient room nights.',
          'Assumes €6.20 marginal cost per direct-package bar credit redemption.',
        ],
        risksAndLimitations: [
          'Leisure weekend demand in Amsterdam is price-elastic in November low season.',
        ],
        riskChallengeNote:
          'Risk & Challenge Analyst advised running A/B rate-fencing on Friday–Saturday nights first before withdrawing weekday OTA visibility.',
        responsibleDepartment: 'Revenue Management',
        ownerRole: 'Group Revenue Manager',
        status: 'PROPOSED',
        requiresHumanApproval: true,
        createdAt: now,
        updatedAt: now,
        impactMeasurement: {
          hasObservedPostImplementationData: false,
          measurementWindow: null,
          forecastCumulativeEur: amsChannelRecoveryMonthly,
          observedCumulativeEur: null,
          variancePct: null,
          evidenceBasis: 'Awaiting GM approval and post-implementation monthly close ledger data (€0 verified realized).',
          ledgerVerificationRef: null,
        },
      },
      // Two COMPLETED historical initiatives WITH real post-implementation ledger verification
      {
        opportunityId: 'OPP-MUC-001',
        tenantId: TENANT_ID,
        propertyId: 'PROP-MUC',
        propertyName: 'Hotel Munich Maximilian',
        departmentId: 'ROOMS',
        departmentName: 'Rooms & Accommodation',
        title: 'Corporate Direct Rate Fencing & Midweek OTA Accelerator Removal (Q3 Cohort)',
        problemIdentified:
          'Q2 2026 investigation identified corporate midweek bookings leaking to Booking.com due to portal parity gaps.',
        supportingEvidence: [
          {
            citationId: 'EV-MUC-HIST-1',
            sourceType: 'KNOWLEDGE_BASE',
            sourceRef: 'KB-DEC-001',
            label: 'Verified Q3 Ledger Measurement',
            exactValue: `Observed €${(mucOutcome.observedCumulativeEur ?? 0).toLocaleString('en-US')} over 3 months`,
            comparison: 'vs €34,500 cumulative 3-month forecast',
          },
        ],
        proposedAction:
          'Enforced corporate direct portal parity and disabled midweek OTA boosters starting August 1, 2026.',
        expectedMonthlyImpactEur: 11500,
        expectedAnnualizedImpactEur: 138000,
        confidencePct: 92,
        confidenceTier: 'High',
        implementationEffort: 'Low',
        riskLevel: 'Low',
        timeToRealizeDays: 14,
        priorityScore: 88,
        calculationAssumptions: ['Target 8.0 pt channel shift from OTA to Corporate Direct at 13.5% net commission spread.'],
        risksAndLimitations: ['Requires quarterly corporate rate-audit to prevent leakage recurrence.'],
        riskChallengeNote: 'Post-implementation ledger confirmed zero occupancy degradation across Aug–Oct 2026.',
        responsibleDepartment: 'Revenue Management',
        ownerRole: 'Group Revenue Manager',
        status: 'MEASURED',
        requiresHumanApproval: true,
        createdAt: '2026-07-18T09:15:00.000Z',
        updatedAt: '2026-10-31T17:00:00.000Z',
        approvedBy: 'Markus Bauer (GM Munich) & Finance Director',
        approvedAt: '2026-07-22T14:30:00.000Z',
        decisionNotes: 'Approved for August 1 go-live. Verified across 3 consecutive monthly closes.',
        impactMeasurement: {
          hasObservedPostImplementationData: mucOutcome.hasObservedData,
          measurementWindow: mucOutcome.window,
          forecastCumulativeEur: 34500,
          observedCumulativeEur: mucOutcome.observedCumulativeEur,
          variancePct:
            mucOutcome.observedCumulativeEur !== null
              ? round2(((mucOutcome.observedCumulativeEur - 34500) / 34500) * 100)
              : null,
          evidenceBasis: mucOutcome.evidenceBasis,
          ledgerVerificationRef: mucOutcome.ledgerRef,
        },
      },
      {
        opportunityId: 'OPP-ZRH-001',
        tenantId: TENANT_ID,
        propertyId: 'PROP-ZRH',
        propertyName: 'Hotel Zurich Lakeview',
        departmentId: 'FB_RESTAURANTS',
        departmentName: 'Restaurants & Food Service',
        title: 'Breakfast & Main Dining Menu Re-Engineering + Waste Control Pilot (Q3 Cohort)',
        problemIdentified:
          'Zurich F&B supplier inflation compressed food margins in Jul–Aug 2026 prior to menu re-engineering.',
        supportingEvidence: [
          {
            citationId: 'EV-ZRH-HIST-1',
            sourceType: 'KNOWLEDGE_BASE',
            sourceRef: 'KB-OUT-001',
            label: 'Verified Q3 POS & GL Outcome',
            exactValue: `Observed €${(zrhOutcome.observedCumulativeEur ?? 0).toLocaleString('en-US')} over 2 months`,
            comparison: 'vs €24,000 cumulative 2-month forecast',
          },
        ],
        proposedAction:
          'Re-engineered 14 signature dishes and rolled out batch-replenishment waste tracking effective September 1, 2026.',
        expectedMonthlyImpactEur: 12000,
        expectedAnnualizedImpactEur: 144000,
        confidencePct: 90,
        confidenceTier: 'High',
        implementationEffort: 'Medium',
        riskLevel: 'Low',
        timeToRealizeDays: 21,
        priorityScore: 85,
        calculationAssumptions: ['Target -2.2 pt COGS reduction and -0.7 pt kitchen waste reduction.'],
        risksAndLimitations: ['Ongoing supplier quarterly price indexing required.'],
        riskChallengeNote: 'Post-implementation covers grew +4.1% with improved guest breakfast scores.',
        responsibleDepartment: 'Food & Beverage Operations',
        ownerRole: 'General Manager',
        status: 'MEASURED',
        requiresHumanApproval: true,
        createdAt: '2026-08-19T10:00:00.000Z',
        updatedAt: '2026-10-31T17:00:00.000Z',
        approvedBy: 'Elena Meier (GM Zurich)',
        approvedAt: '2026-08-24T11:20:00.000Z',
        decisionNotes: 'Pilot approved and measured across Sep–Oct 2026.',
        impactMeasurement: {
          hasObservedPostImplementationData: zrhOutcome.hasObservedData,
          measurementWindow: zrhOutcome.window,
          forecastCumulativeEur: 24000,
          observedCumulativeEur: zrhOutcome.observedCumulativeEur,
          variancePct:
            zrhOutcome.observedCumulativeEur !== null
              ? round2(((zrhOutcome.observedCumulativeEur - 24000) / 24000) * 100)
              : null,
          evidenceBasis: zrhOutcome.evidenceBasis,
          ledgerVerificationRef: zrhOutcome.ledgerRef,
        },
      },
    ];

    this.auditLogs = [
      {
        auditId: 'AUD-2026-07-001',
        timestamp: '2026-07-22T14:30:00.000Z',
        tenantId: TENANT_ID,
        actor: 'Markus Bauer',
        role: 'General Manager',
        action: 'OPPORTUNITY_APPROVED',
        entityId: 'OPP-MUC-001',
        summary: 'Approved Munich Direct-Booking Corporate Rate Fencing (€11,500/mo · €34,500 3-month forecast).',
      },
      {
        auditId: 'AUD-2026-08-002',
        timestamp: '2026-08-24T11:20:00.000Z',
        tenantId: TENANT_ID,
        actor: 'Elena Meier',
        role: 'General Manager',
        action: 'OPPORTUNITY_APPROVED',
        entityId: 'OPP-ZRH-001',
        summary: 'Approved Zurich F&B Menu Re-Engineering & Waste Pilot (€12,000/mo forecast).',
      },
    ];
  }

  public getOpportunities(propertyId?: string | null): ProfitOpportunity[] {
    const list = propertyId
      ? this.opportunities.filter((o) => o.propertyId === propertyId)
      : this.opportunities;
    return [...list].sort((a, b) => b.priorityScore - a.priorityScore);
  }

  public getOpportunityById(id: string): ProfitOpportunity | undefined {
    return this.opportunities.find((o) => o.opportunityId === id);
  }

  public updateDecision(params: {
    opportunityId: string;
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_INVESTIGATION' | 'UPDATE_STATUS';
    newStatus?: OpportunityStatus;
    notes: string;
    actor: string;
    role: UserRole;
  }): ProfitOpportunity {
    const opp = this.opportunities.find((o) => o.opportunityId === params.opportunityId);
    if (!opp) {
      throw new Error(`Opportunity ${params.opportunityId} not found.`);
    }

    // RBAC check: Property Viewer cannot approve or reject financial decisions
    if (params.role === 'Property Viewer') {
      throw new Error('Role "Property Viewer" is read-only and cannot authorize financial decisions.');
    }

    const now = new Date().toISOString();
    let auditAction: AuditLogEntry['action'] = 'IMPLEMENTATION_STATUS_UPDATED';

    if (params.decision === 'APPROVE') {
      opp.status = 'APPROVED';
      opp.approvedBy = `${params.actor} (${params.role})`;
      opp.approvedAt = now;
      opp.decisionNotes = params.notes || 'Approved for immediate execution by management.';
      opp.impactMeasurement.evidenceBasis =
        'Approved by management. Implementation pending — €0 verified realized until post-implementation ledger close data is recorded.';
      auditAction = 'OPPORTUNITY_APPROVED';
    } else if (params.decision === 'REJECT') {
      opp.status = 'REJECTED';
      opp.decisionNotes = params.notes || 'Rejected during executive review.';
      opp.impactMeasurement.evidenceBasis = 'Rejected by management. No financial impact claimed.';
      auditAction = 'OPPORTUNITY_REJECTED';
    } else if (params.decision === 'REQUEST_INVESTIGATION') {
      opp.status = 'NEEDS_INVESTIGATION';
      opp.decisionNotes = params.notes || 'Returned to Revenue & Finance analysts for deeper sensitivity check.';
      auditAction = 'FURTHER_INVESTIGATION_REQUESTED';
    } else if (params.decision === 'UPDATE_STATUS' && params.newStatus) {
      // Enforce human approval gate: cannot jump directly from PROPOSED to IMPLEMENTED or MEASURED
      if (
        (params.newStatus === 'IN_PROGRESS' || params.newStatus === 'IMPLEMENTED' || params.newStatus === 'MEASURED') &&
        !opp.approvedBy
      ) {
        throw new Error('Human approval gate violation: Opportunity must be approved before implementation.');
      }
      if (params.newStatus === 'MEASURED' && !opp.impactMeasurement.hasObservedPostImplementationData) {
        throw new Error(
          'Evidence integrity gate: Cannot mark as MEASURED without observed post-implementation ledger data.'
        );
      }
      opp.status = params.newStatus;
      if (params.notes) opp.decisionNotes = params.notes;
      auditAction = 'IMPLEMENTATION_STATUS_UPDATED';
    }

    opp.updatedAt = now;

    this.addAudit({
      actor: params.actor,
      role: params.role,
      action: auditAction,
      entityId: opp.opportunityId,
      summary: `${params.decision} on ${opp.opportunityId} (${opp.propertyName}): ${opp.status}. ${params.notes || ''}`.trim(),
    });

    return opp;
  }

  /**
   * Explicitly labelled synthetic post-implementation monthly close recorder
   * so an executive demo can verify Forecast vs Observed measurement honestly after approval.
   */
  public recordObservedPostClose(params: {
    opportunityId: string;
    observedMonthlyEur: number;
    periodClosed: string;
    evidenceNote: string;
    actor: string;
    role: UserRole;
  }): ProfitOpportunity {
    const opp = this.opportunities.find((o) => o.opportunityId === params.opportunityId);
    if (!opp) throw new Error(`Opportunity ${params.opportunityId} not found.`);
    if (params.role === 'Property Viewer') {
      throw new Error('Role "Property Viewer" cannot post observed period-close measurements.');
    }
    if (!opp.approvedBy) {
      throw new Error('Cannot record post-implementation outcome for an unapproved opportunity.');
    }

    const observed = round2(params.observedMonthlyEur);
    const forecast = opp.expectedMonthlyImpactEur;
    const variancePct = forecast > 0 ? round2(((observed - forecast) / forecast) * 100) : 0;

    opp.status = 'MEASURED';
    opp.updatedAt = new Date().toISOString();
    opp.impactMeasurement = {
      hasObservedPostImplementationData: true,
      measurementWindow: `${params.periodClosed} (1 closed period · Synthetic Demo Close)`,
      forecastCumulativeEur: forecast,
      observedCumulativeEur: observed,
      variancePct,
      evidenceBasis: params.evidenceNote || `Recorded from ${params.periodClosed} synthetic monthly GL reconciliation.`,
      ledgerVerificationRef: `GL-${opp.propertyId.replace('PROP-', '')}-${params.periodClosed}-RECON`,
    };

    this.addAudit({
      actor: params.actor,
      role: params.role,
      action: 'POST_PERIOD_CLOSE_RECORDED',
      entityId: opp.opportunityId,
      summary: `Recorded observed ${params.periodClosed} close for ${opp.opportunityId}: €${observed.toLocaleString('en-US')} vs €${forecast.toLocaleString('en-US')} forecast (${variancePct >= 0 ? '+' : ''}${variancePct}%).`,
    });

    return opp;
  }

  public saveInvestigation(result: InvestigationResult): void {
    this.investigations.unshift(result);
    if (this.investigations.length > 25) {
      this.investigations.pop();
    }
    this.addAudit({
      actor: result.actor,
      role: result.actorRole,
      action: 'INVESTIGATION_EXECUTED',
      entityId: result.investigationId,
      summary: `Executed 8-agent investigation (${result.llmSynthesisMode}): "${result.question.slice(0, 90)}"`,
    });
  }

  public getInvestigations(): InvestigationResult[] {
    return this.investigations;
  }

  public addAudit(entry: Omit<AuditLogEntry, 'auditId' | 'timestamp' | 'tenantId'>): void {
    this.auditLogs.unshift({
      auditId: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      tenantId: TENANT_ID,
      ...entry,
    });
  }

  public getAuditLogs(): AuditLogEntry[] {
    return this.auditLogs;
  }
}
