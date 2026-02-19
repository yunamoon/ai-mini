# Observability & Logging Architecture

## 1. 문서 목적

본 문서는 **My Dev Assistant 프로젝트의 관측성(Observability)과 로깅 전략에 대한 단일 규격(Single Source of Truth)** 을 정의한다.

- 에러 추적 방식
- 로그 수집 범위
- 사용량 및 비용 가시화
- 성능(지연 시간) 측정 기준

본 문서의 목적은 **문제가 발생했을 때 원인을 즉시 파악할 수 있는 상태**를 유지하는 것이다.

---

## 2. 관측성 목표

본 프로젝트의 관측성은 다음 목표를 가진다.

1. **에러가 발생했는지 즉시 알 수 있다**
2. **어디에서 발생했는지 추적할 수 있다**
3. **AI 사용량과 비용을 정량적으로 확인할 수 있다**
4. **응답 성능(지연 시간)을 측정할 수 있다**
5. **과도한 복잡도를 추가하지 않는다**

---

## 3. 관측성 구성 요소

### 3.1 Sentry (Error Tracking)

- 프론트엔드 + 서버(Route Handler) 에러 추적
- 예외(Stack trace) 수집
- 릴리즈 버전별 에러 비교
- DSN 설정 시 자동 전송 활성화

### 3.2 Firestore Logs (Usage / Metrics)

- AI 요청 단위 사용량 기록
- 비용 추정 데이터 저장
- 성능 지표(latency) 저장

### 3.3 Runtime Logs

- 서버 표준 출력 로그(JSON)
- 배포/빌드 로그
- 런타임 에러 확인

---

## 4. 에러 추적 전략 (Sentry)

### 4.1 적용 범위

- **Client**
  - UI 렌더링 오류
  - Promise rejection
- **Server**
  - API 요청 처리 실패
  - OpenAI 호출 오류
  - Firestore 접근 오류

### 4.2 에러 수집 원칙

- 치명적인 예외만 Sentry로 전송
- 정상 흐름의 분기 오류는 로그로만 처리
- 동일 에러의 과도한 중복 전송 방지

### 4.3 민감 정보 보호

- 사용자 입력 전문(full content) 전송 금지
- 토큰, API Key, 인증 정보 마스킹
- 개인 식별 정보 최소화

---

## 5. 서버 로그 전략

### 5.1 로그 목적

- 요청 흐름 디버깅
- 환경 변수/설정 오류 확인
- 배포 이후 즉시 문제 파악

### 5.2 로그 레벨 가이드

| 레벨 | 사용 기준 |
| --- | --- |
| info | 정상 흐름, 주요 이벤트 |
| warn | 비정상적이지만 복구 가능한 상황 |
| error | 요청 실패, 처리 불가 상태 |

> `debug` 레벨 로그는 기본적으로 사용하지 않는다.

### 5.3 로그 포함/제외 기준

포함:
- conversationId
- messageId
- latency
- 모델명

제외:
- 사용자 메시지 원문
- API Key / 토큰
- 개인정보

---

## 6. AI Usage & Cost Logging (Firestore)

### 6.1 저장 위치

표준 위치:

```text
conversations/{conversationId}/usageLogs/{usageLogId}
```

### 6.2 로그 스키마 (요약)

```ts
{
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  createdAt: Timestamp;
}
```

### 6.3 저장 시점

- OpenAI 응답 완료 시
- SSE `usage` 이벤트와 동시에

### 6.4 활용 목적

- 사용자별 비용 분석
- 모델별 비용 비교
- 응답 성능(지연 시간) 추적
- 비용 폭증 탐지

---

## 7. 대시보드 기준 (운영 확정)

### 7.1 Sentry 위젯

- Error Count (24h/7d)
- Top Error Message
- Error by Runtime (`nodejs`, `browser`)
- `/api/chat` 에러율

### 7.2 경보 기준

- 5분 에러율 3% 초과
- 동일 에러 10분 내 20회 이상
- browser unhandled rejection 급증(기준선 2배)

---

## 8. 장애 시나리오별 대응

### 8.1 OpenAI 장애

- SSE `error` 이벤트 전송
- Sentry 에러 기록
- Firestore 메시지 저장 생략

### 8.2 인증 오류

- HTTP 401 반환
- Sentry 기록 (선택)
- 추가 정보 노출 금지

### 8.3 Firestore 오류

- 요청 즉시 실패 처리
- Sentry 기록
- 부분 데이터 저장 방지

---

## 9. 비용/오용 감시 전략 (기본)

- 사용자 UID 기준 사용량 추적 가능
- 단기간 급증 감지 시:
  - 서버 레벨에서 요청 제한 가능
  - 모델 downgrade 고려
- 자동 차단 로직은 기본적으로 미구현

---

## 10. AI 에이전트 관측성 규칙 (강제)

AI 에이전트는 다음을 반드시 준수한다.

- 로그에 사용자 원문 메시지를 남기지 않는다
- usage 로그 스키마를 변경하지 않는다
- 에러를 무시하거나 삼키지 않는다
- 관측 로직을 클라이언트로 이동시키지 않는다
- 본 문서에 정의되지 않은 로깅 도구를 추가하지 않는다

위반 시 해당 구현은 무효로 간주한다.

---

## 11. 관련 문서

- AI 연동: `docs/01_architecture/06_ai-integration.md`
- 인증/보안: `docs/01_architecture/05_auth-security.md`
- 데이터 모델: `docs/01_architecture/04_data-model-firestore.md`
- 상위 기준 문서: `docs/00_global/ai-reference.md`
