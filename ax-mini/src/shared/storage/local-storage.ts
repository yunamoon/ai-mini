import type { PersistEnvelope } from "@/shared/types/todo";

export const storageAdapter = {
  read<T>(key: string): PersistEnvelope<T> | null {
    if (typeof window === "undefined") {
      return null;
    }

    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        return null;
      }

      const parsed = JSON.parse(raw) as PersistEnvelope<T>;
      if (!parsed || typeof parsed !== "object" || typeof parsed.version !== "number") {
        return null;
      }

      return parsed;
    } catch {
      return null;
    }
  },

  write<T>(key: string, payload: PersistEnvelope<T>): void {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(payload));
    } catch {
      // Quota/unavailable storage는 런타임 UI에서 핸들링한다.
    }
  },

  remove(key: string): void {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.removeItem(key);
  }
};
