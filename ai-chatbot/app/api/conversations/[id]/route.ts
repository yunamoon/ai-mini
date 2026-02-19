import { NextRequest, NextResponse } from "next/server";
import { verifyIdTokenFromHeader } from "@/lib/auth/verify-id-token";
import { assertConversationOwner, deleteConversationCascade } from "@/lib/db/repositories/conversations";
import { AppError, jsonError } from "@/lib/utils/errors";
import { captureServerException } from "@/lib/observability/sentry-lite";

export const runtime = "nodejs";

export async function DELETE(req: NextRequest, context: { params: { id: string } }) {
  try {
    const uid = await verifyIdTokenFromHeader(req.headers.get("authorization"));
    const conversationId = context.params.id;

    await assertConversationOwner(conversationId, uid);
    await deleteConversationCascade(conversationId);

    return NextResponse.json({ success: true });
  } catch (error) {
    await captureServerException(error, {
      route: "/api/conversations/:id",
      method: "DELETE",
      conversationId: context.params.id
    });

    if (error instanceof AppError) {
      return jsonError(error.status, error.code, error.message);
    }

    if (error instanceof Error && error.message === "FORBIDDEN_OR_NOT_FOUND") {
      return jsonError(404, "INTERNAL_ERROR", "Conversation not found");
    }

    return jsonError(500, "INTERNAL_ERROR", "Unexpected server error");
  }
}
