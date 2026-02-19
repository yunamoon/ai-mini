import { adminAuth } from "@/lib/db/admin";
import { AppError } from "@/lib/utils/errors";

export async function verifyIdTokenFromHeader(authorizationHeader: string | null): Promise<string> {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    throw new AppError(401, "AUTH_ERROR", "Missing or invalid Authorization header");
  }

  const token = authorizationHeader.slice("Bearer ".length).trim();

  if (!token) {
    throw new AppError(401, "AUTH_ERROR", "Missing Firebase ID token");
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return decoded.uid;
  } catch {
    throw new AppError(401, "AUTH_ERROR", "Invalid Firebase ID token");
  }
}
