# bgg4Assistant 인수인계 문서 (Maladum 모듈)

다른 PC에서 이 저장소를 받아 바로 작업을 이어갈 수 있도록 정리한 문서 묶음입니다. 최근 세션(2026-12)에서 진행한 Maladum 캠페인 모듈 작업과, 이 프로젝트에 적용되는 규칙·관행을 모두 담습니다.

## 1. 문서 구성

- [HANDOFF.md](HANDOFF.md) — 본 문서 (전체 개요·빠른 시작)
- [PROJECT_RULES.md](PROJECT_RULES.md) — 이 프로젝트에 적용되는 작업 규칙 (메모리 유래)
- [DEVLOG_MALADUM_CAMPAIGN.md](DEVLOG_MALADUM_CAMPAIGN.md) — v0.29.0 ~ v0.33.0 작업 상세 기록
- [MALADUM_DATA_MODEL.md](MALADUM_DATA_MODEL.md) — characterSheets/classSheets JSON 스키마 및 사용법
- [MALADUM_CAMPAIGNLOG_ARCHITECTURE.md](MALADUM_CAMPAIGNLOG_ARCHITECTURE.md) — CampaignLog.jsx 구조·헬퍼·주요 컴포넌트 설계
- 기존 문서 (유지): DEPLOY_GITHUB_PAGES.md, DEVLOG_APP_VERSION.md, DEVLOG_UI_REDESIGN_DICE_SYSTEM.md, DEVLOG_GM_WORKSPACE_LAYOUT_AND_IOS_PERF.md, DEVLOG_AI_GM_MAP_TOKEN_CONTROL.md, MULTIPLAYER_SETUP.md

## 2. 프로젝트 기본 정보

- **경로**: C:\Dev\ms\bgg4Assistant (git)
- **스택**: React 18, CRA 5.0.1, Tailwind CSS, lucide-react
- **빌드/배포**: `npm run build` → build/ → KimMinSik0915.github.io 저장소 main 브랜치로 push (GitHub Pages)
- **대상 디바이스**: PC·태블릿 전용. 모바일 반응형은 하지 않음.
- **버전 규칙**: 배포 전 package.json 버전만 올림. patch=버그/개선, minor=새 기능.
- **배포 상세**: [DEPLOY_GITHUB_PAGES.md](DEPLOY_GITHUB_PAGES.md) 참고.

## 3. 현재 상태 (2026-12-10 기준)

- **배포 버전**: v0.33.0
- **최근 소스 커밋**: feature/bgg/rnw @ e914d0e
- **최근 배포 커밋**: KimMinSik0915.github.io main @ 7a6f62d
- **최근 주요 변경**: Maladum 캠페인 로그 — 캐릭터 시트 + 클래스 시트 통합 UI (Phase A/B 완료)

## 4. 빠른 시작 (다른 PC에서)

1. 저장소 pull. 현재 브랜치: `feature/bgg/rnw`
2. `npm install`
3. `npm start` — 로컬 개발 서버
4. Maladum 참조 메뉴 → 캠페인 로그 탭에서 작업 결과 확인

## 5. 다음에 할 수 있는 작업 후보

- **시나리오 종료 자동화**: 3.2 규칙 (랭크 + 생존 + 주 목표 달성) 기반 XP 자동 지급
- **아이템/장비 관리**: 파티원 items 배열은 cost만 있고 UI 미완
- **시나리오별 보상 로그**: 캠페인 일지 자동 작성 보조

새 작업 전에는 반드시 유저에게 변경 범위를 먼저 설명하고 승인받을 것 (PROJECT_RULES.md 참조).

## 6. 참조 자료 위치

- **룰북 번역 표준용어**: C:\Dev\ms\tran\mal\doc\rulebook\maladum.md
- **Maladum 참조표 콘텐츠**: md로만 관리 (JSX 하드코딩 금지). JSON은 md에서 뽑아낸 파생물.
