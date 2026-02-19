# Authentication & Security Architecture

## 1. 문서 목적

본 문서는 **My Dev Assistant 프로젝트의 인증(Authentication), 권한(Authorization), 보안 경계(Security Boundary)** 를 정의한다.

- 사용자 인증 흐름
- 서버/클라이언트 책임 분리
- Firestore 접근 원칙
- 민감 정보 보호 규칙

본 문서는 **어디까지를 신뢰하는가**를 명확히 고정하기 위한 문서이며, 여기에 정의되지 않은 접근 방식은 보안 결함으로 간주한다.

---

## 2. 인증 시스템 개요

### 2.1 인증 방식

- Firebase Authentication 사용
- 지원 로그인 방식:
  - Email / Password
  - Social Login (Google 등)

Firebase Auth 역할:
- 사용자 신원 확인
- Firebase ID Token 발급
- 클라이언트 인증 상태 유지

### 2.2 인증 토큰

- Firebase ID Token
  - JWT 형태
  - 클라이언트에서 자동 갱신
  - API 요청 시 `Authorization` 헤더로 전달

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

---

## 3. 인증 흐름 (End-to-End)

### 3.1 클라이언트

1. 사용자가 로그인
2. Firebase Auth가 ID Token 발급
3. 클라이언트는 API 요청 시 ID Token 포함

### 3.2 서버 (Route Handlers)

1. `Authorization` 헤더에서 토큰 추출
2. Firebase Admin SDK로 `verifyIdToken`
3. 검증 성공 시:
   - `uid` 확보
   - 요청 처리 계속
4. 검증 실패 시:
   - 즉시 요청 거부 (HTTP 401)

---

## 4. 서버/클라이언트 책임 경계 (중요)

### 4.1 서버 전용 책임 (신뢰 영역)

다음 작업은 반드시 서버(Route Handler)에서만 수행한다.

- Firebase ID Token 검증
- Firestore 쓰기 작업
- 다른 사용자의 데이터 접근 판단
- OpenAI API 호출
- 사용량(usage) 기록
- 보안 관련 로직 결정

### 4.2 클라이언트 책임 (비신뢰 영역)

클라이언트는 다음 역할만 수행한다.

- 사용자 입력 수집
- 인증 상태 유지
- Firestore 읽기 (허용 범위 내)
- SSE 스트림 수신 및 UI 렌더링

클라이언트 입력은 절대 신뢰하지 않는다.

---

## 5. Firestore 접근 보안 전략

### 5.1 기본 원칙

- Firestore는 서버 중심 접근 모델을 따른다.
- 클라이언트 직접 쓰기는 원칙적으로 금지하거나 극도로 제한한다.

### 5.2 Firestore Security Rules 방향성

권장 정책:
- `users/{uid}`
  - 읽기: 본인만 가능
  - 쓰기: 서버만 가능
- `conversations/{conversationId}`
  - 읽기: `ownerUid == request.auth.uid`
  - 쓰기: 서버만 가능
- `messages`
  - 읽기: 상위 `conversation.ownerUid == request.auth.uid`일 때만 허용
  - 쓰기: 클라이언트 직접 쓰기 금지
- `usageLogs`
  - 읽기/쓰기: 클라이언트 접근 불가

실제 Rules 구현은 별도 파일에서 관리하되, 이 문서의 원칙을 절대 위반하지 않는다.

---

## 6. API 보안 규칙

### 6.1 인증 필수 API

다음 API는 항상 인증이 필요하다.

- `POST /api/chat`
- `GET /api/conversations`
- `POST /api/conversations`
- `DELETE /api/conversations/:id`

인증 실패 시:
- HTTP 401 반환
- 추가 정보 노출 금지

### 6.2 입력 검증

- 모든 API 요청 body는 서버에서 검증한다.
- Zod 기반 스키마 검증을 수행한다.
- 검증 실패 시 HTTP 400과 `VALIDATION_ERROR`를 반환한다.

---

## 7. 민감 정보 보호

### 7.1 OpenAI API Key

- 서버 환경 변수로만 관리
- 클라이언트로 절대 노출 금지
- 로그에 출력 금지

### 7.2 Firebase Admin Credentials

- 서버 환경 변수로만 관리
- JSON 전체 또는 개별 필드 방식 사용
- Private Key 개행(`\n`) 처리 주의

### 7.3 로그 및 에러 메시지

- 사용자 입력 원문 로그 최소화
- 토큰, 키, 개인 정보 마스킹
- 에러 메시지 정책:
  - 사용자에게는 일반화된 메시지
  - 상세 원인은 서버 로그/Sentry에서 확인

---

## 8. Abuse & Rate Limiting (기본 전략)

### 8.1 기본 방침

초기 단계에서는 복잡한 Rate Limiting을 도입하지 않는다.

### 8.2 최소 방어 전략

- 사용자 UID 기준 요청 추적 가능
- 과도한 요청 감지 시 서버에서 임시 차단 가능
- 비용 폭증 감지 시 모델 downgrade 또는 요청 제한

---

## 9. 에러 처리와 보안

- 인증 오류: 상세 이유 노출 금지
- 권한 오류: 존재 여부 노출 금지 (`404` 또는 `403`)
- 내부 오류: `INTERNAL_ERROR`로 통일

---

## 10. AI 에이전트 보안 규칙 (강제)

AI 에이전트는 다음을 반드시 준수한다.

- 인증 검증 로직을 클라이언트로 이동시키지 않는다
- Firestore 직접 쓰기를 클라이언트에 제안하지 않는다
- 민감 키를 코드 예제에 포함하지 않는다
- 보안 우회를 암시하는 구현을 제안하지 않는다
- 본 문서에 없는 인증 방식을 추가하지 않는다

위반 시 해당 제안은 무효로 간주한다.

---

## 11. 관련 문서

- 데이터 모델: `docs/01_architecture/04_data-model-firestore.md`
- API 계약: `docs/01_architecture/02_api-contracts.md`
- 런타임 / 배포: `docs/01_architecture/01_runtime-and-deployment.md`
- 상위 기준 문서: `docs/00_global/ai-reference.md`
