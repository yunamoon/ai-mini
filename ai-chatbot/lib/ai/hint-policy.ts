export type HintLevel = 1 | 2 | 3 | 4 | 5;

export function buildHintLevelInstruction(hintLevel: HintLevel, directAnswerRequested: boolean): string {
  if (directAnswerRequested || hintLevel === 5) {
    return "User requested final answer level. You may provide complete answer and final code.";
  }

  const levelMap: Record<Exclude<HintLevel, 5>, string> = {
    1: "Provide only direction hint. Do not include algorithm detail or final code.",
    2: "Provide concept hint with minimal theory. No full logic or final code.",
    3: "Provide logic hint with step flow. No complete code.",
    4: "Provide code-level hint with partial snippets only. Do not provide full final code."
  };

  return levelMap[hintLevel as Exclude<HintLevel, 5>];
}
