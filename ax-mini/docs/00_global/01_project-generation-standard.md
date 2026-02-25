# Project Generation Standard

## 1. 목적
- `/docs`만으로 동일한 프로젝트 산출물을 재현 가능하도록 기준을 고정한다.
- 신규 생성/재생성 시 본 문서를 체크리스트로 사용한다.

## 2. 고정 기술 스택
- Runtime: Node.js `>=20.19.0`
- Framework: Next.js `15.1.0` (App Router)
- UI: React `19.0.0`, TailwindCSS
- State: Zustand
- Storage: LocalStorage
- Test:
  - Unit: Vitest `2.1.8` + React Testing Library
  - E2E: Playwright

## 3. 고정 정보구조/레이아웃
- Header: 높이 `84px`, 좌측 `public/gongdo-logo.png`, 우측 자동 갱신 날씨 위젯
- Main: 좌측 `월간 캘린더 80%`, 우측 `업무 패널 20%`
- 업무 패널: 상태 3열 칸반(진행예정/진행중/진행완료), 컬럼 토글 제공
- 수정 UX: 카드 더블클릭 -> 상세 팝업 -> 수정 폼 전환

## 4. 필수 기능 체크(재현 기준)
- 선택 날짜 셀에서만 `+` 버튼 노출
- 업무 등록은 전체 화면 모달
- 등록 모달/수정 모드에 Markdown 미리보기 미노출
- 카드 Drag and Drop으로 상태 이동
- 티켓 없는 컬럼 기본 닫힘, 티켓 있는 컬럼 기본 열림
- 드롭 대상 컬럼 자동 열림

## 5. 실행 커맨드 기준
- 개발 서버: `npm run dev`
- 품질 일괄 실행: `npm run quality:all`
- 리포트 생성:
  - 테스트 요약: `npm run automation:test-report`
  - 메일 발송: `npm run automation:test-report:email`
  - 생성+발송: `npm run automation:test-report:run-and-email`

## 6. 환경변수 기준(.env.local)
- 메일 자동 발송:
  - `MAIL_FROM`
  - `MAIL_TO`
  - `MAIL_SMTP_HOST`
  - `MAIL_SMTP_PORT`
  - `MAIL_SMTP_SECURE`
  - `MAIL_SMTP_USER`
  - `MAIL_SMTP_PASS`
  - `MAIL_SUBJECT_PREFIX`(선택)
  - `MAIL_DRY_RUN`(선택)

## 7. 산출물 기준
- 코드:
  - `src/app/page.tsx`
  - `src/features/calendar/components/month-calendar.tsx`
  - `src/features/tasks/components/task-side-panel.tsx`
  - `src/features/weather/components/header-weather-widget.tsx`
- 테스트:
  - `src/**/*.test.ts(x)`
  - `e2e/*.spec.ts`
- 자동화 보고서:
  - `automation/reports/*.md`

## 8. 최종 승인 체크
- `npm run lint` 통과
- `npm run build` 통과
- `npm run test:unit:run` 통과
- `npm run test:e2e` 통과
- `npm run automation:predeploy` 결과 `READY`

## 9. 문서 충돌 시 우선순위
1. `docs/00_global/01_project-generation-standard.md`
2. `docs/00_global/ai-reference.md`
3. `docs/02_prd/*`, `docs/05_ux/*`, `docs/01_architecture/*`
4. 그 외 섹션 문서
