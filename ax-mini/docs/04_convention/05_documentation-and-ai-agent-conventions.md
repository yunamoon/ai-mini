# Documentation and AI Agent Conventions

## 1. 문서 작성 규칙
- 문서는 실행 가능한 규칙 문장으로 작성한다.
- 추상 표현 대신 조건/행동/결과를 명시한다.
- 변경 시 관련 문서 링크를 함께 갱신한다.

## 2. 문서 동기화 규칙
다음 변경이 발생하면 문서를 함께 갱신한다.
- 도메인 필드/스키마 변경 -> `docs/03_domain/*`
- 상태/영속화 전략 변경 -> `docs/01_architecture/02_*`
- 기능 요구 변경 -> `docs/02_prd/*`
- 협업 규칙 변경 -> `docs/04_convention/*`

## 3. AI 코드 생성 입력 규칙
AI 요청에는 아래를 포함한다.
- 대상 파일/경로
- 변경 목적
- 제약 조건(고정 스택/금지 규칙)
- 완료 기준(acceptance criteria 또는 테스트 기준)

## 4. AI 산출물 검증 규칙
- 계층 책임 위반 여부 확인
- Client/Server 경계 위반 여부 확인
- LocalStorage key/version 규칙 준수 여부 확인
- error code/복구 경로 포함 여부 확인
- 테스트 누락 여부 확인

## 5. 리뷰 산출물 규칙
리뷰 결과는 아래 순서를 따른다.
1. Critical Issues
2. Architectural Gaps
3. Ambiguous Rules
4. Scalability Risks
5. Patch Suggestions(ADD/MODIFY/REMOVE)

## 6. 금지 규칙
- 문서 전체 재작성 지시
- 근거 없는 스택 변경 제안
- 테스트 없이 안정성 개선 주장
