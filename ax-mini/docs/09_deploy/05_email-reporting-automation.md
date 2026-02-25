# Email Reporting Automation

## 1. 목적
- 테스트 결과를 비개발자도 이해 가능한 형태로 자동 메일 발송한다.
- 배포 전 품질 상태를 이해관계자에게 빠르게 공유한다.

## 2. 실행 커맨드
- 보고서 생성 후 메일 발송:
  - `npm run automation:test-report:run-and-email`
- 기존 최신 보고서만 메일 발송:
  - `npm run automation:test-report:email`
- 메일 발송 없이 점검(dry-run):
  - `MAIL_DRY_RUN=true npm run automation:test-report:email`

## 3. 환경변수
- `MAIL_FROM`: 발신자 주소
- `MAIL_TO`: 수신자 목록(콤마 구분)
- `MAIL_SUBJECT_PREFIX`: 제목 접두사(선택)
- `MAIL_SMTP_HOST`: SMTP 호스트
- `MAIL_SMTP_PORT`: SMTP 포트(기본 `587`)
- `MAIL_SMTP_SECURE`: TLS 사용 여부(`true|false`)
- `MAIL_SMTP_USER`: SMTP 계정
- `MAIL_SMTP_PASS`: SMTP 비밀번호 또는 앱 비밀번호
- `MAIL_DRY_RUN`: `true`면 실제 발송 없이 로그만 생성

## 4. 산출물
- 본문 보고서: `automation/reports/test-executive-report-{date}-email.md`
- 상세 보고서: `automation/reports/test-executive-report-{date}.md`
- 발송 로그: `automation/reports/test-email-dispatch-{date}.md`

## 5. 보안/운영 규칙
- SMTP 계정 정보는 `.env` 또는 CI Secret으로만 관리한다.
- 저장소에 비밀번호를 하드코딩하지 않는다.
- 실패 시 `test-email-dispatch-{date}.md` 로그를 우선 확인한다.
