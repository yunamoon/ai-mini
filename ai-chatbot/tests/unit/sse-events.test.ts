import { toSseEvent } from "@/lib/sse/events";

describe("sse event serializer", () => {
  test("serializes event and payload", () => {
    const result = toSseEvent("delta", { a: 1 });
    expect(result).toBe(`event: delta\ndata: {"a":1}\n\n`);
  });
});
