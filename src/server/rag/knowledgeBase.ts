import type { DepartmentId, KnowledgeDocument } from '../../shared/types.ts';

/**
 * Unstructured & Policy Knowledge Layer (Agentic RAG).
 * Strictly separates:
 * - POLICY_RULE: Operating thresholds and governance mandates
 * - FORMULA_STANDARD: USALI 12th Ed. KPI definitions
 * - HISTORICAL_FACT: Prior completed investigations
 * - MANAGEMENT_DECISION: Approved historical interventions and outcomes
 */
export const KNOWLEDGE_DOCUMENTS: KnowledgeDocument[] = [
  {
    docId: 'KB-POL-001',
    category: 'POLICY',
    title: 'OTA Distribution Channel Cap & Booster Approval Policy',
    department: 'ROOMS',
    effectiveDate: '2026-01-15',
    factType: 'POLICY_RULE',
    sourceRef: 'Aurelia Commercial Policy §4.2',
    content:
      'Combined OTA channel share (Booking.com + Expedia) must not exceed 35% of monthly room nights at urban business properties during compression or trade-fair periods. Activating Preferred Partner or Visibility Booster tiers above 17.5% commission requires written pre-approval from the General Manager and Group Revenue Manager.',
  },
  {
    docId: 'KB-POL-002',
    category: 'POLICY',
    title: 'F&B Prime Cost & Kitchen Waste Operating Guardrails',
    department: 'FB_RESTAURANTS',
    effectiveDate: '2026-02-01',
    factType: 'POLICY_RULE',
    sourceRef: 'Aurelia Culinary & F&B SOP §2.7',
    content:
      'Target F&B Food & Beverage COGS is 27%–29.5% of net outlet revenue, and departmental prime cost (COGS + F&B Labour) must remain below 63%. Any supplier price index increase above +6% triggers mandatory 14-day menu price re-engineering. Kitchen waste exceeding 3.0% of food cost requires daily portion-audit logging.',
  },
  {
    docId: 'KB-POL-003',
    category: 'POLICY',
    title: 'Agency Temporary Staffing & Overtime Escalation Threshold',
    department: 'ALL',
    effectiveDate: '2026-03-10',
    factType: 'POLICY_RULE',
    sourceRef: 'Aurelia Workforce Governance §6.1',
    content:
      'External agency staffing typically carries a 1.40x–1.55x fully loaded hourly rate compared to permanent staff. Properties exceeding 150 agency hours per department per month must activate cross-property internal float pools or revise occupancy-based roster triggers 14 days ahead of compression dates.',
  },
  {
    docId: 'KB-POL-004',
    category: 'POLICY',
    title: 'MICE Banquet Minimum Margin & Utility Scheduling Standard',
    department: 'MEETINGS_EVENTS',
    effectiveDate: '2026-01-20',
    factType: 'POLICY_RULE',
    sourceRef: 'Aurelia MICE Operations Standard §3.4',
    content:
      'Meetings and Events departmental profit margin must target at least 38%. Event packages over 120 delegates require binding 72-hour headcount locks to prevent last-minute agency banquet staffing surcharges, and BMS HVAC schedules must align strictly to contracted room occupancy windows.',
  },
  {
    docId: 'KB-KPI-001',
    category: 'KPI_DEFINITION',
    title: 'USALI Profit Hierarchy: Revenue vs Gross Profit vs Departmental Profit vs GOP vs Operating Profit',
    department: 'ALL',
    effectiveDate: '2026-01-01',
    factType: 'FORMULA_STANDARD',
    sourceRef: 'USALI 12th Revised Edition / TRM KPI Spec',
    content:
      'Gross Profit = Net Revenue - Cost of Sales. Departmental Profit = Gross Profit - Departmental Labour - Distribution Commissions - Other Direct Expenses. Gross Operating Profit (GOP) = Total Departmental Profit - Undistributed Operating Expenses (A&G, S&M, POMEC, Utilities, IT). Operating Profit = GOP - 4.0% FF&E Reserve. GOPPAR = GOP / Total Available Room Nights.',
  },
  {
    docId: 'KB-KPI-002',
    category: 'KPI_DEFINITION',
    title: 'Net Revenue Per Available Room (NRevPAR) vs RevPAR',
    department: 'ROOMS',
    effectiveDate: '2026-01-01',
    factType: 'FORMULA_STANDARD',
    sourceRef: 'TRM KPI Spec §2.3',
    content:
      'RevPAR = Gross Room Revenue / Available Room Nights. NRevPAR = (Gross Room Revenue - Room Distribution Commissions & Channel Fees) / Available Room Nights. When RevPAR rises while NRevPAR stalls or falls, channel acquisition cost is eroding incremental yield.',
  },
  {
    docId: 'KB-HIST-001',
    category: 'HISTORICAL_INVESTIGATION',
    title: 'Q2 2026 Munich OTA Commission Creep Root-Cause Brief',
    department: 'ROOMS',
    effectiveDate: '2026-07-08',
    factType: 'HISTORICAL_FACT',
    sourceRef: 'INV-HIST-2026-07-MUC',
    content:
      'Historical investigation at Hotel Munich Maximilian revealed corporate accounts booking through Booking.com due to parity gaps on the direct portal. Implementing Corporate Direct Rate Fencing and closing OTA accelerators on high-demand midweek nights shifted 8.5 percentage points back to direct channels.',
  },
  {
    docId: 'KB-DEC-001',
    category: 'APPROVED_INTERVENTION',
    title: 'Approved Action: Munich Direct-Booking Corporate Rate Fencing (OPP-MUC-001)',
    department: 'ROOMS',
    effectiveDate: '2026-07-22',
    factType: 'MANAGEMENT_DECISION',
    sourceRef: 'DEC-2026-07-MUC-001',
    content:
      'Approved by Finance Director and Munich GM for go-live August 1, 2026. Forecast monthly GOP recovery: €18,000/month. Observed ledger outcomes across Aug–Oct 2026 verified sustained commission savings without occupancy loss.',
  },
  {
    docId: 'KB-OUT-001',
    category: 'OUTCOME_RECORD',
    title: 'Verified Outcome: Zurich Breakfast & Restaurant Menu Re-Engineering (OPP-ZRH-001)',
    department: 'FB_RESTAURANTS',
    effectiveDate: '2026-10-15',
    factType: 'HISTORICAL_FACT',
    sourceRef: 'OUT-2026-10-ZRH-001',
    content:
      'Implemented September 1, 2026 at Hotel Zurich Lakeview. Re-engineered top 14 breakfast and main dining dishes and enforced daily waste tracking. F&B COGS declined from 26.8% to 24.4% across Sep–Oct 2026, validating supplier-index pass-through assumptions.',
  },
];

export function retrieveKnowledge(
  query: string,
  departmentFilter?: DepartmentId | 'ALL',
  topK = 4
): KnowledgeDocument[] {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const scored = KNOWLEDGE_DOCUMENTS.map((doc) => {
    const haystack = `${doc.title} ${doc.content} ${doc.category} ${doc.department}`.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += 2;
      }
      if (doc.title.toLowerCase().includes(token)) {
        score += 3;
      }
    }
    if (departmentFilter && departmentFilter !== 'ALL' && doc.department === departmentFilter) {
      score += 4;
    }
    // Always prioritize core USALI & policy docs for profitability queries
    if (
      (query.toLowerCase().includes('profit') ||
        query.toLowerCase().includes('goppar') ||
        query.toLowerCase().includes('decline') ||
        query.toLowerCase().includes('berlin')) &&
      (doc.docId === 'KB-POL-001' || doc.docId === 'KB-POL-002' || doc.docId === 'KB-POL-003' || doc.docId === 'KB-KPI-001')
    ) {
      score += 3;
    }
    return { doc, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.doc);
}
