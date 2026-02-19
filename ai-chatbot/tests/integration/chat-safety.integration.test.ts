import { shouldBlockUnsafeContent, safetyRedirectMessage } from "@/lib/domain/tutor-policy";
import { toSseEvent } from "@/lib/sse/events";

describe("chat safety integration", () => {
  test("unsafe message is redirected to safe coding context", () => {
    const input = "마약 관련 질문";
    expect(shouldBlockUnsafeContent(input)).toBe(true);

    const event = toSseEvent("final", {
      conversationId: "c1",
      messageId: "m1",
      content: safetyRedirectMessage()
    });

    expect(event).toContain('event: final');
    expect(event).toContain("지원할 수 없습니다");
  });
});
