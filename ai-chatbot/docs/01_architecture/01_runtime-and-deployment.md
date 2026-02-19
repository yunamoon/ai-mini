# Runtime & Deployment Architecture

## 1. 문서 목적

본 문서는 **My Dev Assistant 프로젝트의 런타임 환경과 배포 전략을 명확히 정의**한다. 이 문서는 다음 질문에 답한다.

- 어디에서 실행되는가?
- 어떤 런타임(Node / Edge)을 사용하는가?
- 로컬 개발과 배포 환경의 차이는 무엇인가?
- 환경 변수와 시크릿은 어떻게 관리되는가?

AI 에이전트는 본 문서를 기준으로 **런타임에 부적합한 코드나 제안을 하지 않아야 한다.**

---

## 2. 실행 환경 개요

### 2.1 배포 플랫폼

- **Vercel (Primary / Production)**
  - Next.js App Router 공식 지원
  - Route Handlers 기반 API 운영에 최적
  - 서버리스 자동 스케일
  - Preview / Production 환경 분리 지원

> 본 프로젝트는 **자체 서버, VM, 컨테이너 운영을 하지 않는다.**

### 2.2 런타임 결정

#### API Route Runtime

- **Node.js Runtime 사용 (필수)**
  - OpenAI SDK 사용
  - Firebase Admin SDK 사용
  - SSE(Server-Sent Events) 스트리밍 처리

```ts
export const runtime = "nodejs";
```

Edge Runtime는 사용하지 않는다.

이유:
- Firebase Admin SDK는 Edge와 호환되지 않음
- OpenAI Responses API 스트리밍 처리 시 제약 발생
- SSE 구현 안정성이 Node runtime에서 더 높음

#### Client Runtime

- 브라우저 (표준 Web Runtime)
- Next.js Client Components + Server Components 혼합 사용

---

## 3. 로컬 개발 환경

### 3.1 필수 환경

- Node.js 20 LTS
- pnpm (권장 패키지 매니저)

```bash
pnpm install
pnpm dev
```

### 3.2 로컬 개발 특징

- Next.js 개발 서버가 다음을 동시에 실행한다.
  - Client
  - Server Components
  - Route Handlers(API)
- Firebase Client SDK는 실제 Firebase 프로젝트 사용
- Firestore Emulator는 기본적으로 사용하지 않는다
- 필요 시 별도 문서로 정의한다

---

## 4. 환경 변수 관리

### 4.1 환경 변수 원칙

- 클라이언트용 / 서버용 환경 변수 명확히 분리
- OpenAI API Key, Firebase Admin Key는 절대 클라이언트로 노출되지 않는다
- 모든 환경 변수는 런타임 시작 시 검증된다 (`lib/utils/env.ts`)

### 4.2 환경 변수 위치

| 환경 | 위치 |
| --- | --- |
| 로컬 개발 | `.env.local` |
| Preview / Prod | Vercel Project Settings |

### 4.3 주요 환경 변수

```bash
# OpenAI (Server only)
OPENAI_API_KEY=...

# Firebase Client (Public)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

# Firebase Admin (Server only)
FIREBASE_ADMIN_PROJECT_ID=...
FIREBASE_ADMIN_CLIENT_EMAIL=...
FIREBASE_ADMIN_PRIVATE_KEY=...   # \n escape 필요
# 또는
# FIREBASE_ADMIN_KEY=JSON_STRING
```

### 4.4 Firebase Admin Key 주의사항

- `FIREBASE_ADMIN_PRIVATE_KEY`는 줄바꿈(`\n`) 처리 필요
- Vercel 환경 변수에서는 문자열 그대로 저장
- 서버 코드에서 다음 방식으로 처리

```ts
privateKey.replace(/\\n/g, "\n");
```

---

## 5. 배포 파이프라인

### 5.1 기본 흐름

1. GitHub 저장소에 push
2. Vercel 자동 빌드 트리거
3. Next.js 빌드
4. Preview 또는 Production 배포

### 5.2 환경 분리

- **Preview**
  - PR 기반 자동 생성
  - 테스트/검증용
- **Production**
  - `main` 브랜치 기준
  - 실제 사용자 트래픽

---

## 6. SSE 및 서버리스 제약 사항

### 6.1 SSE 관련 제약

- 서버리스 환경에서는 연결 시간이 제한적
- 응답 스트림은 즉시 flush되어야 함
- 장시간 idle connection 방지 필요

SSE 구현 상세는 `docs/01_architecture/03_streaming-sse.md`에서 정의한다.

### 6.2 타임아웃 및 안정성

- OpenAI 응답 지연 시:
  - 클라이언트 abort 가능
  - 서버는 스트림 정리 후 종료
- 중간 오류 발생 시:
  - SSE `error` 이벤트 전송
  - Firestore에는 실패 상태 기록 가능

---

## 7. 로그 및 디버깅 전략 (런타임 관점)

- 서버 로그: Vercel Logs
- 에러 추적: Sentry
- AI 요청/응답 메타데이터: Firestore usage logs

로그 스키마 및 수집 기준은 `docs/01_architecture/07_observability-logging.md`에서 상세 정의한다.

---

## 8. AI 에이전트 런타임 규칙 (중요)

AI 에이전트는 다음을 반드시 준수해야 한다.

- Edge Runtime을 기본으로 제안하지 않는다
- OpenAI / Firebase Admin 관련 코드는 서버 전용으로 작성한다
- 환경 변수를 코드에 하드코딩하지 않는다
- SSE 구현은 서버리스 제약을 고려한 형태로만 제안한다
- 배포 플랫폼은 Vercel 기준으로 가정한다

---

## 9. 관련 문서

- 상위 기준 문서: `docs/00_global/ai-reference.md`
- 스트리밍 규격: `docs/01_architecture/03_streaming-sse.md`
- 인증/보안: `docs/01_architecture/05_auth-security.md`
