# AI Integration Architecture

## 1. 문서 목적

본 문서는 **My Dev Assistant 프로젝트에서 AI(OpenAI)와의 연동 방식에 대한 단일 규격(Single Source of Truth)** 을 정의한다.

- AI 호출 방식
- 모델 선택 기준
- 프롬프트 구조
- 컨텍스트 구성 전략
- 스트리밍 및 비용 관리 원칙

AI 에이전트 및 서버 구현은 본 문서에 정의된 방식만을 따른다.

---

## 2. AI 연동 개요

### 2.1 사용 API

- OpenAI Responses API
- 스트리밍 모드 사용 (`stream = true`)
- 단일 응답 생성 모델

### 2.2 기본 모델 전략

- 기본 모델: `gpt-4o`
- 비용/지연 최적화가 필요한 경우: `gpt-4o-mini` 계열 사용 가능

모델 변경은 서버에서만 결정하며, 클라이언트 또는 프롬프트에서 직접 제어하지 않는다.

---

## 3. 호출 책임 분리

### 3.1 서버 책임 (필수)

- OpenAI API 호출
- 모델 선택
- 프롬프트 구성
- 컨텍스트 조합
- 스트리밍 변환(SSE)
- 사용량(usage) 수집 및 저장

### 3.2 클라이언트 역할

- 사용자 입력 전달
- 스트리밍 결과 수신
- UI 렌더링

클라이언트는 AI 호출 구조를 알 필요가 없다.

---

## 4. 프롬프트 아키텍처 (중요)

### 4.1 프롬프트 구성 원칙

프롬프트는 명확히 역할별로 분리한다.

1. System Prompt
2. Conversation Context
3. User Message

### 4.2 System Prompt

- 위치: `lib/ai/prompt.ts`
- 역할:
  - AI의 성격 정의
  - 금지 사항 정의
  - 출력 형식 제약
  - 프로젝트 맥락 제공

규칙:
- System Prompt는 클라이언트에서 수정 불가
- 코드에 하드코딩된 단일 진실 소스
- 대화 중 변경하지 않는다

### 4.3 Conversation Context

- Firestore에 저장된 과거 메시지 기반
- 기본 전략: 최근 최대 20개 메시지
- 역할:
  - 대화 흐름 유지
  - 불필요한 맥락 최소화

규칙:
- 모든 메시지를 무제한으로 보내지 않는다
- 총 토큰 8,000 이하를 유지한다

### 4.4 User Message

- API 요청으로 전달된 `message`
- 항상 프롬프트의 마지막에 위치

---

## 5. 컨텍스트 구성 전략

### 5.1 기본 전략

```text
System Prompt
↓
Recent Conversation Messages
↓
Current User Message
```

### 5.2 컨텍스트 크기 제한

최대 20개 메시지, 총 토큰 8,000 이하를 유지한다.

초과 시 전략:
- 오래된 메시지부터 제거
- (향후 확장) 요약 메시지 사용

요약 기능은 현재 비목표이다.

---

## 6. 스트리밍 처리 방식

### 6.1 OpenAI -> Server

- Responses API 스트림 수신
- 토큰 단위 `delta` 처리

### 6.2 Server -> Client

- SSE 이벤트로 변환
- 이벤트 규격은 `docs/01_architecture/03_streaming-sse.md`를 따른다
- 서버는 중간 가공 없이 의미 단위만 전달

---

## 7. 사용량 및 비용 관리

### 7.1 수집 항목

- 모델명
- 입력 토큰 수
- 출력 토큰 수
- 총 토큰 수
- 추정 비용 (USD)
- 응답 latency

### 7.2 저장 위치

- Firestore `usageLogs` 서브컬렉션
- SSE `usage` 이벤트와 동일 스키마 사용

### 7.3 비용 제어 전략

- 사용자 기준 사용량 추적 가능
- 비용 폭증 시:
  - 모델 downgrade
  - 응답 길이 제한
  - 요청 차단 (선택)

---

## 8. 오류 처리 전략

### 8.1 OpenAI 오류

- 즉시 스트림 중단
- SSE `error` 이벤트 전송
- Firestore에 메시지 저장하지 않음

### 8.2 타임아웃

응답 지연 시:
- 스트림 종료
- 사용자에게 오류 표시

---

## 9. 확장 포인트 (현재는 비목표)

다음 기능은 의도적으로 제외한다.

- Tool calling / Function calling
- Retrieval (RAG)
- Vector embedding / semantic search
- 멀티 에이전트 오케스트레이션
- 사용자 정의 프롬프트 편집

위 기능은 아키텍처 변경이 수반되므로, 도입 시 별도 문서와 ADR이 필요하다.

---

## 10. AI 에이전트 강제 규칙 (중요)

AI 에이전트는 다음을 반드시 준수한다.

- OpenAI API는 서버에서만 호출한다
- System Prompt를 동적으로 변경하지 않는다
- 컨텍스트에 불필요한 데이터를 포함하지 않는다
- 모델 선택을 클라이언트로 위임하지 않는다
- 본 문서에 없는 AI 기능을 암묵적으로 추가하지 않는다

위반 시 해당 제안은 무효로 간주한다.

---

## 11. 관련 문서

- 스트리밍 규격: `docs/01_architecture/03_streaming-sse.md`
- API 계약: `docs/01_architecture/02_api-contracts.md`
- 데이터 모델: `docs/01_architecture/04_data-model-firestore.md`
- 인증/보안: `docs/01_architecture/05_auth-security.md`
- 상위 기준 문서: `docs/00_global/ai-reference.md`
