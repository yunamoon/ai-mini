# Domain Model

## 1. 문서 목적

본 문서는 학습형 코딩 어시스턴트의 핵심 도메인 개념과 상태 전이를 정의한다.

---

## 2. 핵심 엔티티

### 2.1 LearnerProfile

- `estimatedLevel`: beginner | intermediate | advanced
- `preferredLanguage`: string
- `hintToleranceLevel`: 1~5
- `historySummary`: 최근 학습 패턴 요약

### 2.2 ProblemSession

- `sessionId`
- `conversationId`
- `problemStatement`
- `constraints`
- `currentAttempt`
- `mode`: solving | correction | concept | qa
- `status`: active | blocked | solved | archived

### 2.3 HintProgress

- `currentLevel`: 1~5
- `deliveredHints`: 힌트 이력
- `isAnswerUnlocked`: boolean

규칙:
- 요청 레벨 초과 힌트 금지
- 이전 힌트 반복 금지

### 2.4 CodeReviewItem

- `category`: syntax | logic | complexity | edge_case
- `location`: line/segment
- `before`
- `after`
- `reasonOneLine`

### 2.5 SafetyGuardDecision

- `riskType`: sexual | violence | self_harm | drugs | illegal | child_unsafe
- `action`: block_and_redirect
- `safeMessage`

---

## 3. 도메인 규칙

1. 기본 응답은 mentor mode
2. 정답은 명시 요청 시에만 공개
3. 코드 교정은 최소 수정 diff만 허용
4. 사용자 목표는 문제 해결 + 학습 향상
5. 안전 위반 요청은 차단 후 코딩 주제로 전환

---

## 4. 모드 전이

- `solving -> correction`: 사용자 코드 제시 시
- `solving -> concept`: 개념 질문 시
- `solving -> qa`: 일반 질문 시
- `any -> solving`: 문제 풀이 맥락 복귀 시

---

## 5. 이벤트

- `UserAskedHint(level?)`
- `UserAskedAnswerDirectly`
- `UserSubmittedCode`
- `UserAskedConcept`
- `SafetyKeywordDetected`

---

## 6. 관련 문서

- PRD: `docs/02_prd/00_product-requirements.md`
- UX: `docs/05_ux/00_copilot-ux.md`
- Convention: `docs/04_convention/00_response-conventions.md`
