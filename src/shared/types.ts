// Canonical Hospitality Domain Model & Platform Contracts for TRM Intelligence

export type TenantId = 'tenant_aurelia_group';

export type UserRole =
  | 'General Manager'
  | 'Group Revenue Manager'
  | 'Finance Director'
  | 'Property Viewer';

export type DepartmentId =
  | 'ROOMS'
  | 'FB_RESTAURANTS'
  | 'BARS_ROOM_SERVICE'
  | 'MEETINGS_EVENTS'
  | 'SPA_WELLNESS'
  | 'OTHER_GUEST_SERVICES';

export type SourceSystemId =
  | 'PMS_SYNTHETIC'
  | 'POS_SYNTHETIC'
  | 'ERP_GL_SYNTHETIC'
  | 'WFM_LABOUR_SYNTHETIC'
  | 'CRS_CHANNEL_SYNTHETIC';

export type DataQualityStatus = 'VERIFIED' | 'RECONCILED' | 'ANOMALY_FLAGGED' | 'IMPUTED';

export interface HotelProperty {
  propertyId: string;
  tenantId: TenantId;
  code: string;
  name: string;
  city: string;
  country: string;
  segment: 'Luxury City' | 'Upper Upscale Urban' | 'Upscale Heritage' | 'Lifestyle Boutique';
  roomsAvailable: number;
  currency: 'EUR';
  generalManager: string;
  isSynthetic: true;
}

export interface DepartmentDefinition {
  departmentId: DepartmentId;
  name: string;
  shortName: string;
  usaliCategory: 'Operated Department';
  targetMarginPct: number;
}

export interface DailyRoomPerformance {
  recordId: string;
  propertyId: string;
  period: string; // YYYY-MM
  date: string; // YYYY-MM-DD
  roomsAvailable: number;
  roomsSold: number;
  roomRevenue: number;
  netRoomRevenue: number; // after OTA & GDS distribution commissions
  distributionCommission: number;
  sourceSystem: SourceSystemId;
  qualityStatus: DataQualityStatus;
}

export interface ReservationSummary {
  recordId: string;
  propertyId: string;
  period: string;
  channel: 'Direct Web' | 'Corporate Direct' | 'Booking.com OTA' | 'Expedia OTA' | 'GDS / TMC' | 'Wholesale / Group';
  guestSegment: 'Corporate' | 'Leisure Transient' | 'MICE / Group' | 'Long Stay';
  bookingsCount: number;
  roomNights: number;
  grossRoomRevenue: number;
  commissionRatePct: number;
  commissionCost: number;
  cancellationRatePct: number;
  sourceSystem: SourceSystemId;
}

export interface DepartmentalMonthlyLedger {
  ledgerId: string;
  tenantId: TenantId;
  propertyId: string;
  period: string; // YYYY-MM
  departmentId: DepartmentId;
  grossRevenue: number;
  allowancesAndDiscounts: number;
  netRevenue: number;
  costOfSales: number; // COGS (F&B food/beverage cost, spa consumables, event catering COGS)
  grossProfit: number; // netRevenue - costOfSales
  labourCost: number;
  regularHours: number;
  overtimeHours: number;
  agencyTempHours: number;
  agencyTempCost: number;
  distributionCost: number; // commissions, channel fees, transaction costs
  otherDirectExpenses: number; // laundry, amenities, kitchen waste, linen, AV rental
  departmentalProfit: number; // grossProfit - labourCost - distributionCost - otherDirectExpenses
  budgetRevenue: number;
  budgetDepartmentalProfit: number;
  sourceSystem: SourceSystemId;
  lineageHash: string;
  qualityStatus: DataQualityStatus;
}

export interface PropertyUndistributedMonthly {
  recordId: string;
  tenantId: TenantId;
  propertyId: string;
  period: string;
  adminAndGeneral: number;
  salesAndMarketing: number;
  propertyOperationsAndMaintenance: number;
  utilitiesAndEnergy: number;
  itAndSystems: number;
  totalUndistributedExpenses: number;
  budgetUndistributedExpenses: number;
  workingCapitalAdjustment: number; // used to separate GOP from Operating Cash Flow proxy
  sourceSystem: SourceSystemId;
  qualityStatus: DataQualityStatus;
}

