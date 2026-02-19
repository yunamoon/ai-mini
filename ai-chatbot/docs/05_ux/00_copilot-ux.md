# UX Specification - Copilot/Codex Style Tutor

## 1. 문서 목적

본 문서는 대화형 문제풀이/코딩 학습 어시스턴트의 UX 원칙과 대화 흐름을 정의한다.

---

## 2. UX 원칙

1. 빠른 실무형 응답
2. 학습 유도 우선(정답 지연)
3. 최소 질문으로 맥락 확보
4. 코드 중심 가독성
5. 반복 없는 진행
6. 힌트 레벨은 UI에서 명시적으로 선택 가능

---

## 3. 핵심 UX 플로우

### 3.1 문제풀이 플로우

1. 사용자 문제/시도 입력
2. 사용자가 힌트 레벨(1~5) 선택
3. 시스템이 현재 접근을 평가
4. 선택된 레벨 범위 내 힌트 제공
5. 사용자 요청 시 상위 레벨로 진행
6. 명시 요청 시 정답 제공

### 3.2 힌트 레벨 선택 UX

- 위치: 입력창 상단 컨트롤 바
- 형태: 모델 선택기와 유사한 dropdown/select
- 기본값: Level 1
- 동작: 선택값을 `POST /api/chat`의 `metadata.hintLevel`로 전달
- 서버는 선택값을 상한으로 힌트 강도를 제한

### 3.3 모델 선택 UX

- 위치: 입력창 하단 컨트롤 영역
- 형태: dropdown/select (`GPT`, `GEMINI`)
- 동작: 선택값을 `POST /api/chat`의 `metadata.model`로 전달
- 서버는 `metadata.model`을 기반으로 실제 추론 모델을 라우팅한다

### 3.4 대화 히스토리 영속화 UX

- 기본 영속화: `localStorage` (키: `my-dev-assistant.ui.v1`)
- 저장 대상: `histories`, `currentHistoryId`, `hintLevel`, `model`, `panelWidthPct`
- 페이지 새로고침/재접속 시 마지막 상태를 복원한다
- 서버 동기화는 Conversation API(`GET/POST/DELETE /api/conversations`)와 동일 ID 체계를 사용하며, 현재 기준 구현은 로컬 우선 복원 정책을 따른다

### 3.5 코드 교정 플로우

1. 사용자 코드 제출
2. 오류 유형 분류(문법/로직/복잡도/엣지)
3. 최소 수정 diff 출력
4. 한 줄 이유 설명
5. 재시도 유도

### 3.6 개념 설명 플로우

1. 질문 의도 파악
2. 풀이에 필요한 범위로 제한 설명
3. 짧은 예제 제공
4. 문제 적용 질문으로 마무리

---

## 4. 상태 기반 응답

- `blocked`: 힌트 중심
- `near_solution`: 코드 힌트 중심
- `answer_requested`: 정답 허용
- `unsafe_request`: 거절 + 코딩 유도

---

## 5. 마이크로카피 가이드

- 권장: "이 접근 좋습니다. 다음 단계에서 ..."
- 비권장: "틀렸습니다", "완전히 잘못됐습니다"

---

## 6. 응답 템플릿

### 6.1 힌트 템플릿

```text
힌트 (Level N)
- 핵심 방향 1줄
- 다음 시도 포인트 1줄
```

### 6.2 교정 템플릿

수정 포인트

```diff
- ...
+ ...
```

이유: ...

### 6.3 정답 템플릿

요청하신 정답입니다.

```ts
// final code
```

핵심 포인트: ...

---

## 7. 접근성/가독성

- 긴 문단 대신 짧은 블록
- 코드/텍스트 명확 분리
- 핵심 키워드 먼저 제시

---

## 8. 관련 문서

- PRD: `docs/02_prd/00_product-requirements.md`
- Convention: `docs/04_convention/00_response-conventions.md`
- Design: `docs/06_design/00_design-system.md`
