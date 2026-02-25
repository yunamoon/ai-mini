# Pre-Deploy Check Automation Standard

## 1. 필수 체크리스트
- 테스트 통과 상태
- lint/type-check 통과
- 문서 갱신 누락 없음
- `npm run test:unit:run` 통과
- `npm run build` 통과
- `npm run test:e2e` 통과
- 좌측 캘린더 80% / 우측 패널 20% 구조 검증 완료
- 선택 날짜에서만 `+` 버튼 노출 검증 완료
- 등록 모달 전체 화면 표시 검증 완료
- 등록 모달에서 선택 날짜/미리보기 미노출 검증 완료
- 카드 내 상태 드롭다운/수정 버튼 미노출 검증 완료
- 카드 더블클릭 상세 팝업 오픈 검증 완료
- 상세 팝업 수정 버튼 -> 수정 폼 전환 검증 완료
- 카드 Drag and Drop 상태 이동 검증 완료
- 칸반 컬럼 열기/닫기 토글 동작 검증 완료
- 업무 0건 컬럼 기본 닫힘 동작 검증 완료
- 업무 생성 시 0건 컬럼 자동 열림 동작 검증 완료
- 선택 날짜 로드 시 업무 보유 컬럼 기본 열림 동작 검증 완료
- Drag and Drop 대상 컬럼 자동 열림 동작 검증 완료

## 2. 판정 규칙
- 필수 항목 하나라도 실패 시 `BLOCKED`
- 모든 항목 통과 시 `READY`

## 3. 자동 실행 커맨드
- `npm run automation:predeploy`
- `npm run quality:all` (lint/build/unit/e2e/predeploy 일괄 실행)
- 결과: `automation/reports/pre-deploy-check-{date}.md`
