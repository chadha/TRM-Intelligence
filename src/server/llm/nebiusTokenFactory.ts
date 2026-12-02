import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { z } from 'zod';
import type { InferenceProviderMode } from '../../shared/types.ts';

/**
 * Strict typed schema validating every open-model / baseline investigation payload.
 * Guarantees structural validity and evidence citation traceability.
 */
export const InvestigationSynthesisSchema = z.object({
  headline: z.string().min(10).max(260),
  whatHappened: z.string().min(20).max(1000),
  whyItHappened: z.string().min(20).max(1200),
  primaryPropertyId: z.enum(['PROP-BER', 'PROP-MUC', 'PROP-ZRH', 'PROP-VIE', 'PROP-AMS']),
  identifiedRootCauses: z.array(z.string().min(4).max(180)).min(1).max(6),
  citedEvidenceRefs: z.array(z.string().min(3).max(80)).min(1).max(10),
  recommendedOpportunityIds: z.array(z.string().regex(/^OPP-[A-Z]{3}-\d{3}$/)).min(1).max(6),
  supervisorFraming: z.string().min(15).max(550),
  rootCauseNarrative: z.string().min(15).max(750),
  riskChallengeSummary: z.string().min(15).max(750),
  decisionBriefSummary: z.string().min(15).max(750),
});

export type ValidatedInvestigationSynthesis = z.infer<typeof InvestigationSynthesisSchema>;

/**
 * Strict typed schema validating every independent AI audit payload (NVIDIA Nemotron).
 * Enforces structured challenge findings, claim-level evidence checks, and opportunity critique.
 */
export const IndependentAuditSchema = z.object({
  auditVerdict: z.enum(['SUPPORTED_WITH_CAVEATS', 'CHALLENGED_NEEDS_REVIEW', 'INSUFFICIENT_EVIDENCE']),
  overallConfidencePct: z.number().min(0).max(100),
  executiveSummary: z.string().min(15).max(1200),
  rootCauseChallenge: z.string().min(15).max(1600),
  evidenceAudit: z
    .array(
      z.object({
        claim: z.string().min(6).max(600),
        status: z.enum(['VERIFIED', 'PARTIALLY_SUPPORTED', 'UNSUPPORTED']),
        sourceRef: z.string().max(160).nullable(),
        note: z.string().min(6).max(700),
      })
    )
    .min(1)
    .max(10),
  unsupportedClaimsDetected: z.array(z.string().min(4).max(600)).max(10),
  missingEvidence: z.array(z.string().min(4).max(600)).min(1).max(8),
  alternativeExplanations: z.array(z.string().min(4).max(600)).min(1).max(6),
  opportunityChallenges: z
    .array(
      z.object({
        opportunityId: z.string().regex(/^OPP-[A-Z]{3}-\d{3}$/),
        verdict: z.enum(['SOUND', 'CHALLENGED', 'HIGH_RISK']),
        challenge: z.string().min(8).max(800),
      })
    )
    .min(1)
    .max(6),
  contradictionsAndGaps: z.array(z.string().min(4).max(600)).max(8),
});

export type ValidatedIndependentAudit = z.infer<typeof IndependentAuditSchema>;

export interface ModelPricingRate {
  inputUsdPer1M: number;
  outputUsdPer1M: number;
  sourceLabel: string;
}

/**
 * Published reference per-million-token pricing used strictly to compute cost per investigation
 * from ACTUAL returned prompt_tokens / completion_tokens.
 */
