export type ParsedSseEvent = {
  event: string;
  data: Record<string, unknown>;
};

export function parseSseChunkBuffer(input: string): {
  events: ParsedSseEvent[];
  rest: string;
} {
  const chunks = input.split("\n\n");
  const rest = chunks.pop() ?? "";
  const events: ParsedSseEvent[] = [];

  for (const chunk of chunks) {
    const lines = chunk.split("\n");
    const eventLine = lines.find((line) => line.startsWith("event: "));
    const dataLine = lines.find((line) => line.startsWith("data: "));

    if (!eventLine || !dataLine) {
      continue;
    }

    const event = eventLine.slice("event: ".length).trim();
    const rawData = dataLine.slice("data: ".length).trim();

    try {
      const data = JSON.parse(rawData) as Record<string, unknown>;
      events.push({ event, data });
    } catch {
      // Ignore malformed events and continue processing stream.
    }
  }

  return { events, rest };
}
