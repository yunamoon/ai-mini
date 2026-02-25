# Testing Conventions

## 1. 테스트 계층
- Unit: 도메인 규칙/상태 전이
- Integration: 날짜 선택-패널 동기화/등록 반영
- Interaction: 캘린더 클릭/상태 변경/Markdown 입력

## 2. 최소 기준
- 신규 규칙에는 Unit 테스트 필수
- 사용자 플로우 변경 시 Integration 또는 Interaction 테스트 추가
- 버그 수정 시 회귀 테스트 포함

## 3. 실행 규칙
- Unit 테스트는 `vitest`로 실행한다.
- 컴포넌트 테스트는 `React Testing Library`를 사용한다.
- E2E 테스트는 `playwright`로 실행한다.
- 기본 커맨드:
  - `npm run test:unit:run`
  - `npm run test:e2e`
