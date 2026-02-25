# Bug Reporting Standard

## 1. 버그 리포트 필수 필드
- `bugId`
- `summary`
- `severity`
- `reproSteps`
- `expected`
- `actual`
- `environment`
- `errorCode`
- `attachments`(screenshot/log)

## 2. 심각도 기준
- Critical: 데이터 손실, 앱 사용 불가, 배포 차단
- High: 핵심 기능 실패, 우회 경로 제한적
- Medium: 기능 일부 실패, 우회 가능
- Low: UI 불일치, 비핵심 품질 이슈

## 3. 생성 규칙
- QA 실패 케이스당 최소 1개의 버그 후보를 생성한다.
- 동일 원인(errorCode + stackHash) 버그는 중복 생성하지 않는다.
- 재현 경로는 단계 번호 기준으로 정규화한다.

## 4. 산출물
- `automation/reports/bug-report-{date}.md`
- 이슈 트래커 연동용 payload(JSON)
