# Design Specification

## 1. 문서 목적

본 문서는 Copilot/Codex 스타일 학습 어시스턴트의 UI 디자인 기준을 정의한다.

---

## 2. 화면 구조

- 좌측: 대화 세션/문제 목록
- 중앙: 대화 스레드
- 하단: 입력창 + 모드 상태
- 우측(선택): 힌트 레벨/학습 요약 패널

---

## 3. 컴포넌트 정의

- `ChatMessage`
- `HintLevelBadge`
- `DiffBlock`
- `ConceptCard`
- `SafetyNotice`
- `ModeSwitch` (solving/correction/concept/qa)

---

## 4. 시각 토큰

### 4.1 Color

- `--bg-primary`: #0B1020
- `--bg-elevated`: #131A2E
- `--text-primary`: #EAF0FF
- `--text-muted`: #9FB0D8
- `--accent`: #4DA3FF
- `--success`: #34D399
- `--warn`: #F59E0B
- `--danger`: #F87171

### 4.2 Typography

- Base: `Pretendard`, `Inter`, sans-serif
- Code: `JetBrains Mono`, monospace
- 본문 기본 크기: 15~16px
- 코드: 13~14px

### 4.3 Spacing

- 4px 기반 스케일 (4/8/12/16/24/32)
- 메시지 카드 패딩: 12~16

---

## 5. 상호작용 규칙

- 힌트 레벨 상승은 사용자 액션 기반
- 정답 버튼은 기본 비활성/요청 시 활성
- diff 블록은 추가/삭제 색상 명확 구분
- 안전 차단 응답은 항상 시각적으로 별도 강조

---

## 6. 반응형 기준

- Desktop: 3패널 가능
- Tablet: 우측 패널 접기
- Mobile: 단일 스레드 우선, 보조 패널 drawer 처리

---

## 7. 콘텐츠 시각화 규칙

- 힌트: 단계 배지 + 2줄 내 설명
- 코드 교정: diff 우선, 설명 최소화
- 개념: 카드 1~2개 + 예제 1개
- 정답: 명시 요청 시만 표시

---

## 8. 안전 메시지 디자인

- `SafetyNotice`는 빨간 경고보다 중립적 안내형 톤 사용
- 문구는 짧고 차분하게 유지
- 즉시 코딩 주제로 전환 CTA 제공

---

## 9. 관련 문서

- UX: `docs/05_ux/00_copilot-ux.md`
- Convention: `docs/04_convention/00_response-conventions.md`
- PRD: `docs/02_prd/00_product-requirements.md`
