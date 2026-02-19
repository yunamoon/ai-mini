# Assumptions

문서에 없는 항목은 아래 가정으로 구현했다.

1. 중복 `clientMessageId`는 기존 결과 재사용 대신 HTTP 400(`VALIDATION_ERROR`)로 처리.
2. 대화 히스토리 로딩은 최근 20개 메시지로 제한.
3. 로컬 실행은 Docker 없이 `pnpm` 기반 실행을 기본 경로로 가정.
4. 모델 선택은 `gpt|gemini` 키를 받되, 현재 provider는 OpenAI 단일이므로 `gemini`는 `OPENAI_MODEL_GEMINI_ALIAS`로 매핑한다.
5. Sentry SDK 대신 DSN 기반 경량 전송(`sentry-lite`)으로 서버/클라이언트 예외를 전송한다.
6. 대화 히스토리 영속화는 현재 `localStorage`를 기준으로 하며, 서버 동기화는 Conversation API와 동일 conversationId 체계로 확장 가능하도록 유지한다.
