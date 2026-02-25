# Code and Naming Conventions

## 1. 네이밍 규칙
- Component: `PascalCase.tsx`
- Hook: `use{Name}.ts`
- Store: `{domain}.store.ts`
- Type: `{entity}.types.ts`

## 2. 함수 규칙
- 단일 책임 유지
- 부수효과와 순수 로직 분리
- action 이름은 동사 기반(`addTask`, `updateTaskStatus`, `setSelectedDateKey`)

## 3. 금지 패턴
- UI 내부 복잡한 데이터 변환 로직
- 상태 스키마와 문서 불일치
- 검증 없는 상태값 업데이트