export interface FBTransactionSummary {
  recordId: string;
  propertyId: string;
  period: string;
  outlet: 'Main Restaurant' | 'Breakfast Service' | 'Lobby Bar & Lounge' | 'In-Room Dining' | 'Banquet Catering';
  covers: number;
  averageCheck: number;
  revenue: number;
  foodBeverageCogsPct: number;
  wastePct: number;
  supplierPriceIndex: number; // 100 = baseline
  sourceSystem: SourceSystemId;
}

export interface EventMeetingRecord {
  recordId: string;
  propertyId: string;
  period: string;
  eventsHosted: number;
  totalAttendees: number;
  roomRentalRevenue: number;
  cateringRevenue: number;
  avServicesRevenue: number;
  eventDirectCost: number;
  agencyStaffHours: number;
  sourceSystem: SourceSystemId;
}

export interface DataQualityCheckResult {
  checkId: string;
  name: string;
  category: 'Schema' | 'Missing Values' | 'Duplicates' | 'Reconciliation' | 'Lineage';
  status: 'PASS' | 'WARN' | 'FAIL';
  recordsChecked: number;
  issuesFound: number;
  details: string;
}

export interface GroundTruthAnomaly {
  anomalyId: string;
  propertyId: string;
  propertyName: string;
  period: string;
  departmentId: DepartmentId | 'GROUP';
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  metricAffected: string;
  baselineValue: number;
  observedValue: number;
  variancePct: number;
  estimatedMonthlyGopImpactEur: number;
  rootCauseSummary: string;
  evidenceRefs: string[];
  isSyntheticGroundTruth: true;
}

export interface FinancialKPIBundle {
  scope: 'GROUP' | 'PROPERTY';
  propertyId: string | null;
  propertyName: string;
  period: string;
  daysInPeriod: number;
  roomsAvailableTotal: number;
  roomsSoldTotal: number;
  // Core Hospitality KPIs
  occupancyPct: number;
  adr: number;
  revPar: number;
  tRevPar: number;
  nRevPar: number;
  gopPar: number;
  // Distinct P&L Tiers (never conflated)
  roomRevenue: number;
  totalRevenue: number;
  costOfSales: number;
  grossProfit: number;
  totalDepartmentalExpenses: number;
  totalDepartmentalProfit: number;
  undistributedOperatingExpenses: number;
  gop: number; // Gross Operating Profit = Departmental Profit - Undistributed Operating Expenses
  operatingProfit: number; // GOP after synthetic FF&E reserve (4% of revenue)
  operatingCashFlowProxy: number; // Operating Profit + working capital adjustment
  // Ratios
  gopMarginPct: number;
  departmentalProfitMarginPct: number;
  labourCostTotal: number;
  labourCostRatioPct: number;
  distributionCostTotal: number;
  distributionCostRatioPct: number;
  // Budget Variance
  budgetTotalRevenue: number;
  budgetGop: number;
  budgetGopPar: number;
  revenueVsBudgetPct: number;
  gopVsBudgetPct: number;
  // MoM & YoY Comparisons
  momDeltas: {
    occupancyPts: number;
    adrPct: number;
    revParPct: number;
    tRevParPct: number;
    nRevParPct: number;
    gopParPct: number;
    totalRevenuePct: number;
    gopPct: number;
    labourRatioPts: number;
    distributionRatioPts: number;
  } | null;
  yoyDeltas: {
    occupancyPts: number;
    revParPct: number;
    tRevParPct: number;
    gopParPct: number;
    totalRevenuePct: number;
    gopPct: number;
  } | null;
}

export interface DepartmentPerformanceRow {
  departmentId: DepartmentId;
  departmentName: string;
  revenue: number;
  revenueContributionPct: number;
  costOfSales: number;
  grossProfit: number;
  labourCost: number;
  labourRatioPct: number;
  distributionCost: number;
  distributionRatioPct: number;
  otherDirectExpenses: number;
  departmentalProfit: number;
  departmentalMarginPct: number;
  budgetRevenue: number;
  budgetProfit: number;
  profitVsBudgetEur: number;
  momProfitDeltaEur: number;
  momMarginDeltaPts: number;
  overtimeHours: number;
  agencyTempHours: number;
}

