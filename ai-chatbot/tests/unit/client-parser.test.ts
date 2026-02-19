import { parseSseChunkBuffer } from "@/lib/sse/client-parser";

describe("client sse parser", () => {
  test("parses complete events and keeps rest", () => {
    const input =
      `event: delta\ndata: {"content":"a"}\n\n` +
      `event: final\ndata: {"content":"abc"}\n\n` +
      `event: delta\ndata: {"content"`;

    const parsed = parseSseChunkBuffer(input);

    expect(parsed.events).toHaveLength(2);
    expect(parsed.events[0].event).toBe("delta");
    expect(parsed.events[1].event).toBe("final");
    expect(parsed.rest).toContain("event: delta");
  });

  test("ignores malformed json event", () => {
    const parsed = parseSseChunkBuffer(`event: delta\ndata: {oops}\n\n`);
    expect(parsed.events).toHaveLength(0);
  });
});
