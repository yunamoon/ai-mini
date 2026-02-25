# Log Analysis Standard

## 1. 로그 분석 표준
- 에러 그룹 키: `errorCode + stackHash`
- 원인 후보는 증거 기반 상위 3개만 제시한다.
- 후보별 신뢰도(High/Medium/Low)를 표기한다.

## 2. 분석 산출물
- `summary`: 일자별 주요 오류 요약
- `topGroups`: 빈도 상위 오류 그룹
- `suspectedCauses`: 원인 후보 목록
- `recommendedActions`: 우선 조치 제안

## 3. 결과 연결 규칙
- Critical/High 에러 그룹은 이슈 트래킹 대상으로 전환한다.
- 동일 에러 그룹이 3회 이상 반복되면 회귀 위험 경고를 생성한다.
- QA 실패로 판정된 버그 리포트 생성은 `docs/08_qa/*` 기준을 따른다.
