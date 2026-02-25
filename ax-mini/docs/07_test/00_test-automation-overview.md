# Test Automation Overview

## 1. 목적
본 문서는 AX Mini의 테스트 자동화 기준을 정의한다.
`07_test`는 테스트 생성/실행, 로그 분석, 성능 점검, 이슈 분류를 다룬다.

## 2. 범위
- A-11: 단위 테스트 코드 자동 생성
- A-12: 에러 로그 자동 분석 및 원인 후보 도출
- A-13: 트래픽/응답속도 이상 패턴 자동 감지
- A-16: Jira/GitHub 이슈 자동 분류 및 우선순위 제안

## 3. 테스트 스택
- Unit: `Vitest + React Testing Library + jsdom`
- E2E: `Playwright`
- 실행 커맨드:
  - `npm run test:unit:run`
  - `npm run test:e2e`
  - `npm run quality:all` (기본 품질 체크+테스트+배포 전 자동 체크 일괄 실행)

## 4. 분리 원칙
- QA 테스트 케이스 및 버그 리포트는 `docs/08_qa/*`에서 관리한다.
- 코드 리뷰/문서화/배포 체크는 `docs/09_deploy/*`에서 관리한다.

## 5. 고정 제약
- LocalStorage 기반 아키텍처 제약을 유지한다.
- Backend/DB/Auth 추가를 전제로 하지 않는다.
- 문서 규칙(`docs/00_global`~`docs/06_design`)과 불일치하는 자동화 결과는 실패 처리한다.