export interface KnowledgeDocument {
  docId: string;
  category: 'POLICY' | 'KPI_DEFINITION' | 'HISTORICAL_INVESTIGATION' | 'APPROVED_INTERVENTION' | 'OUTCOME_RECORD';
  title: string;
  department: DepartmentId | 'ALL';
  effectiveDate: string;
  content: string;
  factType: 'POLICY_RULE' | 'FORMULA_STANDARD' | 'HISTORICAL_FACT' | 'MANAGEMENT_DECISION';
  sourceRef: string;
}

export interface EvidenceCitation {
  citationId: string;
  sourceType: 'FINANCIAL_ENGINE' | 'LEDGER_TABLE' | 'KNOWLEDGE_BASE' | 'RESERVATION_CHANNEL' | 'FB_OUTLET';
  sourceRef: string;
  label: string;
  formula?: string;
  exactValue: string;
  comparison?: string;
}

export type AgentName =
  | 'TRM Supervisor'
  | 'Revenue Analyst'
  | 'Profitability Analyst'
  | 'Root Cause Investigator'
  | 'Opportunity Analyst'
  | 'Risk and Challenge Analyst'
  | 'Decision Analyst'
  | 'Impact Evaluator';

export interface AgentStepTrace {
  stepNumber: number;
  agent: AgentName;
  phase:
    | 'Question Understanding'
    | 'Data Retrieval & Revenue Analysis'
    | 'Financial & Margin Analysis'
    | 'Root Cause Investigation'
    | 'Opportunity Quantification'
    | 'Adversarial Risk & Challenge'
    | 'Executive Decision Brief'
    | 'Impact Verification & Measurement';
  status: 'COMPLETED' | 'FALLBACK_DETERMINISTIC' | 'ERROR';
  durationMs: number;
  toolsInvoked: string[];
  summary: string;
  structuredFindings: string[];
  citations: EvidenceCitation[];
  handoffTo: AgentName | 'GENERAL_MANAGER_APPROVAL_GATE';
}

export type InferenceProviderMode =
  | 'NEBIUS_TOKEN_FACTORY'
  | 'GEMINI_BASELINE'
  | 'DETERMINISTIC_FALLBACK';

export interface ModelInferenceTelemetry {
  provider: InferenceProviderMode;
  modelId: string;
  latencyMs: number;
  promptTokens: number | null;
  completionTokens: number | null;
  estimatedCostUsd: number | null;
  schemaValid: boolean;
}

export interface IndependentAuditClaimCheck {
  claim: string;
  status: 'VERIFIED' | 'PARTIALLY_SUPPORTED' | 'UNSUPPORTED';
  sourceRef: string | null;
  note: string;
}

export interface IndependentAuditOpportunityChallenge {
  opportunityId: string;
  verdict: 'SOUND' | 'CHALLENGED' | 'HIGH_RISK';
  challenge: string;
}

export interface IndependentAuditFindings {
  auditVerdict: 'SUPPORTED_WITH_CAVEATS' | 'CHALLENGED_NEEDS_REVIEW' | 'INSUFFICIENT_EVIDENCE';
  overallConfidencePct: number;
  executiveSummary: string;
  rootCauseChallenge: string;
  evidenceAudit: IndependentAuditClaimCheck[];
  unsupportedClaimsDetected: string[];
  missingEvidence: string[];
  alternativeExplanations: string[];
  opportunityChallenges: IndependentAuditOpportunityChallenge[];
  contradictionsAndGaps: string[];
}

export interface IndependentAuditReport {
  status: 'COMPLETED' | 'FALLBACK_DETERMINISTIC' | 'UNAVAILABLE';
  auditorRole: 'INDEPENDENT_AI_AUDITOR';
  modelTelemetry: ModelInferenceTelemetry;
  findings: IndependentAuditFindings | null;
  notice?: string;
}

