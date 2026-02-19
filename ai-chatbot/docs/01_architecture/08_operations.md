# Operations Guide

## 1. Runtime

- Node.js runtime only
- Vercel deployment assumed

## 2. Environment

필수 환경변수는 `.env.local.example` 참조.

모델 라우팅:
- `OPENAI_MODEL_GPT` (기본 `gpt-4o`)
- `OPENAI_MODEL_GEMINI_ALIAS` (기본 `gpt-4o-mini`)

Sentry:
- `SENTRY_DSN` (server)
- `NEXT_PUBLIC_SENTRY_DSN` (client)

키 연결 절차:
1. Sentry 프로젝트에서 DSN 발급
2. 서버 프로젝트 환경변수에 `SENTRY_DSN` 등록
3. 클라이언트 환경변수에 `NEXT_PUBLIC_SENTRY_DSN` 등록
4. 배포/로컬 재시작 후 강제 에러 1건 발생시켜 수집 확인

모델 선택 연동:
- 클라이언트 `metadata.model` (`gpt | gemini`) 전송
- 서버 `resolveModel()`로 실제 모델명 라우팅
- `gemini`는 현재 OpenAI provider 단일 운영 가정에서 alias 모델(`OPENAI_MODEL_GEMINI_ALIAS`)로 매핑

## 3. Observability

- 구조화 서버 로그(JSON)
- usage 로그는 Firestore `usageLogs`에 저장
- Sentry DSN 설정 시 서버/클라이언트 예외 자동 전송

## 4. Sentry Dashboard 기준

### 4.1 필수 대시보드 위젯

- Error Count (24h / 7d)
- Top Endpoints by Error (`/api/chat`, `/api/conversations`)
- Error by Runtime (`nodejs`, `browser`)
- P95 Latency (서버 로그/usageLogs 연동)

### 4.2 Alert 기준

- `/api/chat` 오류율 5분 평균 3% 초과
- 동일 에러 메시지 10분 내 20회 초과
- 클라이언트 `window.unhandledrejection` 급증(기준선 대비 2배)

### 4.3 태깅 기준

- `runtime`: `nodejs` | `browser`
- `route`: API 경로
- `conversationId`, `messageId` (가능한 경우)
- `feature`: 클라이언트 예외 컨텍스트(`window.onerror`, `window.unhandledrejection`, `localStorage_load`)

## 5. Conversation Persistence 기준

- 현재 운영 기준: `localStorage` 우선 영속화
- 저장 키: `my-dev-assistant.ui.v1`
- 저장 항목: 대화 목록/선택 대화/모델/힌트레벨/패널 너비
- 서버 동기화는 Conversation API와 동일 `conversationId` 체계를 사용하되, 로컬 상태를 즉시 복원하고 서버 데이터는 보강 목적으로만 사용한다

## 6. Rollback

- Vercel deployment rollback
- Firestore 데이터는 대화 단위 삭제 정책 유지
