# API Contracts

## 1. 문서 목적

본 문서는 **My Dev Assistant 프로젝트의 클라이언트-서버 간 API 계약(Contract)** 을 정의한다.

- 모든 API는 **Next.js Route Handlers**로 구현된다.
- 클라이언트와 서버는 본 문서에 정의된 **요청/응답 구조를 엄격히 따른다**.
- AI 에이전트는 본 문서에 정의되지 않은 필드를 **임의로 추가하거나 변경하지 않는다**.

---

## 2. 공통 규칙

### 2.1 API 기본 원칙

- Base Path: `/api`
- 데이터 포맷: `application/json`
- 스트리밍 응답: `text/event-stream`
- 인증 방식: Firebase ID Token (Bearer Token)

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

### 2.2 공통 에러 응답 형식

에러 발생 시 JSON 응답으로 반환한다. (단, 스트리밍 중 오류는 `error` SSE 이벤트 사용)

```json
{
  "error": {
    "code": "AUTH_ERROR | VALIDATION_ERROR | INTERNAL_ERROR",
    "message": "Human readable message"
  }
}
```

### 2.3 공통 HTTP 상태 코드

| 상태 | 의미 |
| --- | --- |
| 200 | 정상 처리 |
| 400 | 요청 형식 오류 |
| 401 | 인증 실패 |
| 403 | 권한 없음 |
| 404 | 리소스 없음 |
| 500 | 서버 오류 |

---

## 3. POST /api/chat

AI에게 메시지를 보내고 SSE 스트리밍 응답을 받는다.

### 3.1 Request

Method:

```http
POST /api/chat
```

Headers:

```http
Content-Type: application/json
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

Body:

```json
{
  "conversationId": "string | null",
  "message": "string",
  "clientMessageId": "string",
  "metadata": {
    "source": "web",
    "clientVersion": "string?",
    "hintLevel": "1 | 2 | 3 | 4 | 5 ?",
    "model": "gpt | gemini ?"
  }
}
```

필드 설명:

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| conversationId | 선택 | 기존 대화 ID (없으면 새 대화 생성) |
| message | 필수 | 사용자 입력 텍스트 |
| clientMessageId | 필수 | 클라이언트에서 생성한 메시지 ID |
| metadata | 선택 | 클라이언트 메타 정보 |

`metadata` 규칙:
- 허용 키: `source`, `clientVersion`, `hintLevel`, `model`
- `source` 값은 `"web"`로 고정
- `clientVersion`은 선택(optional) 문자열
- `hintLevel`은 선택(optional) 숫자이며 `1~5`만 허용
- `model`은 선택(optional) 문자열이며 `gpt` 또는 `gemini`
- 그 외 추가 필드는 허용하지 않는다

### 3.2 Response (Streaming)

```http
Content-Type: text/event-stream
```

이벤트 규격은 `docs/01_architecture/03_streaming-sse.md`를 따른다.

주요 이벤트:
- `delta`
- `final`
- `usage`
- `error`

ID 규칙:
- `messageId`는 서버가 UUID로 생성한다.
- 새 대화인 경우 `conversationId`는 서버가 생성하며, 첫 `delta` 또는 `final` 이벤트에 반드시 포함한다.
- 모든 SSE 이벤트 data에는 `conversationId`와 `messageId`를 포함한다.

### 3.3 동작 규칙

1. 서버는 Firebase ID Token을 검증한다.
2. `conversationId`가 없으면 새 대화를 생성한다.
3. 사용자 메시지를 Firestore에 저장한다.
4. OpenAI API를 호출한다.
5. 스트리밍 응답을 SSE로 변환하여 전송한다.
6. 최종 응답 및 usage 정보를 Firestore에 저장한다.

### 3.4 에러 케이스

| 상황 | 응답 |
| --- | --- |
| 인증 실패 | HTTP 401 |
| 요청 검증 실패 | HTTP 400 |
| OpenAI 오류 | SSE `error` 이벤트 (스트리밍 중) |
| 서버 내부 오류 | HTTP 500 (스트림 시작 전) 또는 SSE `error` (스트리밍 중) |

규칙:
- 인증/검증 오류는 스트림 시작 전에만 HTTP 401/400으로 반환한다.
- SSE `error` 이벤트는 스트리밍 중 오류에만 사용한다.

---

## 4. GET /api/conversations

사용자의 대화 목록을 조회한다.

### 4.1 Request

```http
GET /api/conversations
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

### 4.2 Response

```json
{
  "conversations": [
    {
      "id": "string",
      "title": "string",
      "createdAt": "ISO-8601",
      "updatedAt": "ISO-8601"
    }
  ]
}
```

---

## 5. POST /api/conversations

새 대화를 생성한다. (선택적 API - `/api/chat`에서 자동 생성 가능)

### 5.1 Request

```http
POST /api/conversations
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

```json
{
  "title": "string | null"
}
```

### 5.2 Response

```json
{
  "id": "string",
  "title": "string",
  "createdAt": "ISO-8601"
}
```

---

## 6. DELETE /api/conversations/:id

대화를 삭제한다. 삭제 시 `conversations` 문서와 하위 서브컬렉션(`messages`, `usageLogs`)을 일괄 삭제(cascade)한다.

### 6.1 Request

```http
DELETE /api/conversations/{conversationId}
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

### 6.2 Response

```json
{
  "success": true
}
```

---

## 7. Idempotency & 중복 처리

- `clientMessageId`를 기준으로 중복 저장을 방지한다.
- 중복 요청 시 서버는 기존 결과를 재사용할 수 있다.
- 스트리밍 요청은 기본적으로 idempotent하지 않다.
- 클라이언트는 중복 전송을 피해야 한다.

---

## 8. Validation 규칙

- 요청 body는 서버에서 Zod 기반 검증을 수행한다.
- 검증 실패 시 HTTP 400과 `VALIDATION_ERROR`를 반환한다.

---

## 9. AI 에이전트 API 규칙 (중요)

AI 에이전트는 다음을 반드시 준수해야 한다.

- API 필드를 임의로 추가/변경하지 않는다.
- 인증 헤더 구조를 변경하지 않는다.
- 스트리밍 응답을 JSON으로 감싸지 않는다.
- SSE 규격은 `docs/01_architecture/03_streaming-sse.md`만 따른다.
- 신규 API 제안 시 본 문서 갱신을 먼저 제안한다.

---

## 10. 관련 문서

- 스트리밍 규격: `docs/01_architecture/03_streaming-sse.md`
- 데이터 모델: `docs/01_architecture/04_data-model-firestore.md`
- 인증/보안: `docs/01_architecture/05_auth-security.md`
- 상위 기준 문서: `docs/00_global/ai-reference.md`
