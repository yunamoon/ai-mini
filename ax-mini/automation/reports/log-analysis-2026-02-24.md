# Log Analysis Report

- date: 2026-02-24
- generatedAt: 2026-02-23T15:07:52.662Z
- source: automation/input/error.sample.log
- analyzedLines: 3
- groupedErrors: 2

## topGroups
### 1. TASK-101 (2)
- stackHash: 359bf5e4
- confidence: Medium
- samples:
  - 2026-02-23T12:00:00Z ERROR TASK-101 failed to update status at TaskSidePanel:120
  - 2026-02-23T12:01:00Z ERROR TASK-101 failed to update status at TaskSidePanel:121

### 2. WX-500 (1)
- stackHash: 55416a91
- confidence: Low
- samples:
  - 2026-02-23T12:02:00Z ERROR WX-500 weather fetch failed at HeaderWeatherWidget:88

## recommendedActions
- 빈도 상위 그룹부터 재현 테스트 추가
- 동일 errorCode 반복 시 회귀 위험 경고 발행
- Critical/High 그룹은 이슈 자동 생성 연동
