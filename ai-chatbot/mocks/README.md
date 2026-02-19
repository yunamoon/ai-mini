# Local Mock Testing with json-server

## 1. 실행

```bash
pnpm mock:db
```

기본 포트는 `4001`이다.

## 2. 사용 가능한 엔드포인트

- `GET http://localhost:4001/api/conversations`
- `POST http://localhost:4001/api/conversations`
- `GET http://localhost:4001/api/messages?conversationId=conv-1`
- `GET http://localhost:4001/api/usageLogs?conversationId=conv-1`

## 3. 주의사항

- `json-server`는 SSE를 직접 지원하지 않는다.
- 따라서 `/api/chat` 스트리밍 테스트는 기존 Next API(`pnpm dev`)에서 수행해야 한다.
