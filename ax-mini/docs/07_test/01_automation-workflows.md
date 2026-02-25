# Test Automation Workflows

## 1. A-11 단위 테스트 자동 생성
- 입력: 변경된 `domain/store/util` 코드
- 처리:
  1. `Vitest + RTL` 기반 테스트 템플릿 생성
  2. store/component 핵심 동작 검증 케이스 포함
  3. 에러 코드/회귀 케이스 포함
  4. 기존 테스트와 중복 제거
- 출력: `src/**/*.test.ts(x)`
- 실행: `npm run test:unit:run`

## 2. A-12 로그 분석 자동화
- 입력: 에러 로그(런타임/테스트/빌드)
- 처리:
  1. 에러 코드/스택 패턴 군집화
  2. 상위 원인 후보(최대 3개) 도출
  3. 재발 빈도/영향도 산정
- 출력: `automation/reports/log-analysis-{date}.md`
- 실행: `npm run automation:logs -- automation/input/error.sample.log`

## 3. A-13 성능 점검 자동화
- 입력: 핵심 플로우 측정값(응답시간, 렌더 횟수)
- 처리:
  1. baseline 대비 변화율 계산
  2. 이상 패턴 탐지 임계치 평가
  3. 회귀 의심 구간 식별
- 출력: `automation/reports/perf-anomaly-{date}.md`
- 실행: `npm run automation:perf -- automation/input/perf-metrics.sample.json`

## 4. A-16 이슈 자동 분류
- 입력: 신규 이슈 제목/본문/로그/라벨
- 처리:
  1. `domain/type/severity` 자동 분류
  2. 우선순위(P0~P3) 추천
  3. 담당 큐(qa/dev/docs) 제안
- 출력: `automation/reports/issue-triage-{date}.md`
- 실행: `npm run automation:triage -- automation/input/issues.sample.json`

## 5. E2E 시나리오 자동 실행
- 입력: main 브랜치 push / PR
- 처리:
  1. Playwright로 핵심 사용자 플로우 실행
  2. 실패 시 screenshot/trace/artifact 수집
  3. 결과를 CI 상태와 연동
- 출력: `playwright-report/`, CI job status