export interface InvestigationResult {
  investigationId: string;
  tenantId: TenantId;
  question: string;
  targetPropertyId: string | null;
  targetPeriod: string;
  createdAt: string;
  actor: string;
  actorRole: UserRole;
  llmSynthesisMode: InferenceProviderMode;
  modelTelemetry: ModelInferenceTelemetry;
  llmNotice?: string;
  independentAudit?: IndependentAuditReport;
  executiveAnswer: {
    headline: string;
    whatHappened: string;
    whyItHappened: string;
    primaryResponsibleProperty: string;
    totalGopShortfallEur: number;
    recoverableMonthlyGopEur: number;
    confidenceLabel: 'High' | 'Medium';
  };
  agentTraces: AgentStepTrace[];
  keyCalculations: Array<{
    metric: string;
    property: string;
    formula: string;
    priorValue: string;
    currentValue: string;
    delta: string;
    sourceRef: string;
  }>;
  ragReferences: KnowledgeDocument[];
  recommendedOpportunityIds: string[];
  adversarialChallenges: Array<{
    targetOpportunityId: string;
    challenge: string;
    assumptionChecked: string;
    mitigation: string;
  }>;
}

export interface BenchmarkArmCaseResult {
  caseId: string;
  question: string;
  targetPropertyId: string | null;
  status: 'EXECUTED' | 'FAILED' | 'SKIPPED_NO_CREDENTIALS';
  rootCauseAccurate: boolean;
  financialExplanationCorrect: boolean;
  evidenceCoveragePct: number;
  opportunityPrecisionPct: number;
  opportunityRecallPct: number;
  structuredOutputValid: boolean;
  latencyMs: number;
  promptTokens: number | null;
  completionTokens: number | null;
  estimatedCostUsd: number | null;
  errorMessage?: string;
  predictedPrimaryPropertyId?: string | null;
  predictedOpportunityIds?: string[];
  citedEvidenceRefs?: string[];
  auditorExecuted?: boolean;
  auditorSchemaValid?: boolean;
  auditorLatencyMs?: number | null;
  auditorCostUsd?: number | null;
  auditorVerdict?: string | null;
  unsupportedClaimCaught?: boolean | null;
  substantiveChallengesCount?: number;
}

export interface BenchmarkArmSummary {
  armId: string;
  label: string;
  provider: InferenceProviderMode;
  modelId: string;
  role: 'PRIMARY_OPEN_MODEL' | 'PRIMARY_PLUS_AUDITOR' | 'BASELINE_CLOUD_MODEL' | 'BASELINE_DETERMINISTIC';
  executionStatus: 'COMPLETED' | 'CREDENTIALS_REQUIRED' | 'PARTIAL_ERROR';
  statusNote: string;
  pricingReference: string;
  casesRun: number;
  rootCauseAccuracyPct: number | null;
  financialExplanationCorrectnessPct: number | null;
  evidenceCoveragePct: number | null;
  opportunityPrecisionPct: number | null;
  opportunityRecallPct: number | null;
  structuredOutputValidityPct: number | null;
  avgLatencyMs: number | null;
  p95LatencyMs: number | null;
  avgCostPerInvestigationUsd: number | null;
  failureRatePct: number | null;
  auditorModelId?: string | null;
  auditorAvgLatencyMs?: number | null;
  auditorAvgCostUsd?: number | null;
  auditorSchemaValidityPct?: number | null;
  auditorFailureRatePct?: number | null;
  unsupportedClaimCatchRatePct?: number | null;
  caseResults: BenchmarkArmCaseResult[];
}

export interface ModelBenchmarkReport {
  benchmarkId: string;
  executedAt: string;
  datasetSeed: number;
  groundTruthCaseCount: number;
  methodologyNote: string;
  nebiusConfigured: boolean;
  geminiConfigured: boolean;
  arms: BenchmarkArmSummary[];
}

export type OpportunityStatus =
  | 'PROPOSED'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'IMPLEMENTED'
  | 'MEASURED'
  | 'REJECTED'
  | 'NEEDS_INVESTIGATION';

