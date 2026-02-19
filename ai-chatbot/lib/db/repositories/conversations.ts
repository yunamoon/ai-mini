import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/db/admin";

const COLLECTION = "conversations";

export async function createConversation(ownerUid: string, title = "New Conversation") {
  const ref = adminDb.collection(COLLECTION).doc();
  const now = Timestamp.now();

  await ref.set({
    id: ref.id,
    ownerUid,
    title,
    createdAt: now,
    updatedAt: now,
    lastMessageAt: null
  });

  return ref.id;
}

export async function getConversationById(conversationId: string) {
  const snap = await adminDb.collection(COLLECTION).doc(conversationId).get();
  return snap.exists ? snap.data() : null;
}

export async function listConversations(ownerUid: string) {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("ownerUid", "==", ownerUid)
    .orderBy("updatedAt", "desc")
    .get();

  return snap.docs.map((doc) => doc.data());
}

export async function touchConversation(conversationId: string, lastMessageAt: Timestamp | null = null) {
  await adminDb
    .collection(COLLECTION)
    .doc(conversationId)
    .update({
      updatedAt: Timestamp.now(),
      ...(lastMessageAt ? { lastMessageAt } : {})
    });
}

export async function assertConversationOwner(conversationId: string, ownerUid: string): Promise<void> {
  const data = await getConversationById(conversationId);

  if (!data || data.ownerUid !== ownerUid) {
    throw new Error("FORBIDDEN_OR_NOT_FOUND");
  }
}

export async function deleteConversationCascade(conversationId: string) {
  const conversationRef = adminDb.collection(COLLECTION).doc(conversationId);
  const messagesRef = conversationRef.collection("messages");
  const usageLogsRef = conversationRef.collection("usageLogs");

  const [messages, usageLogs] = await Promise.all([messagesRef.get(), usageLogsRef.get()]);

  const batch = adminDb.batch();

  messages.docs.forEach((doc) => batch.delete(doc.ref));
  usageLogs.docs.forEach((doc) => batch.delete(doc.ref));
  batch.delete(conversationRef);

  await batch.commit();
}