export const PUBLISHED_MODEL_PRICING: Record<string, ModelPricingRate> = {
  'Qwen/Qwen3-30B-A3B-Instruct-2507': {
    inputUsdPer1M: 0.1,
    outputUsdPer1M: 0.3,
    sourceLabel: 'Nebius Token Factory serverless ($0.10/1M in, $0.30/1M out)',
  },
  'Qwen/Qwen3-235B-A22B-Instruct-2507': {
    inputUsdPer1M: 0.2,
    outputUsdPer1M: 0.6,
    sourceLabel: 'Nebius Token Factory serverless ($0.20/1M in, $0.60/1M out)',
  },
  'Qwen/Qwen3-32B': {
    inputUsdPer1M: 0.1,
    outputUsdPer1M: 0.3,
    sourceLabel: 'Nebius Token Factory serverless ($0.10/1M in, $0.30/1M out)',
  },
  'Qwen/Qwen3-32B-fast': {
    inputUsdPer1M: 0.2,
    outputUsdPer1M: 0.6,
    sourceLabel: 'Nebius Token Factory fast serverless ($0.20/1M in, $0.60/1M out)',
  },
  'Qwen/Qwen2.5-72B-Instruct': {
    inputUsdPer1M: 0.13,
    outputUsdPer1M: 0.4,
    sourceLabel: 'Nebius Token Factory serverless ($0.13/1M in, $0.40/1M out)',
  },
  'meta-llama/Llama-3.3-70B-Instruct': {
    inputUsdPer1M: 0.13,
    outputUsdPer1M: 0.4,
    sourceLabel: 'Nebius Token Factory serverless ($0.13/1M in, $0.40/1M out)',
  },
  'meta-llama/Llama-3.3-70B-Instruct-fast': {
    inputUsdPer1M: 0.25,
    outputUsdPer1M: 0.75,
    sourceLabel: 'Nebius Token Factory fast serverless ($0.25/1M in, $0.75/1M out)',
  },
  'meta-llama/Meta-Llama-3.1-8B-Instruct': {
    inputUsdPer1M: 0.02,
    outputUsdPer1M: 0.06,
    sourceLabel: 'Nebius Token Factory serverless ($0.02/1M in, $0.06/1M out)',
  },
  'deepseek-ai/DeepSeek-V3-0324': {
    inputUsdPer1M: 0.5,
    outputUsdPer1M: 1.5,
    sourceLabel: 'Nebius Token Factory serverless ($0.50/1M in, $1.50/1M out)',
  },
  'deepseek-ai/DeepSeek-R1-0528': {
    inputUsdPer1M: 0.8,
    outputUsdPer1M: 2.4,
    sourceLabel: 'Nebius Token Factory serverless ($0.80/1M in, $2.40/1M out)',
  },
  'openai/gpt-oss-120b': {
    inputUsdPer1M: 0.15,
    outputUsdPer1M: 0.6,
    sourceLabel: 'Nebius Token Factory serverless ($0.15/1M in, $0.60/1M out)',
  },
  'openai/gpt-oss-20b': {
    inputUsdPer1M: 0.05,
    outputUsdPer1M: 0.2,
    sourceLabel: 'Nebius Token Factory serverless ($0.05/1M in, $0.20/1M out)',
  },
  'nvidia/Nemotron-3_5-Lightning': {
    inputUsdPer1M: 0.06,
    outputUsdPer1M: 0.24,
    sourceLabel: 'Nebius Token Factory serverless ($0.06/1M in, $0.24/1M out)',
  },
  'nvidia/nemotron-3.5-lightning-30b-a3b': {
    inputUsdPer1M: 0.06,
    outputUsdPer1M: 0.24,
    sourceLabel: 'Nebius Token Factory serverless ($0.06/1M in, $0.24/1M out)',
  },
  'nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B': {
    inputUsdPer1M: 0.06,
    outputUsdPer1M: 0.24,
    sourceLabel: 'Nebius Token Factory serverless ($0.06/1M in, $0.24/1M out)',
  },
  'nvidia/Nemotron-3-Super-120B-A12B': {
    inputUsdPer1M: 0.3,
    outputUsdPer1M: 0.9,
    sourceLabel: 'Nebius Token Factory serverless ($0.30/1M in, $0.90/1M out)',
  },
  'nvidia/nemotron-3-super-120b-a12b': {
    inputUsdPer1M: 0.3,
    outputUsdPer1M: 0.9,
    sourceLabel: 'Nebius Token Factory serverless ($0.30/1M in, $0.90/1M out)',
  },
  'nvidia/NVIDIA-Nemotron-3-Super-120B-A12B': {
    inputUsdPer1M: 0.3,
    outputUsdPer1M: 0.9,
    sourceLabel: 'Nebius Token Factory serverless ($0.30/1M in, $0.90/1M out)',
  },
  'nvidia/Nemotron-3-Ultra-550B-A55B': {
    inputUsdPer1M: 1.0,
    outputUsdPer1M: 3.0,
    sourceLabel: 'Nebius Token Factory serverless ($1.00/1M in, $3.00/1M out)',
  },
  'nvidia/Llama-3_3-Nemotron-Super-49B-v1': {
    inputUsdPer1M: 0.13,
    outputUsdPer1M: 0.4,
    sourceLabel: 'Nebius Token Factory serverless ($0.13/1M in, $0.40/1M out)',
  },
  'nvidia/Llama-3_3-Nemotron-Super-49B-v1_5': {
    inputUsdPer1M: 0.13,
    outputUsdPer1M: 0.4,
    sourceLabel: 'Nebius Token Factory serverless ($0.13/1M in, $0.40/1M out)',
  },
  'gemini-4-hydrogen': {
    inputUsdPer1M: 0.5,
    outputUsdPer1M: 3.0,
    sourceLabel: 'Gemini API baseline reference ($0.50/1M in, $3.00/1M out)',
  },
};

const ALLOWED_NEBIUS_HOSTS = new Set([
  'api.tokenfactory.nebius.com',
  'api.studio.nebius.ai',
  'api.studio.nebius.com',
]);

// Preferred open-weight instruct models on Nebius Token Factory ordered by financial-reasoning quality & efficiency
const PREFERRED_PRIMARY_OPEN_MODELS = [
  'Qwen/Qwen3-30B-A3B-Instruct-2507',
  'Qwen/Qwen3-235B-A22B-Instruct-2507',
  'Qwen/Qwen3-32B-fast',
  'Qwen/Qwen3-32B',
  'meta-llama/Llama-3.3-70B-Instruct',
  'meta-llama/Llama-3.3-70B-Instruct-fast',
  'deepseek-ai/DeepSeek-V3-0324',
  'Qwen/Qwen2.5-72B-Instruct',
  'openai/gpt-oss-120b',
];

