# My Dev Assistant

문서(`docs/00_global`, `docs/01_architecture`, `docs/02~06`)를 기준으로 구현한 대화형 코딩 학습 어시스턴트 서버다.

## Quick Start

```bash
cp .env.local.example .env.local
pnpm install
pnpm dev
```

주요 환경변수:
- `OPENAI_API_KEY`
- `OPENAI_MODEL_GPT` (default `gpt-4o`)
- `OPENAI_MODEL_GEMINI_ALIAS` (default `gpt-4o-mini`)
- `SENTRY_DSN` (server error tracking)
- `NEXT_PUBLIC_SENTRY_DSN` (client error tracking)

## Test

```bash
pnpm test
pnpm typecheck
```

## Local Mock (json-server)

```bash
pnpm mock:db
```

- Base URL: `http://localhost:4001`
- Mock docs: `mocks/README.md`
- `json-server`는 SSE를 지원하지 않으므로 `/api/chat`은 `pnpm dev`로 별도 테스트

## Implemented APIs

- `POST /api/chat` (SSE)
- `GET /api/conversations`
- `POST /api/conversations`
- `DELETE /api/conversations/:id`

## Firestore

- Rules: `firestore.rules`
- Indexes: `firestore.indexes.json`

## Assumptions

- `ASSUMPTIONS.md` 참고
