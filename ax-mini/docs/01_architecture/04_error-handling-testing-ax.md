# Error Handling, Testing, and AX Automation Standard

## 1. 에러 처리 계층
- UI: 사용자 친화 메시지와 재시도 액션 제공
- Store/Service: 에러 타입을 도메인 에러로 매핑
- Storage: parse/schema/quota/unavailable 원인 분리 전달

## 2. 테스트 최소 기준
- Unit: task validation, 상태 전이, 날짜 매핑 함수
- Integration: 날짜 선택-패널 동기화, 등록 즉시 반영
- Interaction: 날짜 클릭, 상태 변경, Markdown 입력/미리보기

## 3. AX 자동화 초점
- QA 자동화: 캘린더 중심 사용자 시나리오
- PR 리뷰 자동화: 레이아웃/상태 반영 위반 탐지
- 성능 모니터링: 월 전환/패널 갱신/등록 반응 속도
