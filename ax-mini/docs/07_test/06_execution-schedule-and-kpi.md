# Test Execution Schedule and KPI

## 1. 운영 스케줄
- 매일:
  - 로그 분석(A-12)
  - 성능 이상 탐지(A-13)
  - 이슈 자동 분류(A-16)
- 수시:
  - 단위 테스트 생성(A-11)

## 2. KPI
- 테스트 생성 후 실제 채택률
- 로그 원인 후보 정확도(사후 검증 기반)
- 성능 이상 탐지 precision/recall
- 이슈 자동 분류 정확도

## 3. SLO
- Daily 리포트는 당일 23:59 이전 생성한다.
- 단위 테스트 자동 생성 결과는 요청 후 10분 이내 제공한다.
- 테스트 실행 후 비개발자용 요약 보고서는 10분 이내 생성한다.

## 4. 실패 대응
- 자동화 실패 시 원인 카테고리(입력 누락/환경 오류/규칙 충돌)로 분류한다.
- 연속 2회 실패한 자동화는 수동 점검 티켓을 자동 생성한다.

## 5. 보고서 자동 생성 커맨드
- `npm run automation:test-report`
- 산출물:
  - `automation/reports/test-executive-report-{date}.md`
  - `automation/reports/test-executive-report-{date}-email.md`
