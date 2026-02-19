# Streaming Architecture - Server-Sent Events (SSE)

## 1. 문서 목적

본 문서는 **My Dev Assistant의 AI 응답 스트리밍에 대한 단일·강제 규격(Single Source of Truth)** 을 정의한다.

- 본 프로젝트의 스트리밍 방식은 **SSE(Server-Sent Events)로 고정**된다.
- WebSocket, polling, long-polling은 사용하지 않는다.
- 서버, 클라이언트, AI 에이전트는 본 문서의 규격을 절대적으로 따른다.

본 문서에 정의되지 않은 스트리밍 동작은 버그로 간주한다.

---

## 2. SSE 채택 결정

### 2.1 선택 이유

- 단방향 스트리밍(서버 -> 클라이언트)에 최적
- Next.js Route Handlers + Vercel 서버리스 환경과 궁합이 좋음
- OpenAI Responses API의 스트리밍 모델과 자연스럽게 매칭
- 구현 및 운영 복잡도가 낮음

### 2.2 비선택 이유 (WebSocket)

- 양방향 통신 요구사항 없음
- 서버리스 환경에서 연결 관리 복잡도 증가
- 비용 및 장애 포인트 대비 효용 낮음

---

## 3. SSE 기본 프로토콜 규격

### 3.1 HTTP Response 헤더 (필수)

모든 스트리밍 응답은 반드시 아래 헤더를 포함한다.

```http
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

### 3.2 이벤트 포맷 (필수)

모든 이벤트는 표준 SSE 형식을 따른다.

```text
event: <event-type>
data: <JSON string>
```

규칙:
- `event` 필드는 항상 명시
- `data`는 반드시 JSON 문자열
- 이벤트 간 구분은 빈 줄
- JSON은 반드시 한 줄(one-line)로 직렬화

---

## 4. 이벤트 타입 정의 (절대 규칙)

공통 규칙:
- `conversationId`와 `messageId`는 서버가 생성한다.
- 새 대화의 경우 `conversationId`는 첫 `delta` 또는 `final` 이벤트에 반드시 포함한다.
- 모든 이벤트 data에는 `conversationId`와 `messageId`를 포함한다.

### 4.1 delta - 토큰 스트림

AI 응답이 생성되는 동안 전송되는 증분 텍스트 이벤트.

```text
event: delta
data: {"conversationId":"string","messageId":"string","content":"partial text"}
```

규칙:
- `content`는 누적이 아닌 증분(delta)
- 빈 문자열 전송 금지
- 순서 보장 필수
- Firestore에 저장하지 않는다

### 4.2 final - 응답 종료

AI 응답이 완전히 생성되었음을 알리는 종료 이벤트.

```text
event: final
data: {"conversationId":"string","messageId":"string","content":"full assistant message"}
```

규칙:
- 정확히 1회만 전송
- `delta` 이후에만 발생
- 이 이벤트 이후 추가 텍스트 전송 금지
- Firestore에는 `final.content`만 저장한다

### 4.3 usage - 사용량/비용 정보

OpenAI 응답에서 수집한 사용량 및 성능 메타데이터.

```text
event: usage
data: {"conversationId":"string","messageId":"string","model":"gpt-4o","inputTokens":123,"outputTokens":456,"totalTokens":579,"estimatedCostUsd":0.0123,"latencyMs":1834}
```

규칙:
- `final` 직후 또는 직전에 전송 가능
- UI 표시 여부는 선택 사항
- Firestore `usageLogs`와 동일 스키마 사용

### 4.4 error - 스트리밍 오류

스트리밍 도중 발생한 오류를 전달한다.

```text
event: error
data: {"conversationId":"string","messageId":"string","code":"OPENAI_ERROR | INTERNAL_ERROR","message":"human readable message"}
```

규칙:
- 오류 발생 즉시 전송
- 전송 후 스트림 종료
- 부분 수신된 `delta`는 유지 가능
- 인증/검증 오류는 SSE `error`로 전송하지 않으며, 스트림 시작 전 HTTP 401/400으로만 반환한다

### 4.5 ping - 연결 유지 (선택)

장시간 응답이 없을 경우 연결 유지를 위해 사용한다.

```text
event: ping
data: {"conversationId":"string","messageId":"string"}
```

규칙:
- UI에 노출하지 않는다
- 5~10초 간격 사용 가능
- 실제 응답이 시작되면 중단

---

## 5. 이벤트 순서 규칙 (강제)

정상 흐름:

```text
(delta) x N
-> final
-> usage (optional)
```

오류 흐름:

```text
(delta) x N
-> error
```

규칙:
- `final` 없이 `usage` 단독 전송 금지
- `error` 이후 어떤 이벤트도 전송하지 않는다

---

## 6. 서버 구현 규칙

### 6.1 서버 책임

- OpenAI 스트림을 SSE 이벤트로 변환
- 이벤트 타입을 명확히 구분
- 각 이벤트 전송 시 즉시 flush
- 연결 종료 시 리소스 정리

### 6.2 Abort / Cancel 처리

클라이언트 연결 종료 시:
- OpenAI 요청 즉시 cancel
- 스트림 종료

중단된 응답은:
- Firestore에 최종 메시지 저장하지 않음
- (선택) 실패/중단 로그 기록

### 6.3 서버리스 제약 고려

- 장시간 idle connection 방지
- 필요 시 `ping` 이벤트 사용
- 플랫폼 타임아웃을 초과하는 설계 금지

---

## 7. 클라이언트 처리 규칙

### 7.1 클라이언트 책임

- SSE 연결 생성/종료 관리
- 이벤트 타입별 분기 처리
- `delta` 누적 렌더링
- `final` 수신 시 메시지 확정
- `error` 수신 시 사용자 오류 표시

### 7.2 재연결 정책

- 자동 재연결 하지 않는다
- 사용자가 다시 요청해야 새 스트림 생성
- 중복 응답 방지를 최우선으로 한다

---

## 8. Firestore 저장 연계 규칙

- `delta`: 저장 금지
- `final`: assistant message 저장
- `usage`: `usageLogs` 컬렉션에 저장

오류 발생 시:
- 메시지 저장하지 않음
- (선택) 오류 로그만 저장

---

## 9. AI 에이전트 강제 규칙 (매우 중요)

AI 에이전트는 다음을 절대 위반하지 않는다.

- 본 문서에 없는 SSE 이벤트 타입을 생성하지 않는다
- `delta`에 누적 텍스트를 넣지 않는다
- `final` 이벤트를 2회 이상 전송하지 않는다
- SSE를 JSON API로 감싸지 않는다
- WebSocket 대안을 제안하지 않는다

위반 시 해당 응답은 무효로 간주한다.

---

## 10. 관련 문서

- API 계약: `docs/01_architecture/02_api-contracts.md`
- 런타임 / 배포: `docs/01_architecture/01_runtime-and-deployment.md`
- 데이터 모델: `docs/01_architecture/04_data-model-firestore.md`
- 상위 기준 문서: `docs/00_global/ai-reference.md`
