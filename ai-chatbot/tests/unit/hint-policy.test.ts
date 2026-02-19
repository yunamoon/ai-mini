import { buildHintLevelInstruction } from "@/lib/ai/hint-policy";

describe("hint-policy", () => {
  test("level 1 blocks code detail", () => {
    expect(buildHintLevelInstruction(1, false)).toContain("direction hint");
  });

  test("level 5 allows final answer", () => {
    expect(buildHintLevelInstruction(5, false)).toContain("complete answer");
  });

  test("direct answer request allows final answer regardless of level", () => {
    expect(buildHintLevelInstruction(1, true)).toContain("complete answer");
  });
});
