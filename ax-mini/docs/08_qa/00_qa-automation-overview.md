# QA Automation Overview

## 1. 목적
본 문서는 QA 자동화 실행 기준을 정의한다.
`08_qa`는 테스트 케이스 생성/실행과 버그 리포트 자동화를 담당한다.

## 2. 범위
- A-08: QA 테스트 케이스 자동 생성 및 실행 (매일)
- A-09: QA 수행 후 버그 리포트 자동 생성(재현 경로, 스크린샷 포함) (매일)

## 3. 입력 기준
- `docs/02_prd/03_acceptance-criteria.md`
- `docs/05_ux/05_ux-acceptance-criteria.md`
- 최근 빌드/테스트 실행 결과

## 4. 출력 기준
- `automation/reports/qa-daily-report.md`
- `automation/reports/bug-report-{date}.md`
- 이슈 생성 payload(JSON)
