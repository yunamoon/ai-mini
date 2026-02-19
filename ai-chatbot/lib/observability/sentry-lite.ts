type SentryContext = Record<string, unknown>;

type ParsedDsn = {
  protocol: string;
  host: string;
  projectId: string;
  publicKey: string;
};

function parseDsn(dsn: string): ParsedDsn | null {
  try {
    const url = new URL(dsn);
    const projectId = url.pathname.replace(/^\//, "");
    const publicKey = url.username;

    if (!projectId || !publicKey) {
      return null;
    }

    return {
      protocol: url.protocol,
      host: url.host,
      projectId,
      publicKey
    };
  } catch {
    return null;
  }
}

function randomEventId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

async function sendSentryEvent(dsn: string, payload: Record<string, unknown>) {
  const parsed = parseDsn(dsn);
  if (!parsed) {
    return;
  }

  const endpoint = `${parsed.protocol}//${parsed.host}/api/${parsed.projectId}/envelope/`;
  const eventId = randomEventId();

  const header = {
    event_id: eventId,
    sent_at: new Date().toISOString(),
    dsn
  };

  const itemHeader = { type: "event" };

  const envelope = `${JSON.stringify(header)}\n${JSON.stringify(itemHeader)}\n${JSON.stringify({
    event_id: eventId,
    level: "error",
    platform: "javascript",
    ...payload
  })}`;

  await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-sentry-envelope"
    },
    body: envelope
  }).catch(() => undefined);
}

function normalizeError(error: unknown): { message: string; stack?: string } {
  if (error instanceof Error) {
    return { message: error.message, stack: error.stack };
  }

  return { message: String(error) };
}

export async function captureServerException(error: unknown, context: SentryContext = {}) {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) {
    return;
  }

  const normalized = normalizeError(error);

  await sendSentryEvent(dsn, {
    timestamp: Date.now() / 1000,
    server_name: "my-dev-assistant",
    message: normalized.message,
    exception: {
      values: [
        {
          type: "Error",
          value: normalized.message,
          stacktrace: normalized.stack ? { frames: [] } : undefined
        }
      ]
    },
    extra: context,
    tags: {
      runtime: "nodejs"
    }
  });
}

export async function captureClientException(error: unknown, context: SentryContext = {}) {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) {
    return;
  }

  const normalized = normalizeError(error);

  await sendSentryEvent(dsn, {
    timestamp: Date.now() / 1000,
    message: normalized.message,
    exception: {
      values: [
        {
          type: "Error",
          value: normalized.message,
          stacktrace: normalized.stack ? { frames: [] } : undefined
        }
      ]
    },
    extra: context,
    tags: {
      runtime: "browser"
    }
  });
}
