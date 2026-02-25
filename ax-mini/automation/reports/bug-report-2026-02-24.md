# Bug Report

- date: 2026-02-24
- generatedAt: 2026-02-23T15:08:01.694Z
- source: automation/input/qa-failures.sample.json
- uniqueBugCount: 1

## Bugs
### BUG-20260224-001 - 업무 등록 후 칸반 반영 지연
- severity: high
- environment: local
- errorCode: TASK-101
- reproSteps:
1. 캘린더 날짜 선택
2. 업무 등록
3. 칸반 확인
- expected: 즉시 반영
- actual: 약 2초 지연
- attachments: screenshots/task-delay.png
