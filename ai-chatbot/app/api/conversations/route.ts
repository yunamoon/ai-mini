import { NextRequest, NextResponse } from "next/server";
import { verifyIdTokenFromHeader } from "@/lib/auth/verify-id-token";
import { createConversation, listConversations } from "@/lib/db/repositories/conversations";
import { AppError, jsonError } from "@/lib/utils/errors";
import { captureServerException } from "@/lib/observability/sentry-lite";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const uid = await verifyIdTokenFromHeader(req.headers.get("authorization"));
    const conversations = await listConversations(uid);

    return NextResponse.json({
      conversations: conversations.map((item) => ({
        id: item.id,
        title: item.title,
        createdAt: item.createdAt.toDate().toISOString(),
        updatedAt: item.updatedAt.toDate().toISOString()
      }))
    });
  } catch (error) {
    await captureServerException(error, { route: "/api/conversations", method: "GET" });

    if (error instanceof AppError) {
      return jsonError(error.status, error.code, error.message);
    }

    return jsonError(500, "INTERNAL_ERROR", "Unexpected server error");
  }
}

export async function POST(req: NextRequest) {
  try {
    const uid = await verifyIdTokenFromHeader(req.headers.get("authorization"));
    const body = (await req.json()) as { title?: string | null };

    const conversationId = await createConversation(uid, body.title?.trim() || "New Conversation");

    return NextResponse.json(
      {
        id: conversationId,
        title: body.title?.trim() || "New Conversation",
        createdAt: new Date().toISOString()
      },
      { status: 200 }
    );
  } catch (error) {
    await captureServerException(error, { route: "/api/conversations", method: "POST" });

    if (error instanceof AppError) {
      return jsonError(error.status, error.code, error.message);
    }

    return jsonError(500, "INTERNAL_ERROR", "Unexpected server error");
  }
}
