import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import {
  buildSyntheticDataset,
  DEPARTMENTS,
  LATEST_PERIOD,
  PROPERTIES,
  REPORTING_PERIODS,
} from './src/server/data/syntheticDataset.ts';
import { CONNECTOR_REGISTRY } from './src/server/data/connectors.ts';
import { FinancialIntelligenceEngine } from './src/server/engine/financialEngine.ts';
import { DecisionGovernanceStore } from './src/server/governance/decisionStore.ts';
import { runMultiAgentInvestigation } from './src/server/agents/orchestrator.ts';
import { runEvaluationSuite } from './src/server/evaluation/evalSuite.ts';
import { KNOWLEDGE_DOCUMENTS } from './src/server/rag/knowledgeBase.ts';
import {
  attachTenantAndRoleContext,
  requireDecisionPermission,
  type AuthenticatedRequest,
} from './src/server/security/rbac.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize reproducible synthetic dataset, authoritative financial engine, and governance store
const dataset = buildSyntheticDataset(20261001);
const engine = new FinancialIntelligenceEngine(dataset);
const store = new DecisionGovernanceStore(engine);
let latestEvaluation = runEvaluationSuite(engine, store);

const validPeriodSet = new Set<string>(REPORTING_PERIODS);
const validPropertySet = new Set<string>(PROPERTIES.map((p) => p.propertyId));

function sanitizePeriod(raw: unknown): string {
  if (typeof raw === 'string' && validPeriodSet.has(raw)) {
    return raw;
  }
  return LATEST_PERIOD;
}

function sanitizePropertyId(raw: unknown): string | null {
  if (typeof raw === 'string' && raw !== 'ALL' && validPropertySet.has(raw)) {
    return raw;
  }
  return null;
}

const investigationInputSchema = z.object({
  question: z.string().trim().min(5, 'Please enter a specific hospitality financial question.').max(600),
  propertyId: z.string().nullable().optional(),
  period: z.string().optional(),
});

const decisionInputSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT', 'REQUEST_INVESTIGATION', 'UPDATE_STATUS']),
  newStatus: z
    .enum(['PROPOSED', 'APPROVED', 'IN_PROGRESS', 'IMPLEMENTED', 'MEASURED', 'REJECTED', 'NEEDS_INVESTIGATION'])
    .optional(),
  notes: z.string().trim().max(500).optional().default(''),
});

