import { z } from "zod";
import { NextRequest } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { verifyIdTokenFromHeader } from "@/lib/auth/verify-id-token";
import {
  assertConversationOwner,
  createConversation,
  touchConversation
} from "@/lib/db/repositories/conversations";
import {
  hasDuplicateClientMessageId,
  listRecentMessages,
  saveMessage
} from "@/lib/db/repositories/messages";
import { saveUsageLog } from "@/lib/db/repositories/usage-logs";
import { AppError, jsonError } from "@/lib/utils/errors";
import { logger } from "@/lib/utils/logger";
import { streamAiResponse } from "@/lib/ai/chat";
import { toSseEvent } from "@/lib/sse/events";
import {
  isDirectAnswerRequest,
  normalizeHintLevel,
  safetyRedirectMessage,
  shouldBlockUnsafeContent
} from "@/lib/domain/tutor-policy";
import { AssistantModel } from "@/types/api";
import { captureServerException } from "@/lib/observability/sentry-lite";

export const runtime = "nodejs";

const chatRequestSchema = z
  .object({
    conversationId: z.string().nullish(),
    message: z.string().min(1),
    clientMessageId: z.string().min(1),
    metadata: z
      .object({
        source: z.literal("web"),
        clientVersion: z.string().optional(),
        hintLevel: z.number().int().min(1).max(5).optional(),
        model: z.enum(["gpt", "gemini"]).optional()
      })
      .optional()
  })
  .strict();

const encoder = new TextEncoder();

export async function POST(req: NextRequest) {
  try {
    const uid = await verifyIdTokenFromHeader(req.headers.get("authorization"));
    const parseResult = chatRequestSchema.safeParse(await req.json());

    if (!parseResult.success) {
      return jsonError(400, "VALIDATION_ERROR", "Invalid request body");
    }

    const body = parseResult.data;
    const conversationId = body.conversationId ?? (await createConversation(uid));

    if (body.conversationId) {
      try {
        await assertConversationOwner(conversationId, uid);
      } catch {
        return jsonError(404, "INTERNAL_ERROR", "Conversation not found");
      }
    }

    const isDuplicate = await hasDuplicateClientMessageId(conversationId, body.clientMessageId);

    if (isDuplicate) {
      return jsonError(400, "VALIDATION_ERROR", "Duplicate clientMessageId");
    }

    const history = await listRecentMessages(conversationId, 20);
    await saveMessage({
      conversationId,
      role: "user",
      content: body.message,
      clientMessageId: body.clientMessageId
    });
    await touchConversation(conversationId);

    const messageId = crypto.randomUUID();
    const startedAt = Date.now();
    let finalAssistantContent = "";
    const unsafeContent = shouldBlockUnsafeContent(body.message);
    const hintLevel = normalizeHintLevel(body.metadata?.hintLevel);
    const selectedModel: AssistantModel = body.metadata?.model ?? "gpt";
    const directAnswerRequested = isDirectAnswerRequest(body.message);

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const push = (event: string, payload: object) => controller.enqueue(encoder.encode(toSseEvent(event, payload)));

        (async () => {
          try {
            if (unsafeContent) {
              finalAssistantContent = safetyRedirectMessage();

              push("final", {
                conversationId,
                messageId,
                content: finalAssistantContent
              });

              await saveMessage({
                conversationId,
                messageId,
                role: "assistant",
                content: finalAssistantContent,
                clientMessageId: null
              });
              await touchConversation(conversationId, Timestamp.now());
              controller.close();
              return;
            }

            const usage = await streamAiResponse(
              {
                message: body.message,
                history,
                hintLevel,
                directAnswerRequested,
                model: selectedModel
              },
              {
                onDelta(content) {
                  if (!content) {
                    return;
                  }

                  push("delta", {
                    conversationId,
                    messageId,
                    content
                  });
                },
                onFinal(content) {
                  finalAssistantContent = content;
                  push("final", {
                    conversationId,
                    messageId,
                    content
                  });
                }
              }
            );

            const latencyMs = Date.now() - startedAt;

            await saveMessage({
              conversationId,
              messageId,
              role: "assistant",
              content: finalAssistantContent,
              clientMessageId: null
            });

            await saveUsageLog({
              conversationId,
              model: usage.model,
              inputTokens: usage.inputTokens,
              outputTokens: usage.outputTokens,
              totalTokens: usage.totalTokens,
              estimatedCostUsd: usage.estimatedCostUsd,
              latencyMs
            });

            await touchConversation(conversationId, Timestamp.now());

            push("usage", {
              conversationId,
              messageId,
              model: usage.model,
              inputTokens: usage.inputTokens,
              outputTokens: usage.outputTokens,
              totalTokens: usage.totalTokens,
              estimatedCostUsd: usage.estimatedCostUsd,
              latencyMs
            });

            controller.close();
          } catch (error) {
            logger.error("chat_stream_failed", {
              conversationId,
              messageId,
              error: error instanceof Error ? error.message : String(error)
            });
            await captureServerException(error, {
              route: "/api/chat",
              conversationId,
              messageId
            });

            push("error", {
              conversationId,
              messageId,
              code: "OPENAI_ERROR",
              message: "Failed to stream AI response"
            });

            controller.close();
          }
        })();
      }
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive"
      }
    });
  } catch (error) {
    await captureServerException(error, { route: "/api/chat" });
    if (error instanceof AppError) {
      return jsonError(error.status, error.code, error.message);
    }

    return jsonError(500, "INTERNAL_ERROR", "Unexpected server error");
  }
}
