import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/db/admin";

export async function saveMessage(params: {
  conversationId: string;
  messageId?: string;
  role: "user" | "assistant";
  content: string;
  clientMessageId: string | null;
}) {
  const collection = adminDb.collection("conversations").doc(params.conversationId).collection("messages");
  const ref = params.messageId ? collection.doc(params.messageId) : collection.doc();

  await ref.set({
    id: ref.id,
    role: params.role,
    content: params.content,
    clientMessageId: params.clientMessageId,
    createdAt: Timestamp.now()
  });

  return ref.id;
}

export async function hasDuplicateClientMessageId(conversationId: string, clientMessageId: string) {
  const snap = await adminDb
    .collection("conversations")
    .doc(conversationId)
    .collection("messages")
    .where("clientMessageId", "==", clientMessageId)
    .limit(1)
    .get();

  return !snap.empty;
}

export async function listRecentMessages(
  conversationId: string,
  limit = 20
): Promise<Array<{ role: "user" | "assistant"; content: string }>> {
  const snap = await adminDb
    .collection("conversations")
    .doc(conversationId)
    .collection("messages")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snap.docs
    .map((doc) => doc.data() as { role: "user" | "assistant"; content: string })
    .reverse();
}
