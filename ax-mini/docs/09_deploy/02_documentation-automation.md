# Documentation Automation Standard

## 1. 입력
- 변경 코드
- PR 제목/설명
- 관련 AC ID

## 2. 생성 규칙
- 도메인 스키마 영향 시 `docs/03_domain/*` 초안 생성
- 상태/영속화 변경 시 `docs/01_architecture/02_*` 초안 생성
- 기능 요구 변경 시 `docs/02_prd/*` 갱신 초안 생성
- 재현성/운영 플로우 변경 시 `docs/00_global/01_project-generation-standard.md` 갱신

## 3. 산출물 포맷
- 변경 목적
- 영향 범위
- 업데이트 대상 문서
- ADD/MODIFY/REMOVE 제안

## 4. 품질 기준
- 코드 변경과 문서 초안의 엔터티/필드명이 일치해야 한다.
- 문서 갱신 필요 변경에서 초안 누락 시 실패 처리한다.