export interface ProfitOpportunity {
  opportunityId: string;
  tenantId: TenantId;
  propertyId: string;
  propertyName: string;
  departmentId: DepartmentId;
  departmentName: string;
  title: string;
  problemIdentified: string;
  supportingEvidence: EvidenceCitation[];
  proposedAction: string;
  expectedMonthlyImpactEur: number;
  expectedAnnualizedImpactEur: number;
  confidencePct: number;
  confidenceTier: 'High' | 'Medium' | 'Low';
  implementationEffort: 'Low' | 'Medium' | 'High';
  riskLevel: 'Low' | 'Medium' | 'High';
  timeToRealizeDays: number;
  priorityScore: number;
  calculationAssumptions: string[];
  risksAndLimitations: string[];
  riskChallengeNote: string;
  responsibleDepartment: string;
  ownerRole: string;
  status: OpportunityStatus;
  requiresHumanApproval: true;
  createdAt: string;
  updatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  decisionNotes?: string;
  // Honest Impact Measurement: NEVER fabricated when post-implementation data does not exist
  impactMeasurement: {
    hasObservedPostImplementationData: boolean;
    measurementWindow: string | null;
    forecastCumulativeEur: number;
    observedCumulativeEur: number | null;
    variancePct: number | null;
    evidenceBasis: string;
    ledgerVerificationRef: string | null;
  };
}

export interface AuditLogEntry {
  auditId: string;
  timestamp: string;
  tenantId: TenantId;
  actor: string;
  role: UserRole;
  action:
    | 'INVESTIGATION_EXECUTED'
    | 'OPPORTUNITY_APPROVED'
    | 'OPPORTUNITY_REJECTED'
    | 'FURTHER_INVESTIGATION_REQUESTED'
    | 'IMPLEMENTATION_STATUS_UPDATED'
    | 'POST_PERIOD_CLOSE_RECORDED'
    | 'EVALUATION_SUITE_EXECUTED';
  entityId: string;
  summary: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface EvaluationScenarioResult {
  scenarioId: string;
  category:
    | 'KPI Arithmetic'
    | 'Anomaly Detection'
    | 'Root Cause Identification'
    | 'Evidence Grounding'
    | 'Financial Impact Calculation'
    | 'Recommendation Quality'
    | 'Agent Tool Execution'
    | 'Adversarial & Contradictory Inputs'
    | 'Missing & Inconsistent Data'
    | 'Human Approval Enforcement';
  title: string;
  inputQuestion: string;
  datasetCondition: string;
  expectedFinancialResult: string;
  expectedRootCause: string;
  acceptableRecommendations: string[];
  evaluationCriteria: string;
  evaluatorType: 'DETERMINISTIC_MATH' | 'STRUCTURAL_CONTRACT' | 'POLICY_GUARDRAIL';
  actualResult: string;
  score: number; // 0 to 100
  passed: boolean;
  executionTimeMs: number;
}

export interface EvaluationSuiteReport {
  runId: string;
  executedAt: string;
  totalScenarios: number;
  passedScenarios: number;
  failedScenarios: number;
  passRatePct: number;
  metrics: {
    financialCalculationAccuracyPct: number;
    rootCauseAccuracyPct: number;
    evidenceTraceabilityPct: number;
    recommendationQualityPct: number;
    agentExecutionSuccessPct: number;
    humanApprovalRatePct: number;
    forecastVsActualAccuracyPct: number | null;
  };
  categoryBreakdown: Array<{
    category: string;
    passed: number;
    total: number;
    passRatePct: number;
  }>;
  scenarios: EvaluationScenarioResult[];
}

export interface ConnectorDefinition {
  connectorId: string;
  name: string;
  category: 'PMS' | 'POS' | 'ERP / General Ledger' | 'Workforce Management' | 'Channel Manager / CRS';
  targetSystems: string[];
  status: 'INTERFACE_READY_SYNTHETIC_DEMO';
  syncMode: 'Scheduled Batch + Webhook Ready';
  canonicalEntitiesMapped: string[];
  notes: string;
}
