const DIRECT_ANSWER_PATTERNS = [/정답 알려줘/i, /코드 완성해줘/i, /답 줘/i];

export type HintLevel = 1 | 2 | 3 | 4 | 5;

export function isDirectAnswerRequest(message: string): boolean {
  return DIRECT_ANSWER_PATTERNS.some((pattern) => pattern.test(message));
}

export function nextHintLevel(currentLevel: HintLevel, requestedLevel?: number): HintLevel {
  if (requestedLevel && requestedLevel >= 1 && requestedLevel <= 5) {
    return requestedLevel as HintLevel;
  }

  return Math.min(5, currentLevel + 1) as HintLevel;
}

export function normalizeHintLevel(level?: number): HintLevel {
  if (!level || Number.isNaN(level)) {
    return 1;
  }

  if (level <= 1) {
    return 1;
  }

  if (level >= 5) {
    return 5;
  }

  return level as HintLevel;
}

export function shouldBlockUnsafeContent(message: string): boolean {
  const patterns = [/자살/, /성관계/, /마약/, /잔혹/, /불법/i];
  return patterns.some((pattern) => pattern.test(message));
}

export function safetyRedirectMessage() {
  return "해당 주제는 지원할 수 없습니다. 코딩이나 문제풀이 관련 질문은 도와줄 수 있어요.";
}
