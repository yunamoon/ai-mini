# Architecture Review Comments

## 1. 문서 목적

본 문서는 아키텍처 문서 리뷰에서 확인된 이슈와 보완 권고안을 기록한다.

- 충돌/모호/누락 규칙 정리
- 위험 요인과 개선 방향 명시
- 후속 수정 추적 기준 제공

---

## 2. 리뷰 코멘트 목록

### 2.1 삭제 정책 충돌

- 대상: `docs/01_architecture/02_api-contracts.md`, `docs/01_architecture/04_data-model-firestore.md`
- 이슈: 대화 삭제 시 하위 데이터 삭제 정책이 불일치할 수 있음
- 위험: 데이터 유실 또는 고아 메시지 발생 가능
- 권고: `messages`/`usageLogs`까지 cascade 삭제를 단일 정책으로 고정하거나, soft delete 정책을 명확히 명시

### 2.2 chat metadata 계약 모호성

- 대상: `docs/01_architecture/02_api-contracts.md`
- 이슈: `metadata` 허용/금지 필드 범위가 불명확
- 위험: 클라이언트-서버 계약 흔들림
- 권고: `source`, `clientVersion` 외 필드 금지 규칙을 명시

### 2.3 conversationId/messageId 발급 규칙 누락

- 대상: `docs/01_architecture/02_api-contracts.md`, `docs/01_architecture/03_streaming-sse.md`
- 이슈: 생성 주체/발급 시점이 불명확
- 위험: 클라이언트 상태 동기화 실패
- 권고: 서버 UUID 발급, 새 대화 시 첫 `delta` 또는 `final`에 `conversationId` 포함을 명시

### 2.4 HTTP 오류와 SSE error 혼재 가능성

- 대상: `docs/01_architecture/02_api-contracts.md`, `docs/01_architecture/03_streaming-sse.md`
- 이슈: 인증/검증 오류 전달 채널이 혼재될 여지
- 위험: 에러 처리 분기 불일치
- 권고: 인증/검증 오류는 스트림 시작 전 HTTP 401/400으로만 반환하고 SSE `error`는 스트리밍 중 오류로 한정

### 2.5 컨텍스트 크기 정책 모호성

- 대상: `docs/01_architecture/06_ai-integration.md`
- 이슈: 최근 메시지 수/토큰 제한이 범위 표현으로 모호
- 위험: 구현별 비용 및 응답 품질 편차
- 권고: 최대 20개 메시지, 총 토큰 8,000 이하로 확정

### 2.6 system 메시지 저장 여부 불명확

- 대상: `docs/01_architecture/04_data-model-firestore.md`, `docs/01_architecture/06_ai-integration.md`
- 이슈: `system` role 저장 여부가 일관되지 않음
- 위험: 데이터 오염 및 조회 규칙 혼선
- 권고: `system` 메시지는 Firestore 미저장으로 고정하거나 저장 정책을 별도 정의

### 2.7 Security Rules 읽기 범위 미세 규칙 부족

- 대상: `docs/01_architecture/05_auth-security.md`
- 이슈: `messages`/`usageLogs` 읽기 범위가 불명확해질 수 있음
- 위험: 과도한 접근 허용 가능성
- 권고: `messages`는 owner 기반 read 제한, `usageLogs`는 클라이언트 read/write 금지 명시

### 2.8 usageLogs 저장 위치 이원화 위험

- 대상: `docs/01_architecture/04_data-model-firestore.md`, `docs/01_architecture/07_observability-logging.md`
- 이슈: 전역 vs 하위 서브컬렉션 정책 혼재 가능성
- 위험: 쿼리/보안/운영 복잡도 증가
- 권고: `conversations/{conversationId}/usageLogs` 단일 표준으로 고정

### 2.9 문서 포맷 결함(코드블록 미종료, 표 붕괴)

- 대상: 아키텍처 문서 전반
- 이슈: 코드블록 미종료/표 포맷 붕괴로 렌더링 오류
- 위험: 구현 규격 오독
- 권고: 코드블록 닫힘, 표/헤더 구조 정규화

---

## 3. 반영 상태

- 본 코멘트 대부분은 2026-02-18 기준 문서 정리 작업에서 반영 완료
- 신규 요구사항이 생기면 본 문서를 업데이트하고 관련 본문 문서를 동기화한다
