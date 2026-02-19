# Architecture Overview

## 1. 문서 목적

본 문서는 **My Dev Assistant 프로젝트의 전체 아키텍처를 개괄적으로 정의**한다.
`docs/00_global/ai-reference.md`에서 정의된 전역 제약과 결정을 전제로 하며, 이후의 세부 아키텍처 문서들을 이해하고 연결하기 위한 기준점(anchor) 역할을 한다.

AI 에이전트와 개발자는 본 문서를 통해 다음을 빠르게 파악해야 한다.

- 시스템의 전체 구성 요소와 책임 분리
- 주요 데이터 흐름
- 무엇을 하는 시스템인가 / 하지 않는 시스템인가
- 이후 아키텍처 문서들이 어떤 질문에 답하는지

---

## 2. 시스템 목표 (Goals)

My Dev Assistant는 다음 목표를 가진다.

1. 개인용 AI 개발 보조 챗 애플리케이션
2. 스트리밍 기반 대화 UX
3. 대화 히스토리의 안정적인 저장 및 재조회
4. 1인 개발 / 단기 개발에 최적화된 아키텍처
5. 인프라 운영 부담 최소화
6. AI 에이전트가 코드/설계를 자동 생성하기 쉬운 구조

---

## 3. 비목표 (Non-Goals)

본 프로젝트는 아래 항목을 의도적으로 목표에서 제외한다.

- 실시간 협업 편집 (Google Docs 스타일)
- WebSocket 기반 양방향 통신
- 멀티 테넌트 조직 관리
- 복잡한 권한 역할(Role/Permission) 시스템
- 온프레미스 또는 자체 인프라 운영
- 대규모 트래픽 최적화 (초기 단계)

> 위 항목들은 필요 시 확장 가능하나, 현재 아키텍처 설계의 기준은 아니다.

---

## 4. 시스템 구성 요소와 책임

### 4.1 Client (Next.js Web App)

책임:
- 사용자 인터페이스 제공 (채팅, 사이드바, 로그인)
- 사용자 입력 수집
- SSE 스트림 수신 및 실시간 렌더링
- Markdown 및 코드 하이라이팅 처리
- Firestore를 통한 대화 목록/히스토리 조회

주요 기술:
- Next.js App Router
- React
- Tailwind CSS
- `react-markdown` + `rehype-pretty-code`

### 4.2 API Server (Next.js Route Handlers)

책임:
- 인증된 요청만 처리
- Firebase ID Token 검증
- OpenAI API 호출 및 스트리밍 중계
- Firestore 데이터 저장 (메시지, usage 로그)
- SSE(Server-Sent Events) 규격 유지

특징:
- 서버리스 환경
- 별도 백엔드 서버 없음
- Vercel 환경에서 자동 스케일

### 4.3 Firebase

Firebase Auth:
- 사용자 인증
- ID Token 발급

Firestore (Native Mode):
- 대화(`conversations`) 저장
- 메시지(`messages`) 저장
- 사용량/로그(`usageLogs`) 저장

> 클라이언트는 제한된 읽기만 수행하며, 쓰기 및 민감 로직은 서버(Route Handler)를 통해서만 수행한다.

### 4.4 OpenAI API

책임:
- AI 응답 생성
- 스트리밍 토큰 제공

특징:
- Responses API 사용
- 기본 모델: `gpt-4o`
- 필요 시 비용 절감을 위해 mini 라인 사용 가능

---

## 5. 전체 아키텍처 다이어그램

### 5.1 컴포넌트 흐름

```mermaid
flowchart LR
  U[User Browser] -->|Login| FA[Firebase Auth]
  U -->|Send message| UI[Next.js Client]
  UI -->|POST /api/chat + ID token| API[Route Handler]
  API -->|verify token| FADM[Firebase Admin SDK]
  FADM --> FS[(Firestore)]

  API -->|stream request| OAI[OpenAI API]
  OAI -->|token stream| API
  API -->|SSE| UI
  UI -->|render markdown| U

  API -->|save messages & usage| FS
  UI -->|load history| FS
```

### 5.2 주요 시퀀스: 채팅 스트리밍

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant F as Firestore
  participant O as OpenAI

  C->>A: POST message + conversationId + ID token
  A->>A: verifyIdToken
  A->>F: save user message
  A->>O: create response (stream=true)
  O-->>A: streaming tokens
  A-->>C: SSE events
  A->>F: save assistant message
  A->>F: save usage logs
```

---

## 6. 핵심 아키텍처 결정 요약

| 영역 | 결정 |
| --- | --- |
| Frontend | Next.js App Router |
| Backend | Next.js Route Handlers |
| Streaming | SSE (Server-Sent Events) |
| Auth | Firebase Auth |
| DB | Firestore (Native) |
| AI API | OpenAI Responses API |
| 배포 | Vercel |
