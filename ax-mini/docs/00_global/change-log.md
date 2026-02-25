# Change Log

## 2026-02-23 Calendar-Centric Rebuild

### 변경 전
- 단일 리스트형 업무 패널
- 패널 내부 등록 폼
- 날짜 셀 `+` 버튼 상시 노출
- 카드 내 수정 버튼/상태 드롭다운 사용

### 변경 후
- 우측 업무 패널을 상태 3열 칸반 구조로 전환
- 업무 등록을 전체 화면 팝업(모달)으로 전환
- 캘린더 `+` 버튼은 선택된 날짜에서만 노출
- 등록 팝업의 선택 날짜 텍스트/미리보기 제거
- 카드 내 수정 버튼/상태 드롭다운 제거
- 카드 더블클릭 상세 팝업 + 팝업 내부 수정 전환 도입
- 헤더 우측 날씨 위젯 유지

### 기술 구현 변경
- `task.store`에 전역 등록 모달 상태(`isCreateModalOpen`)와 제어 액션 추가
- `TaskSidePanel` 칸반 컬럼/카드 UI 및 드래그 이동 적용
- `TaskSidePanel` 카드 더블클릭 상세 모달 + 수정 전환 적용
- `MonthCalendar` 선택 날짜 조건부 `+` 버튼 적용

## 2026-02-23 Kanban Column Toggle Update

### 변경 전
- 칸반 컬럼이 항상 펼쳐진 상태로 표시됨
- 컬럼별 열기/닫기 제어 불가

### 변경 후
- 칸반 컬럼별 `열기/닫기` 토글 버튼 추가
- 업무가 없는 컬럼은 기본 `닫힘` 상태로 렌더링
- 업무가 있는 컬럼은 기본 `열림` 상태로 렌더링
- 업무가 0건에서 1건 이상으로 바뀌면 해당 컬럼 자동 열림
- Drag and Drop으로 티켓이 이동된 대상 컬럼 자동 열림
- 닫힌 컬럼은 높이가 축소되어 헤더 중심 영역만 유지

### 기술 구현 변경
- `TaskSidePanel`에 컬럼 열림 상태(`columnOpen`) 및 이전 건수 추적(`prevCountsRef`) 추가
- 업무 건수 변화 감지 후 자동 열림/닫힘 동기화 로직 적용

## 2026-02-23 Header and Weather Widget Refresh

### 변경 전
- 헤더 로고를 텍스트(`공도`)로 사용
- 날씨 위젯에 수동 `갱신` 버튼 노출
- 위젯 색상 강조가 약한 단색 스타일

### 변경 후
- 헤더 높이 84px 고정 유지
- 헤더 로고를 `public/gongdo-logo.png` 이미지로 교체
- 날씨 위젯 수동 갱신 버튼 제거, 주기적 자동 갱신만 사용
- 날씨 상태 기반 그라디언트/톤 컬러를 적용해 위젯 시각 강조

### 기술 구현 변경
- `app/page.tsx` 헤더 로고를 `next/image` 기반 이미지로 변경
- `HeaderWeatherWidget`의 강제 자동 갱신(인터벌 호출 시 `force=true`) 로직 추가
- `HeaderWeatherWidget` UI를 날씨 코드 기반 컬러 테마로 변경

## 2026-02-23 Test Automation and CI Setup

### 변경 전
- 단위 테스트 러너 미구성
- E2E 시나리오/실행 파이프라인 미구성
- GitHub Actions 기반 품질 게이트 미구성

### 변경 후
- `Vitest + React Testing Library` 단위 테스트 환경 추가
- `Playwright` E2E 시나리오 추가
- GitHub Actions CI에서 `lint + unit + build + e2e` 자동 실행 구성

### 기술 구현 변경
- `vitest.config.ts`, `vitest.setup.ts` 추가
- `src/**/*.test.ts(x)` 단위 테스트 파일 추가
- `playwright.config.ts`, `e2e/app.e2e.spec.ts` 추가
- `.github/workflows/ci.yml` 추가
- `package.json` 테스트 스크립트 확장

## 2026-02-23 Test/QA/Deploy Automation Scripts

### 변경 전
- `docs/07_test`, `docs/08_qa`, `docs/09_deploy` 기준의 실행 스크립트 부재
- 리포트 산출 경로가 문서에만 정의되고 실제 생성 로직 없음

### 변경 후
- 테스트/QA/배포 자동화 CLI 스크립트 구현
- 문서 기준 산출물(`automation/reports/*.md`) 생성 가능 상태로 전환
- 샘플 입력(`automation/input/*.sample.*`) 제공

### 기술 구현 변경
- `scripts/automation/*.mjs` 추가:
  - `run-qa-daily.mjs`
  - `generate-bug-report.mjs`
  - `analyze-logs.mjs`
  - `detect-perf-anomaly.mjs`
  - `triage-issues.mjs`
  - `predeploy-check.mjs`
- `package.json` 자동화 스크립트 추가:
  - `automation:qa`, `automation:bug`, `automation:logs`
  - `automation:perf`, `automation:triage`, `automation:predeploy`

## 2026-02-24 One-Command Quality Run

### 변경 전
- 품질 점검/테스트/배포 전 체크를 개별 명령으로 순차 실행 필요

### 변경 후
- `npm run quality:all` 단일 명령으로 일괄 실행 가능

### 기술 구현 변경
- `package.json`에 `quality:all` 스크립트 추가
- 관련 테스트/배포 문서에 일괄 실행 커맨드 반영

## 2026-02-24 Non-Technical Test Report Automation

### 변경 전
- 테스트 결과가 콘솔 로그 중심으로 제공되어 비개발자 공유가 어려움

### 변경 후
- 비개발자용 요약 보고서 자동 생성
- 이메일 본문 복사용 보고서 자동 생성

### 기술 구현 변경
- `scripts/automation/generate-test-executive-report.mjs` 추가
- `package.json` 스크립트 추가:
  - `automation:test-report`
  - `automation:test-report:no-predeploy`

## 2026-02-24 Automated Email Delivery for Test Report

### 변경 전
- 테스트 보고서 생성 후 수동 복사/메일 발송 필요

### 변경 후
- SMTP 기반 자동 메일 발송 기능 추가
- dry-run 모드로 실제 발송 없이 검증 가능

### 기술 구현 변경
- `scripts/automation/send-test-report-email.mjs` 추가
- `package.json` 스크립트 추가:
  - `automation:test-report:email`
  - `automation:test-report:run-and-email`
- `docs/09_deploy/05_email-reporting-automation.md` 추가

## 2026-02-24 Docs Reproducibility Hardening

### 변경 전
- 일부 문서에 현재 구현과 다른 용어(인라인 수정 등)가 혼재
- `/docs`만 보고 재생성할 때 우선순위 기준 문서가 명시적이지 않음

### 변경 후
- 구현 기준과 어긋난 문구 정리(상세 팝업 기반 수정으로 통일)
- 프로젝트 재생성 표준 문서 추가 및 우선순위 정의

### 기술 문서 변경
- `docs/00_global/01_project-generation-standard.md` 추가
- `docs/00_global/ai-reference.md`에 표준 문서 참조 추가
- `docs/09_deploy/02_documentation-automation.md`에 표준 문서 동기화 규칙 추가
- `docs/02_prd/00_product-requirements.md`, `docs/05_ux/*`, `docs/01_architecture/01_*` 용어 정합화
