# Code Review Automation Standard

## 1. 입력
- PR diff
- 변경 파일 목록
- 아키텍처/도메인/컨벤션 문서

## 2. 분석 규칙
- 아키텍처 위반 탐지:
  - UI에서 LocalStorage 직접 접근
  - Server Component의 브라우저 API 접근
  - 도메인 규칙/검증 누락
- 리스크 등급: Critical/High/Medium/Low

## 3. 출력 형식
- Findings를 우선 제시한다.
- 각 finding은 파일 경로, 영향도, 수정 제안을 포함한다.
- 요약은 findings 이후에만 제공한다.

## 4. 차단 규칙
- Critical finding 미해결 시 머지 차단
- High finding 다수 발생 시 수동 리뷰 승격
