# AI Reference - Global Constraints & Architecture

> This document is the single source of truth for the project.
> AI agents MUST follow this document when generating code, proposing architecture, or suggesting alternatives.

## 0. 문서 목적

이 문서는 My Dev Assistant 프로젝트 전반의 기술 스택, 아키텍처, 디렉토리 구조, 개발/배포 환경을 정의한다.
AI 에이전트는 본 문서를 단일 진실 소스(Single Source of Truth)로 사용하며, 다음 상황에서 참조한다.

- 코드 생성/수정 시 기술 스택 일관성 유지
- 아키텍처 의사결정 시 제약 조건 확인
- 디렉토리/레이어 위치 판단
- 대안 기술 제안 시 왜 선택/미선택 되었는지 판단

---

## 1. 기술 스택 (최종 확정)

### 1.1 Frontend (Web)

- Next.js 14.2+ (App Router)
  - 라우팅 / 서버 / 빌드 / 배포 통합
  - Route Handler 기반 SSE 스트리밍 구현 용이
- React 18.3+
- TypeScript 5.4+
- Tailwind CSS 3.4+
- shadcn/ui (선택) + Radix UI
  - Chat UI, Modal, Toast 등 빠른 구성
  - Tailwind와 궁합 우수

### 1.2 Backend (Serverless)

- Next.js Route Handlers
  - 경로: `app/api/**/route.ts`
  - 인프라 관리 최소화
  - Vercel 배포 시 자동 스케일

### 1.3 Auth & Database

- Firebase Auth
  - Email / Social 로그인
  - 프론트 단독 개발에 안정적
- Firestore (Native Mode)
  - 대화 히스토리 문서 기반 관리
- Firebase Admin SDK
  - 서버에서 ID Token 검증
  - Firestore 관리자 권한 접근

### 1.4 AI / LLM

- OpenAI Responses API
  - 기본 모델: `gpt-4o`
  - 필요 시 mini 라인으로 비용 최적화
- 스트리밍 방식
  - SSE (Server-Sent Events)
  - `text/event-stream`
  - Next.js Route Handler에서 직접 구현

### 1.5 Markdown & 코드 하이라이팅

- `react-markdown`
- `remark-gfm`
- `rehype-pretty-code`
- `shiki`

목표:
- Markdown + 코드블록 + 테마 일관성을 안정적으로 제공

### 1.6 모니터링 & 로깅

- Sentry
  - 프론트 / 서버 에러 추적
- Firestore Usage Logs
  - 모델명
  - 토큰 사용량
  - 비용 추정
  - 응답 latency
- (선택) Vercel Analytics / Logs

---

## 2. 주요 라이브러리 목록

UI / Frontend:
- `react`, `next`, `typescript`
- `tailwindcss`, `postcss`, `autoprefixer`
- `lucide-react`
- `clsx`, `tailwind-merge`

Markdown / Highlight:
- `react-markdown`
- `remark-gfm`
- `rehype-pretty-code`
- `shiki`

Firebase:
- `firebase` (client)
- `firebase-admin` (server)

OpenAI:
- `openai`

Validation / Utils:
- `zod`
- `nanoid`

Monitoring (Optional):
- `@sentry/nextjs`

---

## 3. 아키텍처 개요

### 3.1 전체 구조 (Client -> Server -> Firebase -> OpenAI)

```mermaid
flowchart LR
  U[User Browser] -->|Login| FA[Firebase Auth]
  U -->|Send message| UI[Next.js Client (Chat UI)]
  UI -->|POST /api/chat (Firebase ID token)| API[Next.js Route Handler]
  API -->|Verify token| FADM[Firebase Admin SDK]
  FADM --> FS[(Firestore)]

  API -->|Stream request| OAI[OpenAI Responses API]
  OAI -->|Streaming tokens| API
  API -->|SSE| UI
  UI -->|Render markdown + highlight| U

  API -->|Save messages & usage| FS
  UI -->|Load history| FS
```

### 3.2 데이터 흐름 (입력 -> 응답 -> 저장)

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API (/api/chat)
  participant F as Firestore
  participant O as OpenAI

  C->>A: POST message + conversationId + ID token
  A->>A: verifyIdToken
  A->>F: create conversation (if new)
  A->>F: save user message
  A->>O: create response (stream=true)
  O-->>A: stream tokens
  A-->>C: SSE events
  A->>F: save assistant message
  A->>F: save usage logs
  C->>F: load history (later)
```

---

## 4. 디렉토리 구조 (Next.js App Router)

설계 원칙:
- UI / 도메인 로직 / API / 타입 / 상태 분리
- DB, AI, Auth는 `lib` 레이어에서 명확히 분리

```text
my-dev-assistant/
├─ app/
│  ├─ (auth)/
│  ├─ (app)/
│  │  └─ chat/
│  ├─ api/
│  │  ├─ chat/
│  │  ├─ conversations/
│  │  └─ health/
├─ components/
│  ├─ ui/
│  ├─ MarkdownRenderer.tsx
│  └─ LoadingDots.tsx
├─ lib/
│  ├─ ai/
│  ├─ auth/
│  ├─ db/
│  ├─ sse/
│  └─ utils/
├─ state/
├─ types/
├─ public/
├─ .env.local.example
└─ package.json
```

---

## 5. 개발 & 배포 환경

### 5.1 로컬 개발

- Node.js 20 LTS
- pnpm (권장)

```bash
pnpm install
pnpm dev
```

### 5.2 필수 사전 설정

- Firebase 프로젝트 생성
- Firestore Native Mode 활성화
- Firebase Auth Provider 설정
- Firebase Admin 서비스 계정 키 발급

### 5.3 배포

- Vercel (강력 추천)
- Next.js + Route Handler + SSE에 최적
- 운영 부담 최소

### 5.4 환경 변수

- 로컬: `.env.local`
- 배포: Vercel Project Settings

```bash
# OpenAI
OPENAI_API_KEY=

# Firebase Client
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (Server)
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=   # \n 처리 필요
# 또는 FIREBASE_ADMIN_KEY=JSON_STRING
```

---

## 6. 대안 기술 검토 (결정 기록)

### 6.1 Auth / DB

- Supabase
  - 미선택: Firebase가 단기 1인 개발에 더 빠름
- Convex
  - 미선택: 학습/도입 비용 대비 일정 리스크

### 6.2 Backend

- Cloud Functions / Cloud Run
  - 미선택: Vercel + Next Route가 더 단순

### 6.3 Streaming

- WebSocket
  - 미선택: 단방향 스트리밍에는 SSE가 충분

### 6.4 Code Highlight

- Prism / `react-syntax-highlighter`
  - 미선택: `shiki` + `rehype-pretty-code`가 결과물 품질 우수

---

## 7. AI 에이전트 사용 규칙 (중요)

AI 에이전트는 다음을 절대 준수해야 한다.

- 본 문서에 없는 기술 스택을 임의로 추가하지 않는다
- 코드 생성 시 디렉토리 구조를 반드시 따른다
- 스트리밍은 SSE 기준으로만 제안한다
- 대안 제안 시 왜 미선택되었는지 판단 근거를 포함한다
