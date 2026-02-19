# Data Model - Firestore (Native Mode)

## 1. 문서 목적

본 문서는 **My Dev Assistant 프로젝트에서 사용하는 Firestore 데이터 모델의 단일 규격(Single Source of Truth)** 을 정의한다.

- 컬렉션 구조
- 문서 스키마
- 관계 및 접근 패턴
- 정합성 규칙
- 저장/조회 원칙

본 문서에 정의되지 않은 컬렉션 또는 필드는 허용되지 않는다.

---

## 2. Firestore 사용 원칙

### 2.1 기본 전제

- Firestore는 Native Mode를 사용한다.
- 데이터 모델은 문서(Document) + 서브컬렉션(Subcollection) 구조를 따른다.
- 조인은 사용하지 않으며, 읽기 패턴에 맞춘 중복(denormalization)은 허용한다.
- 트랜잭션은 최소화한다.

### 2.2 접근 권한 원칙

- 서버(Route Handler)
  - Firebase Admin SDK 사용
  - 모든 컬렉션에 대한 읽기/쓰기 가능
- 클라이언트(Firebase Client SDK)
  - 읽기 중심
  - 직접 쓰기는 최소화 또는 금지
  - 민감 데이터 접근 불가

---

## 3. 전체 컬렉션 구조

```text
users/{uid}
conversations/{conversationId}
  ├─ messages/{messageId}
  └─ usageLogs/{usageLogId}
```

규칙:
- `usageLogs`는 `conversations` 하위 서브컬렉션만 사용한다.
- 전역 `usageLogs` 컬렉션은 사용하지 않는다.

---

## 4. users 컬렉션

### 4.1 경로

```text
users/{uid}
```

### 4.2 스키마

```ts
{
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Timestamp;
  lastLoginAt: Timestamp;
}
```

### 4.3 규칙

- `uid`는 Firebase Auth UID와 동일
- 사용자 생성 시 최초 1회 생성
- 클라이언트에서 직접 수정하지 않는다

---

## 5. conversations 컬렉션

### 5.1 경로

```text
conversations/{conversationId}
```

### 5.2 스키마

```ts
{
  id: string;
  ownerUid: string;
  title: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastMessageAt: Timestamp | null;
}
```

### 5.3 필드 설명

| 필드 | 설명 |
| --- | --- |
| id | conversationId |
| ownerUid | 대화 소유자 UID |
| title | 대화 제목 (초기 자동 생성 가능) |
| createdAt | 생성 시각 |
| updatedAt | 마지막 변경 시각 |
| lastMessageAt | 마지막 메시지 시각 |

### 5.4 정렬 및 조회 패턴

사이드바 목록:
- `where(ownerUid == uid)`
- `orderBy(updatedAt, desc)`

페이징:
- `limit + startAfter`

---

## 6. messages 서브컬렉션

### 6.1 경로

```text
conversations/{conversationId}/messages/{messageId}
```

### 6.2 스키마

```ts
{
  id: string;
  role: "user" | "assistant";
  content: string;
  clientMessageId: string | null;
  createdAt: Timestamp;
}
```

### 6.3 필드 설명

| 필드 | 설명 |
| --- | --- |
| role | 메시지 역할 (`user`/`assistant`) |
| content | 메시지 본문 |
| clientMessageId | 중복 방지용 클라이언트 ID |
| createdAt | 생성 시각 |

### 6.4 저장 규칙 (중요)

- `user` 메시지: API 요청 수신 직후 저장
- `assistant` 메시지: SSE `final` 이벤트 기준으로 1회 저장
- `delta` 이벤트는 절대 저장하지 않는다
- 메시지 수정(Update)은 하지 않는다 (append-only)
- `system` 메시지는 Firestore에 저장하지 않는다

---

## 7. usageLogs 서브컬렉션

### 7.1 경로 (표준)

```text
conversations/{conversationId}/usageLogs/{usageLogId}
```

### 7.2 스키마

```ts
{
  id: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  createdAt: Timestamp;
}
```

### 7.3 저장 규칙

- `usage` SSE 이벤트 기준으로 저장
- assistant 메시지와 1:1 대응될 필요는 없음
- 통계/비용 분석 목적

---

## 8. 데이터 정합성 규칙 (강제)

- `conversations.updatedAt`
  - 메시지 저장 시 반드시 갱신
- `conversations.lastMessageAt`
  - assistant 메시지 저장 시 갱신
- 메시지 순서는 `createdAt` 기준
- 삭제는 conversation 단위로만 수행하며, `messages`/`usageLogs` 서브컬렉션까지 일괄 삭제(cascade)한다
- 메시지 단독 삭제는 비권장

---

## 9. 인덱스 요구사항

필수 복합 인덱스:
- `conversations`: `ownerUid ASC + updatedAt DESC`

Firestore 콘솔에서 수동 생성 필요.

---

## 10. TTL / 데이터 보존 정책

- 기본 정책: 자동 삭제 없음
- TTL 필요 시:
  - `usageLogs` 대상으로만 적용 가능
  - 메시지 및 대화는 사용자 데이터로 간주

---

## 11. 확장 포인트 (현재는 비목표)

- 메시지 요약(summary) 필드
- conversation-level metadata (`tags`, `pinned` 등)
- 벡터 검색용 embedding 저장

위 항목은 현재 데이터 모델에 포함하지 않는다.

---

## 12. AI 에이전트 데이터 모델 규칙 (중요)

AI 에이전트는 다음을 반드시 준수한다.

- 본 문서에 없는 컬렉션/필드를 생성하지 않는다
- `messages`는 append-only로 취급한다
- `delta` 데이터를 저장하지 않는다
- `usageLogs` 스키마를 임의로 변경하지 않는다
- 읽기 패턴 변경이 필요하면 문서 수정을 먼저 제안한다

---

## 13. 관련 문서

- API 계약: `docs/01_architecture/02_api-contracts.md`
- SSE 스트리밍: `docs/01_architecture/03_streaming-sse.md`
- 인증/보안: `docs/01_architecture/05_auth-security.md`
- 상위 기준 문서: `docs/00_global/ai-reference.md`
