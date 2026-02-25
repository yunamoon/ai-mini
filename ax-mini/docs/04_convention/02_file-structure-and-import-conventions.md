# File Structure and Import Conventions

## 1. 기능 중심 배치
- 기능 코드는 `src/features/{domain}` 단위로 구성한다.
- 공통 유틸리티는 `src/shared`에 배치한다.
- 라우팅 조합은 `src/app`에만 배치한다.

## 2. 파일 배치 규칙
- `components/`: 순수 UI
- `hooks/`: UI 조합 로직
- `store/`: Zustand state/actions/selectors
- `services/`: 외부 API/브라우저 API/저장소 접근
- `model/`: 도메인 타입/규칙/검증

## 3. import 규칙
- 같은 feature 내부 import를 우선한다.
- feature 간 직접 내부 파일 import를 금지한다.
- 공통 타입/유틸은 `shared` 경유로만 참조한다.

## 4. 의존성 방향
- `app -> features -> shared`
- 역방향 의존성(`shared -> features`)을 금지한다.
- UI 레이어가 storage adapter를 직접 참조하는 것을 금지한다.

## 5. 배럴 파일 규칙
- 엔트리 공개가 필요한 경우에만 `index.ts`를 사용한다.
- 내부 구현 파일을 배럴로 과도하게 노출하지 않는다.
