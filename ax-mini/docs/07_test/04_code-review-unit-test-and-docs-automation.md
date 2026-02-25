# Unit Test Automation Standard

## 1. 단위 테스트 생성 기준
- 대상 우선순위:
  1. domain validation 함수
  2. state transition 함수
  3. storage adapter 복구 로직
- 테스트 이름은 `should ... when ...` 패턴을 사용한다.
- 에러 코드 검증 테스트를 기본 포함한다.

## 2. 품질 게이트
- 신규 로직 대비 테스트 누락 시 실패
- 에러 코드 정의가 있는데 테스트 매핑이 없으면 실패
- 회귀 이슈 수정인데 재현 테스트가 없으면 실패

## 3. 분리 원칙
- PR 코드 리뷰 자동화는 `docs/09_deploy/01_code-review-automation.md`를 따른다.
- 기술 문서 자동화는 `docs/09_deploy/02_documentation-automation.md`를 따른다.
