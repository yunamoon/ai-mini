export type AssistantModelKey = "gpt" | "gemini";

const DEFAULT_MODEL_MAP: Record<AssistantModelKey, string> = {
  gpt: process.env.OPENAI_MODEL_GPT || "gpt-4o",
  gemini: process.env.OPENAI_MODEL_GEMINI_ALIAS || "gpt-4o-mini"
};

const MODEL_COST_PER_1K: Record<AssistantModelKey, { input: number; output: number }> = {
  gpt: { input: 0.005, output: 0.015 },
  gemini: { input: 0.00015, output: 0.0006 }
};

export function resolveModel(model: AssistantModelKey): string {
  return DEFAULT_MODEL_MAP[model];
}

export function estimateModelCostUsd(model: AssistantModelKey, inputTokens: number, outputTokens: number): number {
  const pricing = MODEL_COST_PER_1K[model];
  return Number(((inputTokens / 1000) * pricing.input + (outputTokens / 1000) * pricing.output).toFixed(6));
}