const PREFERRED_BASELINE_OPEN_MODELS = [
  'Qwen/Qwen3-235B-A22B-Instruct-2507',
  'meta-llama/Llama-3.3-70B-Instruct',
  'meta-llama/Llama-3.3-70B-Instruct-fast',
  'deepseek-ai/DeepSeek-V3-0324',
  'openai/gpt-oss-120b',
  'Qwen/Qwen2.5-72B-Instruct',
  'meta-llama/Meta-Llama-3.1-8B-Instruct',
  'openai/gpt-oss-20b',
];

const PREFERRED_AUDITOR_NEMOTRON_MODELS = [
  'nvidia/Nemotron-3_5-Lightning',
  'nvidia/nemotron-3.5-lightning-30b-a3b',
  'nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B',
  'nvidia/Nemotron-3-Super-120B-A12B',
  'nvidia/NVIDIA-Nemotron-3-Super-120B-A12B',
  'nvidia/nemotron-3-super-120b-a12b',
  'nvidia/Llama-3_3-Nemotron-Super-49B-v1_5',
  'nvidia/Llama-3_3-Nemotron-Super-49B-v1',
];

let cachedNebiusCatalog: { fetchedAt: number; modelIds: string[] } | null = null;

export interface NebiusConfigStatus {
  configured: boolean;
  baseUrl: string;
  primaryModel: string;
  baselineModel: string;
  auditorModel: string;
}

export function getNebiusConfig(): NebiusConfigStatus {
  const apiKey = process.env.NEBIUS_API_KEY?.trim() || '';
  const rawBaseUrl = (process.env.NEBIUS_BASE_URL?.trim() || 'https://api.tokenfactory.nebius.com/v1').replace(/\/+$/, '');
  const primaryModel = process.env.NEBIUS_MODEL?.trim() || 'Qwen/Qwen3-30B-A3B-Instruct-2507';
  const baselineModel = process.env.NEBIUS_BASELINE_MODEL?.trim() || 'openai/gpt-oss-120b';
  const auditorModel = process.env.NEBIUS_AUDITOR_MODEL?.trim() || 'nvidia/Nemotron-3_5-Lightning';

  let safeBaseUrl = 'https://api.tokenfactory.nebius.com/v1';
  try {
    const parsed = new URL(rawBaseUrl);
    if (parsed.protocol === 'https:' && ALLOWED_NEBIUS_HOSTS.has(parsed.hostname)) {
      safeBaseUrl = `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
    }
  } catch {
    safeBaseUrl = 'https://api.tokenfactory.nebius.com/v1';
  }

  return {
    configured: Boolean(apiKey && apiKey !== 'MY_NEBIUS_API_KEY'),
    baseUrl: safeBaseUrl,
    primaryModel,
    baselineModel,
    auditorModel,
  };
}

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

/**
 * Queries the live OpenAI-compatible GET /v1/models endpoint on Nebius Token Factory
 * (cached for 5 minutes) so deprecated/renamed env model slugs resolve cleanly to active open models.
 */
export async function listAvailableNebiusModels(forceRefresh = false): Promise<string[]> {
  const cfg = getNebiusConfig();
  if (!cfg.configured) return [];

  if (!forceRefresh && cachedNebiusCatalog && Date.now() - cachedNebiusCatalog.fetchedAt < 300_000) {
    return cachedNebiusCatalog.modelIds;
  }

  try {
    const res = await fetch(`${cfg.baseUrl}/models`, {
      headers: { Authorization: `Bearer ${process.env.NEBIUS_API_KEY!.trim()}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return cachedNebiusCatalog?.modelIds ?? [];
    const json = (await res.json()) as { data?: Array<{ id?: string }> };
    const ids = (json.data ?? [])
      .map((m) => m.id)
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
      .sort();
    cachedNebiusCatalog = { fetchedAt: Date.now(), modelIds: ids };
    return ids;
  } catch {
    return cachedNebiusCatalog?.modelIds ?? [];
  }
}

export async function resolveActiveNebiusModels(): Promise<{
  primaryModel: string;
  baselineModel: string | null;
  auditorModel: string | null;
  availableNemotronModels: string[];
  availableModels: string[];
  resolvedFromEnvSlug: boolean;
  auditorResolvedFromExactSlug: boolean;
}> {
  const cfg = getNebiusConfig();
  const available = await listAvailableNebiusModels();
  const availableNemotronModels = available.filter((id) => /nvidia|nemotron/i.test(id));
  if (available.length === 0) {
    return {
      primaryModel: cfg.primaryModel,
      baselineModel: cfg.baselineModel !== cfg.primaryModel ? cfg.baselineModel : null,
      auditorModel: cfg.auditorModel,
      availableNemotronModels: [],
      availableModels: [],
      resolvedFromEnvSlug: true,
      auditorResolvedFromExactSlug: true,
    };
  }

  const availSet = new Set(available);
  let primaryModel = cfg.primaryModel;
  let resolvedFromEnvSlug = true;

  if (!availSet.has(primaryModel)) {
    resolvedFromEnvSlug = false;
    const preferred = PREFERRED_PRIMARY_OPEN_MODELS.find((m) => availSet.has(m));
    const instructFallback = available.find(
      (id) =>
        /instruct|chat|qwen3|llama-3|deepseek|gpt-oss/i.test(id) &&
        !/embed|rerank|flux|whisper|tts|vision|vl|guard|audio/i.test(id)
    );
    primaryModel = preferred ?? instructFallback ?? available[0];
  }

  let baselineModel: string | null = cfg.baselineModel;
  if (!baselineModel || baselineModel === primaryModel || !availSet.has(baselineModel)) {
    const preferredBase = PREFERRED_BASELINE_OPEN_MODELS.find((m) => m !== primaryModel && availSet.has(m));
    const otherInstruct = available.find(
      (id) =>
        id !== primaryModel &&
        /instruct|chat|qwen|llama|deepseek|mistral|gpt-oss/i.test(id) &&
        !/embed|rerank|flux|whisper|tts|vision|vl|guard|audio/i.test(id)
    );
    baselineModel = preferredBase ?? otherInstruct ?? null;
  }

  let auditorModel: string | null = null;
  let auditorResolvedFromExactSlug = false;
  if (availSet.has(cfg.auditorModel)) {
    auditorModel = cfg.auditorModel;
    auditorResolvedFromExactSlug = true;
  } else {
    const preferredAud = PREFERRED_AUDITOR_NEMOTRON_MODELS.find((m) => availSet.has(m));
    const nemotronChatFallback = availableNemotronModels.find(
      (id) => !/embed|rerank|guard|safety|parse|ocr|vl\b|vision|reward/i.test(id)
    );
    auditorModel = preferredAud ?? nemotronChatFallback ?? null;
  }

  return {
    primaryModel,
    baselineModel,
    auditorModel,
    availableNemotronModels,
    availableModels: available,
    resolvedFromEnvSlug,
    auditorResolvedFromExactSlug,
  };
}

export function getPricingLabel(modelId: string): string {
  return (
    PUBLISHED_MODEL_PRICING[modelId]?.sourceLabel ??
    'Nebius Token Factory serverless (ref. $0.15/1M in, $0.45/1M out)'
  );
}

export function estimateCostUsd(
  modelId: string,
  promptTokens: number | null,
  completionTokens: number | null
): number | null {
  if (promptTokens === null || completionTokens === null) return null;
  const rate = PUBLISHED_MODEL_PRICING[modelId] ?? {
    inputUsdPer1M: 0.15,
    outputUsdPer1M: 0.45,
    sourceLabel: 'Open-model fallback estimate',
  };
  const cost =
    (promptTokens / 1_000_000) * rate.inputUsdPer1M +
    (completionTokens / 1_000_000) * rate.outputUsdPer1M;
  return Math.round(cost * 1_000_000) / 1_000_000;
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const withoutThink = trimmed.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : withoutThink;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return candidate.slice(firstBrace, lastBrace + 1);
  }
  return candidate;
}

