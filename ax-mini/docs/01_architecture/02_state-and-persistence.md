# State and Persistence Standard

## 1. Store 구조
- `tasks: TaskItem[]`
- `selectedDateKey: string`
- `isCreateModalOpen: boolean`
- `addTask`, `updateTask`, `updateTaskStatus`, `openCreateModal`, `closeCreateModal`

## 2. LocalStorage 규칙
- key: `axmini:calendar:tasks`
- key: `axmini:calendar:selected-date`
- 모달 열림 상태는 영속화하지 않는다.

## 3. 반영 규칙
- 선택 날짜 변경 시 패널 데이터 동기화
- 상태 변경 시 컬럼 자동 반영
- 등록 완료 시 모달 닫힘 + 캘린더/패널 즉시 갱신
