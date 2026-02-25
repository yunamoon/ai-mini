# Deploy Automation Overview

## 1. 목적
본 문서는 코드 리뷰/문서화/배포 체크 자동화 기준을 정의한다.
`09_deploy`는 A-10, A-14, A-15를 관리한다.

## 2. 범위
- A-10: PR 기반 코드 리뷰 요약 및 개선 포인트 제안
- A-14: API/기능 개발 후 기술 문서 자동 생성
- A-15: 배포 전 체크리스트 자동 검증
- 테스트 결과 비개발자용 이메일 리포트 자동 발송

## 3. CI 파이프라인
- GitHub Actions `.github/workflows/ci.yml` 기준으로 동작한다.
- 실행 순서:
  1. `lint`
  2. `test:unit:run`
  3. `build`
  4. `test:e2e`
- `quality` job 실패 시 `e2e` job은 실행하지 않는다.

## 4. 출력
- `automation/reviews/pr-{id}-summary.md`
- `automation/docs/draft-{scope}-{date}.md`
- `automation/reports/pre-deploy-check-{date}.md`
- `playwright-report` (CI artifact)
- `automation/reports/test-executive-report-{date}.md`
- `automation/reports/test-executive-report-{date}-email.md`
- `automation/reports/test-email-dispatch-{date}.md`