export function buildGroundedInvestigationPrompt(groundedFacts: Record<string, unknown>): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt =
    'You are the hospitality Total Revenue Management (TRM) reasoning and synthesis layer. ' +
    'You MUST rely exclusively on the verified deterministic financial figures supplied by the Financial Intelligence Engine. ' +
    'NEVER invent, alter, estimate, or recalculate any monetary figure or percentage—quote exact numbers from verifiedHeadlineNumbers, groupKpis, targetKpis, topAnomalies, and topOpportunities verbatim. ' +
    'In prose fields (headline, whatHappened, whyItHappened, decisionBriefSummary), refer to policies by their human-readable names (e.g. "OTA commission cap policy", "F&B COGS & waste policy", "agency labour cap policy", "MICE operations standard") rather than raw internal codes. ' +
    'In the citedEvidenceRefs array, always put the exact raw ledger refs (e.g. GL-BER-2026-10-ROOMS) and policy IDs (e.g. KB-POL-001) verbatim from context. ' +
    'Return ONLY a single valid JSON object matching the exact schema requested—no markdown prose outside JSON.';

  const userPrompt = `Analyze the General Manager's question using ONLY the verified ledger, anomaly, opportunity, and policy context below.
Return a strict JSON object with these exact keys:
- "headline": string (1 crisp executive sentence citing exact direction of occupancy vs GOPPAR)
- "whatHappened": string (1-3 sentences citing exact verified absolute KPIs and MoM deltas from verifiedHeadlineNumbers/targetKpis/groupKpis/departments—if citing monthly GOP contraction or recovery, use exact verifiedHeadlineNumbers.totalGopShortfallEur and verifiedHeadlineNumbers.recoverableMonthlyGopEur verbatim, never approximate)
- "whyItHappened": string (1-3 sentences identifying the verified root causes using plain-English policy names and exact ledger figures)
- "primaryPropertyId": one of "PROP-BER" | "PROP-MUC" | "PROP-ZRH" | "PROP-VIE" | "PROP-AMS"
- "identifiedRootCauses": array of 1-5 concise strings summarizing each verified root cause
- "citedEvidenceRefs": array of 1-8 exact ref/id strings taken verbatim from topAnomalies[].ref and policyCitations[].id
- "recommendedOpportunityIds": array of ONLY the opportunityId strings from topOpportunities that directly address the user's specific question (e.g. if the question asks specifically about F&B margin, include only the F&B opportunity ID)
- "supervisorFraming": string (1-2 sentences on scope & policies retrieved)
- "rootCauseNarrative": string (1-2 sentences synthesizing cross-ledger evidence using exact euro figures)
- "riskChallengeSummary": string (1-2 sentences summarizing elasticity & operational downside risks)
- "decisionBriefSummary": string (1-2 sentences summarizing executive recovery plan, citing exact verifiedHeadlineNumbers.recoverableMonthlyGopEur across the top actions, & human approval gate)

Verified Deterministic Financial Context:
${JSON.stringify(groundedFacts, null, 2)}`;

  return { systemPrompt, userPrompt };
}

