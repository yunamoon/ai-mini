export type DeltaEvent = {
  conversationId: string;
  messageId: string;
  content: string;
};

export type FinalEvent = {
  conversationId: string;
  messageId: string;
  content: string;
};

export type UsageEvent = {
  conversationId: string;
  messageId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
};

export type ErrorEvent = {
  conversationId: string;
  messageId: string;
  code: "OPENAI_ERROR" | "INTERNAL_ERROR";
  message: string;
};

export function toSseEvent(event: string, payload: object) {
  return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}
