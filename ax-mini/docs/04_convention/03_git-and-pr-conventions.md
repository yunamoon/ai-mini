# Git and PR Conventions

## 1. 브랜치 규칙
- 형식: `{type}/{scope}-{short-description}`
- type 허용 값: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`
- 예시: `feat/kanban-dnd-reorder`

## 2. 커밋 메시지 규칙
- 형식: `{type}({scope}): {summary}`
- 예시: `feat(kanban): add drop-time reorder persistence`
- 한 커밋에는 하나의 논리 변경만 포함한다.

## 3. PR 작성 규칙
PR 본문에 다음을 포함한다.
- 목적
- 변경 범위
- 영향 기능
- 테스트 결과
- 위험 요소 및 롤백 전략

## 4. PR 체크리스트
- [ ] 아키텍처 계층 위반 없음
- [ ] Client/Server 경계 위반 없음
- [ ] LocalStorage key/version 규칙 준수
- [ ] domain validation 및 error code 반영
- [ ] 테스트 추가 또는 기존 테스트 갱신
- [ ] 문서 변경 동기화 완료

## 5. 리뷰 우선순위
1. 데이터 손실 가능성
2. 상태 전이/도메인 규칙 위반
3. 렌더링/성능 회귀 위험
4. 코드 스타일/가독성
