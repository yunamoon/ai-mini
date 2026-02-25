# QA Test Case and Execution Standard

## 1. 필수 검증 범위
- 캘린더 날짜 클릭 -> 우측 패널 동기화
- 업무 등록 -> 목록/캘린더 즉시 반영
- 상태 변경 -> 배지/셀 색상 동기화
- Markdown 입력 -> 상세보기/수정 폼 데이터 동기화

## 2. 실패 처리
- 문서 AC 누락 시 QA 케이스 생성 중단
- 재현 스텝과 스크린샷을 자동 첨부

## 3. 자동 실행 커맨드
- 일일 QA 리포트 생성: `npm run automation:qa`
- 버그 리포트 생성: `npm run automation:bug -- automation/input/qa-failures.sample.json`