const recordOutcomeSchema = z.object({
  observedMonthlyEur: z.number().min(-500000).max(500000),
  periodClosed: z.string().regex(/^\d{4}-\d{2}$/, 'Period must be YYYY-MM format'),
  evidenceNote: z.string().trim().max(400).optional().default(''),
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use('/api', attachTenantAndRoleContext);

  // 1. Bootstrap & Reference Metadata
  app.get('/api/bootstrap', (req: AuthenticatedRequest, res) => {
    res.json({
      isSyntheticDataset: true,
      datasetSeed: dataset.seed,
      generatedAt: dataset.generatedAt,
      latestPeriod: LATEST_PERIOD,
      periods: dataset.periods,
      properties: PROPERTIES,
      departments: DEPARTMENTS,
      dataQualityChecks: dataset.dataQualityChecks,
      groundTruthAnomalies: engine.getGroundTruthAnomalies(),
      connectors: CONNECTOR_REGISTRY,
      authContext: req.authContext,
    });
  });

  // 2. Group Command Center
  app.get('/api/command-center', (req, res) => {
    const period = sanitizePeriod(req.query.period);
    const propertyId = sanitizePropertyId(req.query.propertyId);

    const kpis = engine.computeKPIs(period, propertyId);
    const propertyComparison = engine.getPropertyComparison(period);
    const departments = engine.getDepartmentPerformance(period, propertyId);
    const trend = engine.getMonthlyTrend(propertyId);
    const alerts = engine.detectAnomalies(period, propertyId);
    const opportunities = store.getOpportunities(propertyId).filter((o) => o.status !== 'MEASURED').slice(0, 5);

    res.json({
      period,
      propertyId,
      kpis,
      propertyComparison,
      departments,
      trend,
      alerts,
      topOpportunities: opportunities,
    });
  });

  // 3. Profitability Intelligence
  app.get('/api/profitability', (req, res) => {
    const period = sanitizePeriod(req.query.period);
    const propertyId = sanitizePropertyId(req.query.propertyId);
    const departmentFilter = typeof req.query.departmentId === 'string' ? req.query.departmentId : 'ALL';

    const kpis = engine.computeKPIs(period, propertyId);
    const allDepartments = engine.getDepartmentPerformance(period, propertyId);
    const departments =
      departmentFilter !== 'ALL'
        ? allDepartments.filter((d) => d.departmentId === departmentFilter)
        : allDepartments;
    const properties = engine.getPropertyComparison(period);
    const trend = engine.getMonthlyTrend(propertyId);
    const channels = engine.getChannelBreakdown(period, propertyId);
    const fbOutlets = engine.getFBOutletBreakdown(period, propertyId);
    const anomalies = engine.detectAnomalies(period, propertyId);

    res.json({
      period,
      propertyId,
      departmentFilter,
      kpis,
      departments,
      allDepartments,
      properties,
      trend,
      channels,
      fbOutlets,
      anomalies,
    });
  });

  // 4. AI Investigation Center
  app.get('/api/investigations', (_req, res) => {
    res.json({
      investigations: store.getInvestigations(),
      knowledgeDocuments: KNOWLEDGE_DOCUMENTS,
    });
  });

  app.post('/api/investigations/run', async (req: AuthenticatedRequest, res) => {
    const parsed = investigationInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid investigation request.' });
      return;
    }

    try {
      const period = sanitizePeriod(parsed.data.period);
      const propertyId = sanitizePropertyId(parsed.data.propertyId);
      const result = await runMultiAgentInvestigation({
        question: parsed.data.question,
        propertyId,
        period,
        actor: req.authContext!.actor,
        role: req.authContext!.role,
        engine,
        store,
      });
      res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Investigation workflow failed.';
      res.status(500).json({ error: msg });
    }
  });

  // 5. Opportunity Center & Decision Governance
  app.get('/api/opportunities', (req, res) => {
    const propertyId = sanitizePropertyId(req.query.propertyId);
    res.json({
      opportunities: store.getOpportunities(propertyId),
      auditLogs: store.getAuditLogs().slice(0, 30),
    });
  });

  app.post('/api/opportunities/:id/decision', requireDecisionPermission, (req: AuthenticatedRequest, res) => {
    const parsed = decisionInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid decision payload.' });
      return;
    }

    try {
      const updated = store.updateDecision({
        opportunityId: String(req.params.id),
        decision: parsed.data.decision,
        newStatus: parsed.data.newStatus,
        notes: parsed.data.notes,
        actor: req.authContext!.actor,
        role: req.authContext!.role,
      });
      res.json({
        opportunity: updated,
        auditLogs: store.getAuditLogs().slice(0, 30),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Decision update failed.';
      res.status(400).json({ error: msg });
    }
  });

  app.post('/api/opportunities/:id/record-outcome', requireDecisionPermission, (req: AuthenticatedRequest, res) => {
    const parsed = recordOutcomeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid outcome payload.' });
      return;
    }

    try {
      const updated = store.recordObservedPostClose({
        opportunityId: String(req.params.id),
        observedMonthlyEur: parsed.data.observedMonthlyEur,
        periodClosed: parsed.data.periodClosed,
        evidenceNote: parsed.data.evidenceNote,
        actor: req.authContext!.actor,
        role: req.authContext!.role,
      });
      res.json({
        opportunity: updated,
        auditLogs: store.getAuditLogs().slice(0, 30),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Outcome recording failed.';
      res.status(400).json({ error: msg });
    }
  });

  app.get('/api/audit-logs', (_req, res) => {
    res.json({ auditLogs: store.getAuditLogs() });
  });

  // 6. Evaluation Center
  app.get('/api/evaluations', (_req, res) => {
    res.json(latestEvaluation);
  });

  app.post('/api/evaluations/run', (req: AuthenticatedRequest, res) => {
    latestEvaluation = runEvaluationSuite(engine, store);
    store.addAudit({
      actor: req.authContext!.actor,
      role: req.authContext!.role,
      action: 'EVALUATION_SUITE_EXECUTED',
      entityId: latestEvaluation.runId,
      summary: `Executed ${latestEvaluation.totalScenarios}-scenario evaluation harness: ${latestEvaluation.passedScenarios}/${latestEvaluation.totalScenarios} passed (${latestEvaluation.passRatePct}%).`,
    });
    res.json(latestEvaluation);
  });

  // Mount Vite dev middleware in development or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TRM Intelligence server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TRM Intelligence server:', err);
  process.exit(1);
});
