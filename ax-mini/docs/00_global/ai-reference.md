# AI Reference - Global Constraints and Architecture Standard

## 1. 목적
이 문서는 AX Mini의 글로벌 제약과 아키텍처 표준을 정의한다.
AI 에이전트와 개발자는 본 문서를 Single Source of Truth로 사용한다.
프로젝트 재생성 표준은 `docs/00_global/01_project-generation-standard.md`를 우선 참조한다.

## 2. 고정 제약
- Runtime: Serverless
- Framework: Next.js App Router
- State: Zustand
- Persistence: LocalStorage
- Excluded: Backend, Database, Authentication

## 3. 제품 중심 구조
본 프로젝트는 칸반 중심 구조를 종료하고 캘린더 중심 구조를 채택한다.
- 메인 영역: 월간 캘린더(좌측 80%)
- 보조 영역: 업무 칸반 패널(우측 20%)

## 4. 핵심 기능
- 날짜 선택 기반 업무 목록 조회
- 업무 등록(전체 화면 팝업: 제목/Markdown 내용/상태)
- 상태 3단계(진행예정/진행중/진행완료)
- 상태별 색상 반영(캘린더 셀/목록 배지/상세 패널)
- 선택된 날짜 셀에서만 `+` 업무 등록 버튼 노출

## 5. 품질 원칙
- 날짜 클릭, 업무 등록, 상태 변경은 즉시 UI 반영
- 독립 스크롤 구조 유지
- 가로형 태블릿 기준 반응형 유지
- 불필요한 리렌더링을 방지한다.