export interface ModelCallOutcome {
  provider: InferenceProviderMode;
  modelId: string;
  ok: boolean;
  schemaValid: boolean;
  data: ValidatedInvestigationSynthesis | null;
  latencyMs: number;
  promptTokens: number | null;
  completionTokens: number | null;
  estimatedCostUsd: number | null;
  error?: string;
}

/**
 * Invokes an open model hosted on Nebius Token Factory using server-side credentials.
 * Resolves live model catalog automatically if the configured env slug is unavailable,
 * parses JSON strictly via Zod, and captures actual token usage & latency.
 */
export async function invokeNebiusOpenModel(params: {
  groundedFacts: Record<string, unknown>;
  modelId?: string;
  timeoutMs?: number;
}): Promise<ModelCallOutcome> {
  const cfg = getNebiusConfig();
  const timeoutMs = params.timeoutMs ?? 25_000;

  if (!cfg.configured) {
    return {
      provider: 'NEBIUS_TOKEN_FACTORY',
      modelId: params.modelId || cfg.primaryModel,
      ok: false,
      schemaValid: false,
      data: null,
      latencyMs: 0,
      promptTokens: null,
      completionTokens: null,
      estimatedCostUsd: null,
      error: 'NEBIUS_API_KEY is not configured in server environment.',
    };
  }

  let modelId = params.modelId || cfg.primaryModel;
  if (!params.modelId) {
    const resolved = await resolveActiveNebiusModels();
    modelId = resolved.primaryModel;
  }

  const { systemPrompt, userPrompt } = buildGroundedInvestigationPrompt(params.groundedFacts);
  const start = performance.now();

  const executeHttpCall = async (targetModel: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.NEBIUS_API_KEY!.trim()}`,
        },
        body: JSON.stringify({
          model: targetModel,
          temperature: 0.1,
          max_tokens: 2400,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let response = await executeHttpCall(modelId);
    if (response.status === 429 || response.status === 503) {
      await new Promise((r) => setTimeout(r, 1200));
      response = await executeHttpCall(modelId);
    }

    const latencyMs = Math.max(1, Math.round(performance.now() - start));

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      return {
        provider: 'NEBIUS_TOKEN_FACTORY',
        modelId,
        ok: false,
        schemaValid: false,
        data: null,
        latencyMs,
        promptTokens: null,
        completionTokens: null,
        estimatedCostUsd: null,
        error: `Nebius Token Factory HTTP ${response.status}: ${errBody.slice(0, 160)}`,
      };
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    const rawContent = payload.choices?.[0]?.message?.content ?? '';
    const promptTokens = typeof payload.usage?.prompt_tokens === 'number' ? payload.usage.prompt_tokens : null;
    const completionTokens =
      typeof payload.usage?.completion_tokens === 'number' ? payload.usage.completion_tokens : null;
    const cost = estimateCostUsd(modelId, promptTokens, completionTokens);

    try {
      const jsonStr = extractJsonObject(rawContent);
      const parsedJson = JSON.parse(jsonStr) as unknown;
      const validated = InvestigationSynthesisSchema.safeParse(parsedJson);
      if (!validated.success) {
        return {
          provider: 'NEBIUS_TOKEN_FACTORY',
          modelId,
          ok: false,
          schemaValid: false,
          data: null,
          latencyMs,
          promptTokens,
          completionTokens,
          estimatedCostUsd: cost,
          error: `Zod schema mismatch: ${validated.error.issues[0]?.path.join('.')} ${validated.error.issues[0]?.message}`,
        };
      }

      return {
        provider: 'NEBIUS_TOKEN_FACTORY',
        modelId,
        ok: true,
        schemaValid: true,
        data: validated.data,
        latencyMs,
        promptTokens,
        completionTokens,
        estimatedCostUsd: cost,
      };
    } catch (parseErr) {
      return {
        provider: 'NEBIUS_TOKEN_FACTORY',
        modelId,
        ok: false,
        schemaValid: false,
        data: null,
        latencyMs,
        promptTokens,
        completionTokens,
        estimatedCostUsd: cost,
        error: `Invalid JSON output: ${parseErr instanceof Error ? parseErr.message : 'parse error'}`,
      };
    }
  } catch (err) {
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    const msg = err instanceof Error ? err.message : 'Network error calling Nebius Token Factory';
    return {
      provider: 'NEBIUS_TOKEN_FACTORY',
      modelId,
      ok: false,
      schemaValid: false,
      data: null,
      latencyMs,
      promptTokens: null,
      completionTokens: null,
      estimatedCostUsd: null,
      error: msg.includes('abort') ? `Nebius Token Factory exceeded ${timeoutMs / 1000}s SLA timeout` : msg,
    };
  }
}

export interface ProposedInvestigationForAudit {
  headline: string;
  whatHappened: string;
  whyItHappened: string;
  primaryPropertyId?: string;
  identifiedRootCauses?: string[];
  citedEvidenceRefs?: string[];
  recommendedOpportunityIds?: string[];
  rootCauseNarrative?: string;
  riskChallengeSummary?: string;
  decisionBriefSummary?: string;
}

export interface AuditCallOutcome {
  provider: InferenceProviderMode;
  modelId: string;
  ok: boolean;
  schemaValid: boolean;
  data: ValidatedIndependentAudit | null;
  latencyMs: number;
  promptTokens: number | null;
  completionTokens: number | null;
  estimatedCostUsd: number | null;
  error?: string;
}

export function buildIndependentAuditPrompt(
  groundedFacts: Record<string, unknown>,
  proposedInvestigation: ProposedInvestigationForAudit
): { systemPrompt: string; userPrompt: string } {
  const systemPrompt =
    'You are an independent, skeptical hospitality finance and audit reviewer (NVIDIA Nemotron) for TRM Intelligence. ' +
    'Your job is to audit a proposed investigation written by another AI model (Qwen) against the authoritative deterministic Financial Intelligence Engine facts. ' +
    'You MUST NOT rubber-stamp or blindly agree with the primary model. ' +
    'You MUST NOT recalculate or invent new financial figures, and you MUST NOT approve any operational action—human managers hold sole approval authority. ' +
    'Specifically: (1) challenge the proposed root cause, (2) verify whether every material claim and number in the proposed investigation is actually supported by the deterministic ledger/policy context, ' +
    '(3) flag ANY claim, tax, rate, cause, or euro figure that does NOT appear in the deterministic context inside "unsupportedClaimsDetected" AND mark that claim "UNSUPPORTED" in "evidenceAudit", ' +
    '(4) identify missing evidence and plausible alternative explanations, (5) stress-test each recommended opportunity, and (6) surface risks, contradictions, and confidence gaps. ' +
    'Set auditVerdict to "CHALLENGED_NEEDS_REVIEW" whenever you detect ANY unsupported claim or material gap; use "INSUFFICIENT_EVIDENCE" if core claims lack ledger proof; use "SUPPORTED_WITH_CAVEATS" only when all material claims match the verified facts. ' +
    'Keep every field concise and executive-ready (1-2 sharp sentences per text field, max 4 evidenceAudit items, max 3 missingEvidence items, max 2 alternativeExplanations). ' +
    'Return ONLY a single valid JSON object matching the exact schema requested—no markdown prose outside JSON.';

  const userPrompt = `Audit the proposed AI investigation below strictly against the Verified Deterministic Financial Context.
Return a strict JSON object with these exact keys:
- "auditVerdict": one of "SUPPORTED_WITH_CAVEATS" | "CHALLENGED_NEEDS_REVIEW" | "INSUFFICIENT_EVIDENCE"
- "overallConfidencePct": number between 0 and 100 reflecting evidence sufficiency (lower it if unsupported claims or gaps exist)
- "executiveSummary": string (1-2 crisp sentences summarizing your independent audit verdict for the General Manager)
- "rootCauseChallenge": string (1-3 sentences challenging the proposed root cause, causality assumptions, or scope)
- "evidenceAudit": array of 2-6 objects, each with:
  - "claim": string (concise claim taken from the proposed investigation)
  - "status": one of "VERIFIED" | "PARTIALLY_SUPPORTED" | "UNSUPPORTED"
  - "sourceRef": string or null (exact ledger ref or policy ID from context if supported, or null if unsupported)
  - "note": string (short explanation of why it is verified, partial, or unsupported)
- "unsupportedClaimsDetected": array of strings (0-6 items; list EVERY claim, figure, tax, or assumption in the proposed investigation that is NOT backed by the deterministic context; use [] ONLY if every single claim is strictly verified)
- "missingEvidence": array of 1-5 strings (specific operational or financial records not present in the context that the GM should verify before acting)
- "alternativeExplanations": array of 1-4 strings (plausible competing or contributing causes not ruled out by the ledger snapshot)
- "opportunityChallenges": array of 1-5 objects covering the recommended opportunities from context, each with:
  - "opportunityId": exact ID matching /^OPP-[A-Z]{3}-\\d{3}$/ taken verbatim from topOpportunities
  - "verdict": one of "SOUND" | "CHALLENGED" | "HIGH_RISK"
  - "challenge": string (concise, concrete critique of execution risk, elasticity, or assumption fragility)
- "contradictionsAndGaps": array of 0-5 strings (internal contradictions, omitted property/department nuances, or confidence gaps)

Verified Deterministic Financial Context (Authoritative Source of Truth):
${JSON.stringify(groundedFacts, null, 2)}

Proposed Investigation by Primary Model (Subject Under Audit):
${JSON.stringify(proposedInvestigation, null, 2)}`;

  return { systemPrompt, userPrompt };
}

/**
 * Invokes an NVIDIA Nemotron open model hosted on Nebius Token Factory as an independent AI auditor.
 * Strictly read-only reviewer: never modifies deterministic math, never overwrites primary narrative,
 * never approves actions. Applies timeout, retry on 429/503, response_format fallback, and strict Zod validation.
 */
export async function invokeNemotronIndependentAudit(params: {
  groundedFacts: Record<string, unknown>;
  proposedInvestigation: ProposedInvestigationForAudit;
  modelId?: string;
  timeoutMs?: number;
}): Promise<AuditCallOutcome> {
  const cfg = getNebiusConfig();
  const timeoutMs = params.timeoutMs ?? 28_000;

  if (!cfg.configured) {
    return {
      provider: 'NEBIUS_TOKEN_FACTORY',
      modelId: params.modelId || cfg.auditorModel,
      ok: false,
      schemaValid: false,
      data: null,
      latencyMs: 0,
      promptTokens: null,
      completionTokens: null,
      estimatedCostUsd: null,
      error: 'NEBIUS_API_KEY is not configured in server environment.',
    };
  }

  let modelId = params.modelId || '';
  if (!modelId) {
    const resolved = await resolveActiveNebiusModels();
    if (!resolved.auditorModel) {
      return {
        provider: 'NEBIUS_TOKEN_FACTORY',
        modelId: cfg.auditorModel,
        ok: false,
        schemaValid: false,
        data: null,
        latencyMs: 0,
        promptTokens: null,
        completionTokens: null,
        estimatedCostUsd: null,
        error: 'No NVIDIA Nemotron chat model found in live Nebius Token Factory /v1/models catalog.',
      };
    }
    modelId = resolved.auditorModel;
  }

  const { systemPrompt, userPrompt } = buildIndependentAuditPrompt(
    params.groundedFacts,
    params.proposedInvestigation
  );
  const start = performance.now();

  const executeHttpCall = async (
    targetModel: string,
    opts: { includeResponseFormat: boolean; includeThinkingToggle: boolean }
  ) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const bodyPayload: Record<string, unknown> = {
        model: targetModel,
        temperature: 0.15,
        max_tokens: 2600,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      };
      if (opts.includeResponseFormat) {
        bodyPayload.response_format = { type: 'json_object' };
      }
      if (opts.includeThinkingToggle) {
        bodyPayload.chat_template_kwargs = { enable_thinking: false };
      }
      return await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.NEBIUS_API_KEY!.trim()}`,
        },
        body: JSON.stringify(bodyPayload),
      });
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let callOpts = { includeResponseFormat: true, includeThinkingToggle: true };
    let response = await executeHttpCall(modelId, callOpts);
    if (response.status === 400) {
      const errPreview = await response.text().catch(() => '');
      if (/chat_template_kwargs|enable_thinking|response_format|json_object|unsupported/i.test(errPreview)) {
        callOpts = {
          includeResponseFormat: !/response_format|json_object/i.test(errPreview),
          includeThinkingToggle: !/chat_template_kwargs|enable_thinking/i.test(errPreview),
        };
        response = await executeHttpCall(modelId, callOpts);
      } else {
        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        return {
          provider: 'NEBIUS_TOKEN_FACTORY',
          modelId,
          ok: false,
          schemaValid: false,
          data: null,
          latencyMs,
          promptTokens: null,
          completionTokens: null,
          estimatedCostUsd: null,
          error: `Nebius Token Factory HTTP 400: ${errPreview.slice(0, 180)}`,
        };
      }
    }
    if (response.status === 429 || response.status === 503) {
      await new Promise((r) => setTimeout(r, 1200));
      response = await executeHttpCall(modelId, callOpts);
    }

    const latencyMs = Math.max(1, Math.round(performance.now() - start));

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      return {
        provider: 'NEBIUS_TOKEN_FACTORY',
        modelId,
        ok: false,
        schemaValid: false,
        data: null,
        latencyMs,
        promptTokens: null,
        completionTokens: null,
        estimatedCostUsd: null,
        error: `Nebius Token Factory HTTP ${response.status}: ${errBody.slice(0, 180)}`,
      };
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null; reasoning_content?: string | null } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    const rawContent = payload.choices?.[0]?.message?.content ?? '';
    const promptTokens = typeof payload.usage?.prompt_tokens === 'number' ? payload.usage.prompt_tokens : null;
    const completionTokens =
      typeof payload.usage?.completion_tokens === 'number' ? payload.usage.completion_tokens : null;
    const cost = estimateCostUsd(modelId, promptTokens, completionTokens);

    try {
      const jsonStr = extractJsonObject(rawContent);
      const parsedJson = JSON.parse(jsonStr) as unknown;
      const validated = IndependentAuditSchema.safeParse(parsedJson);
      if (!validated.success) {
        return {
          provider: 'NEBIUS_TOKEN_FACTORY',
          modelId,
          ok: false,
          schemaValid: false,
          data: null,
          latencyMs,
          promptTokens,
          completionTokens,
          estimatedCostUsd: cost,
          error: `Audit Zod schema mismatch: ${validated.error.issues[0]?.path.join('.')} ${validated.error.issues[0]?.message}`,
        };
      }

      return {
        provider: 'NEBIUS_TOKEN_FACTORY',
        modelId,
        ok: true,
        schemaValid: true,
        data: validated.data,
        latencyMs,
        promptTokens,
        completionTokens,
        estimatedCostUsd: cost,
      };
    } catch (parseErr) {
      return {
        provider: 'NEBIUS_TOKEN_FACTORY',
        modelId,
        ok: false,
        schemaValid: false,
        data: null,
        latencyMs,
        promptTokens,
        completionTokens,
        estimatedCostUsd: cost,
        error: `Invalid audit JSON output: ${parseErr instanceof Error ? parseErr.message : 'parse error'}`,
      };
    }
  } catch (err) {
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    const msg = err instanceof Error ? err.message : 'Network error calling Nemotron auditor on Nebius';
    return {
      provider: 'NEBIUS_TOKEN_FACTORY',
      modelId,
      ok: false,
      schemaValid: false,
      data: null,
      latencyMs,
      promptTokens: null,
      completionTokens: null,
      estimatedCostUsd: null,
      error: msg.includes('abort') ? `Nemotron auditor exceeded ${timeoutMs / 1000}s SLA timeout` : msg,
    };
  }
}

