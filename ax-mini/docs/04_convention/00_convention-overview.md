# Convention Overview

## 1. 목적
본 문서는 AX Mini 프로젝트의 구현 및 협업 표준을 정의한다.
모든 규칙은 `docs/00_global/ai-reference.md`의 고정 제약을 전제로 한다.

## 2. 적용 범위
- 코드 작성 및 리팩터링
- 파일/폴더 구성
- 상태/영속화 구현
- 테스트 작성
- Git 워크플로우 및 PR
- 문서 작성 및 리뷰
- AI 에이전트 코드 생성/검토

## 3. 우선순위
규칙 충돌 시 아래 순서를 따른다.
1. `docs/00_global/ai-reference.md`
2. `docs/01_architecture/*`
3. `docs/03_domain/*`
4. 본 `docs/04_convention/*`

## 4. 강제 규칙
- Backend/DB/Auth 도입 제안 금지
- LocalStorage 외 영속화 저장소 도입 금지
- Browser API는 Client 경계 밖에서 사용 금지
- UI 계층의 LocalStorage 직접 접근 금지

## 5. 변경 관리
- 규칙 변경은 PR로만 수행한다.
- 규칙 변경 시 영향을 받는 문서(`architecture`, `domain`, `prd`)를 함께 갱신한다.
- 규칙 변경 PR에는 변경 이유, 영향 범위, 마이그레이션 방안을 포함한다.
