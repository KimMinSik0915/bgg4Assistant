# DEVLOG: Maladum 캠페인 모듈 (v0.29.0 ~ v0.33.0)

2026-12 세션 작업 전체 기록. 다른 PC에서 이어 작업할 수 있도록 결정사항·배경·구현 포인트를 담습니다.

## 버전 타임라인

| 버전 | 주제 | 요약 |
|---|---|---|
| 0.29.0 | 캐릭터/클래스 이미지 | 파티 편성 UI에 카드 이미지 통합 |
| 0.29.1 | 이미지 비율 보정 | 캐릭터 4:3 가로, 클래스 10:3 와이드 바 |
| 0.30.0 | 캠페인 로그 탭 분할 | 4개 탭(지도·주목표·일지·파티원) |
| 0.30.1 | 공통영역 분리 | 시나리오 개요를 탭 상단 상시 표시 |
| 0.31.0 | 예산 규칙 수정 | 최초 편성 무료, 시장 영입은 유료 (기본 100) |
| 0.32.0 | Phase A 캐릭터 시트 | HP/SKILL/MAGIC/ACT peg + XP 트랙 + 시작 스킬 |
| 0.33.0 | Phase B 클래스 시트 | stat_modifiers, 랭크, 클래스 능력, 주문 슬롯, 스킬 투자 트리 |

**최종 소스 커밋**: feature/bgg/rnw @ e914d0e
**최종 배포 커밋**: KimMinSik0915.github.io main @ 7a6f62d

## 핵심 설계 결정

### 1. 캐릭터 시트 데이터는 UI 안에서만 유지
- 최초 캐릭터 선택 후에는 종이 시트를 들고 있을 필요가 없게 한다.
- 시나리오 종료 후 XP·스킬 투자를 UI에서 처리.

### 2. 데이터 파이프라인
- md(룰북/표준용어) → JSON(characterSheets.json / classSheets.json) → React 상태
- JSON은 **파생물**. 룰 변경 시 md를 수정 후 다시 추출.
- `.gitignore`가 `*.json`을 ignore하므로 `git add -f` 필요.

### 3. 예산 규칙
- **최초 파티 편성**: 캐릭터·클래스 비용 무료 (게임 룰).
- **시장 단계 영입**: 캐릭터+클래스 비용 발생.
- 파티원에 `hiredAt: "initial" | "market"` 플래그를 두고 예산 계산 시 분기.
- 초기 기본 예산: **100 길더**.

### 4. 랭크 (레벨업 아님)
- "레벨업"이라는 개념 없음. 대신 **랭크업**.
- XP 트랙은 랭크별 셀 수가 다름(`ranks` 배열).
- `currentRank(xp, ranks)` = 완료한 랭크 행 수 + 1 (최대 cap).
- 랭크 ≥ 투자 레벨 조건이 스킬 투자 게이트.

### 5. 클래스 효과 적용 규칙
- `stat_modifiers.{health,skill,magic,actions}` → **max 가감** (예: 수호자 HP +1).
- `stat_modifiers.xp` → **current XP에 1회 보너스** (예: 전략가 +3). max는 유지.
- 클래스 변경 시 보너스 재적용 방지 위해 `classBonusApplied` 플래그 사용.

### 6. 스킬 진행도 분리
- 같은 이름의 스킬이라도 **캐릭터 고유 스킬과 직업 스킬은 별개 진행도**.
- 이유: 각각의 `max_level`이 다를 수 있음.
- 상태: `charSkillLevels` / `classSkillLevels` 두 객체로 분리.
- 투자 가능 조건:
  - `canInvest = !invested && lv === cur + 1 && lv <= rank`
  - `canUninvest = lv === cur && cur > (origin === "char" ? s.level : s.default_level)`

### 7. 이미지 비율
- 캐릭터 카드: `aspect-[4/3]` (가로)
- 클래스 카드: `aspect-[10/3]` (와이드 바)
- 파일명 오타는 **보존** (디스크 실제 파일명과 일치해야 함).

## 레이아웃: 탭 구조

최상단 공통영역(항상 표시): 시나리오 명 + 시나리오 개요.

탭:
1. **지도 · 이벤트 카드 · 수색 배분** — 기존 HTML 그대로 임베드
2. **주 목표 · 특수규칙**
3. **캠페인 일지**
4. **파티원 목록** — 랭크·스탯·XP·주문·스킬 트리 전체

## 상태 저장

- `localStorage` 키: `maladum-campaign-log-v1`
- 저장 대상: 선택된 시나리오, party 배열, 예산 등.
- party[].state 스키마:
  ```
  {
    hp, skill, magic, actions,     // 현재값
    xp,                             // 현재 XP
    spells,                         // 사용/소모 슬롯
    charSkillLevels: { [skill]: n },
    classSkillLevels: { [skill]: n },
    classBonusApplied: boolean
  }
  ```

## 주요 파일

- [src/assistan/maladum/resource/dataSet/characterSheets.json](../src/assistan/maladum/resource/dataSet/characterSheets.json) — 15 캐릭터
- [src/assistan/maladum/resource/dataSet/classSheets.json](../src/assistan/maladum/resource/dataSet/classSheets.json) — 17 클래스
- [src/assistan/maladum/resource/dataSet/campaignData.js](../src/assistan/maladum/resource/dataSet/campaignData.js) — CHARACTERS/CLASSES id·cost·이미지 매핑
- [src/assistan/maladum/component/CampaignLog.jsx](../src/assistan/maladum/component/CampaignLog.jsx) — 모든 탭/컴포넌트

상세 구조는 [MALADUM_CAMPAIGNLOG_ARCHITECTURE.md](MALADUM_CAMPAIGNLOG_ARCHITECTURE.md) 참조.

## 피해야 할 함정 (이번 세션에서 실제로 밟음)

- **"레벨업"이란 단어 쓰지 말 것** — 이 룰에는 없음. 랭크업만 사용.
- **special_skills를 "기본 장비"로 오해 금지** — 시작 스킬이다. 0~3개.
- **최초 편성 비용 과금 금지** — 룰상 무료.
- **`*.json`은 ignored** — `git add -f` 필요.
- **파일명 소문자화 금지** — `.jpg`가 실제로 어떤 케이싱인지 그대로.
- **같은 이름 스킬도 캐릭터/클래스는 별도 진행도** — 합치지 말 것.

## 남은 작업 (제안)

1. **시나리오 종료 자동화** — 룰 3.2 기반 XP 자동 지급 (랭크 + 생존 + 주 목표).
2. **아이템/장비 UI** — 파티원 items 배열은 cost만 있고 UI 미완.
3. **캠페인 일지 자동 보조** — 시나리오 결과 저장 시 일지 초안 생성.

새 작업 전에는 **반드시 유저에게 범위 설명 후 승인**받을 것.
