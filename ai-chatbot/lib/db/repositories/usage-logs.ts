import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/db/admin";

export type UsageLogInput = {
  conversationId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
};

export async function saveUsageLog(input: UsageLogInput) {
  const ref = adminDb
    .collection("conversations")
    .doc(input.conversationId)
    .collection("usageLogs")
    .doc();

  await ref.set({
    id: ref.id,
    model: input.model,
    inputTokens: input.inputTokens,
    outputTokens: input.outputTokens,
    totalTokens: input.totalTokens,
    estimatedCostUsd: input.estimatedCostUsd,
    latencyMs: input.latencyMs,
    createdAt: Timestamp.now()
  });

  return ref.id;
}