/**
 * Closed cloud model baseline (Gemini 4 Hydrogen) using the exact same prompt & Zod validator
 * so benchmark comparisons are strictly apples-to-apples.
 */
export async function invokeGeminiBaselineModel(params: {
  groundedFacts: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<ModelCallOutcome> {
  const modelId = 'gemini-4-hydrogen';
  const timeoutMs = params.timeoutMs ?? 20_000;
  const start = performance.now();

  if (!isGeminiConfigured()) {
    return {
      provider: 'GEMINI_BASELINE',
      modelId,
      ok: false,
      schemaValid: false,
      data: null,
      latencyMs: 0,
      promptTokens: null,
      completionTokens: null,
      estimatedCostUsd: null,
      error: 'GEMINI_API_KEY is not configured in server environment.',
    };
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const { systemPrompt, userPrompt } = buildGroundedInvestigationPrompt(params.groundedFacts);

  const attemptCall = async () =>
    Promise.race([
      ai.models.generateContent({
        model: modelId,
        contents: userPrompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              whatHappened: { type: Type.STRING },
              whyItHappened: { type: Type.STRING },
              primaryPropertyId: {
                type: Type.STRING,
                enum: ['PROP-BER', 'PROP-MUC', 'PROP-ZRH', 'PROP-VIE', 'PROP-AMS'],
              },
              identifiedRootCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
              citedEvidenceRefs: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendedOpportunityIds: { type: Type.ARRAY, items: { type: Type.STRING } },
              supervisorFraming: { type: Type.STRING },
              rootCauseNarrative: { type: Type.STRING },
              riskChallengeSummary: { type: Type.STRING },
              decisionBriefSummary: { type: Type.STRING },
            },
            required: [
              'headline',
              'whatHappened',
              'whyItHappened',
              'primaryPropertyId',
              'identifiedRootCauses',
              'citedEvidenceRefs',
              'recommendedOpportunityIds',
              'supervisorFraming',
              'rootCauseNarrative',
              'riskChallengeSummary',
              'decisionBriefSummary',
            ],
          },
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Gemini baseline exceeded ${timeoutMs / 1000}s SLA timeout`)), timeoutMs)
      ),
    ]);

  try {
    let response;
    try {
      response = await attemptCall();
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message : '';
      if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429')) {
        await new Promise((r) => setTimeout(r, 1200));
        response = await attemptCall();
      } else {
        throw firstErr;
      }
    }

    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    const usage = response.usageMetadata;
    const promptTokens = typeof usage?.promptTokenCount === 'number' ? usage.promptTokenCount : null;
    const completionTokens = typeof usage?.candidatesTokenCount === 'number' ? usage.candidatesTokenCount : null;
    const cost = estimateCostUsd(modelId, promptTokens, completionTokens);

    const raw = response.text?.trim() || '';
    const parsedJson = JSON.parse(extractJsonObject(raw)) as unknown;
    const validated = InvestigationSynthesisSchema.safeParse(parsedJson);

    if (!validated.success) {
      return {
        provider: 'GEMINI_BASELINE',
        modelId,
        ok: false,
        schemaValid: false,
        data: null,
        latencyMs,
        promptTokens,
        completionTokens,
        estimatedCostUsd: cost,
        error: `Zod schema mismatch: ${validated.error.issues[0]?.message}`,
      };
    }

    return {
      provider: 'GEMINI_BASELINE',
      modelId,
      ok: true,
      schemaValid: true,
      data: validated.data,
      latencyMs,
      promptTokens,
      completionTokens,
      estimatedCostUsd: cost,
    };
  } catch (err) {
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    return {
      provider: 'GEMINI_BASELINE',
      modelId,
      ok: false,
      schemaValid: false,
      data: null,
      latencyMs,
      promptTokens: null,
      completionTokens: null,
      estimatedCostUsd: null,
      error: err instanceof Error ? err.message : 'Unknown Gemini API error',
    };
  }
}
