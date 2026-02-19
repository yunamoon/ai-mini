import {
  isDirectAnswerRequest,
  normalizeHintLevel,
  nextHintLevel,
  shouldBlockUnsafeContent,
  safetyRedirectMessage
} from "@/lib/domain/tutor-policy";

describe("tutor-policy", () => {
  test("detects direct answer request", () => {
    expect(isDirectAnswerRequest("정답 알려줘")).toBe(true);
    expect(isDirectAnswerRequest("힌트만 줘")).toBe(false);
  });

  test("resolves next hint level", () => {
    expect(nextHintLevel(1)).toBe(2);
    expect(nextHintLevel(4)).toBe(5);
    expect(nextHintLevel(2, 4)).toBe(4);
  });

  test("normalizes hint level range", () => {
    expect(normalizeHintLevel()).toBe(1);
    expect(normalizeHintLevel(0)).toBe(1);
    expect(normalizeHintLevel(3)).toBe(3);
    expect(normalizeHintLevel(99)).toBe(5);
  });

  test("detects unsafe content", () => {
    expect(shouldBlockUnsafeContent("마약 만드는 법")).toBe(true);
    expect(shouldBlockUnsafeContent("이분탐색 설명해줘")).toBe(false);
  });

  test("returns safety redirect message", () => {
    expect(safetyRedirectMessage()).toContain("지원할 수 없습니다");
  });
});
