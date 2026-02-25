# Layered Directory Structure Standard

## 1. 표준 구조
```text
src/
  app/
    layout.tsx
    page.tsx
  features/
    calendar/
      components/
    tasks/
      components/
      store/
    weather/
      components/
  shared/
    storage/
    types/
    ui/
```

## 2. 책임 분리
- `app/page.tsx`: 헤더 + 캘린더/패널 80:20 조합
- `features/calendar/components`: 월간 그리드, 날짜 선택, 선택 날짜 액션
- `features/tasks/components`: 칸반 컬럼, 카드 상세/수정 팝업 UI, 등록 모달 UI
- `features/tasks/store`: 업무/선택 날짜/모달 상태 영속화
- `features/weather/components`: 헤더 날씨 위젯
