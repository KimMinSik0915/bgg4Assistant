# CampaignLog.jsx 구조

파일: [src/assistan/maladum/component/CampaignLog.jsx](../src/assistan/maladum/component/CampaignLog.jsx)

## 레이아웃

```
[시나리오 명 + 개요]         ← 상시 표시
[탭 네비: 지도 / 주목표 / 일지 / 파티원]
[선택된 탭 콘텐츠]
```

탭 상태: `activeTab` 로컬 state.

## 영속화

- **STORAGE_KEY** = `"maladum-campaign-log-v1"`
- `localStorage`에 저장되는 것: 선택 시나리오, party, 예산 등

## 주요 헬퍼

### 시트 조회
```js
const CHARACTER_SHEETS = characterSheetsData.reduce((acc, c) => (acc[c.id] = c, acc), {});
const CLASS_SHEETS     = classSheetsData.reduce((acc, c) => (acc[c.id] = c, acc), {});
const getCharacterSheet = (charId)  => charId  ? CHARACTER_SHEETS[charId] : null;
const getClassSheet     = (classId) => classId ? CLASS_SHEETS[classId]   : null;
```

### 유효 max 계산
```js
const effMax = (sheet, classSheet, stat) => {
  if (!sheet) return 0;
  const base = sheet[stat === "hp" ? "health" : stat]?.max ?? 0;
  const mod  = classSheet?.stat_modifiers?.[stat === "hp" ? "health" : stat] || 0;
  return Math.max(0, base + mod);
};
```

### 현재 랭크
```js
const currentRank = (xp, ranks) => {
  if (!ranks?.length) return 1;
  let remaining = xp;
  for (let i = 0; i < ranks.length; i++) {
    if (remaining < ranks[i]) return i + 1;
    remaining -= ranks[i];
  }
  return ranks.length;
};
```

### 멤버 초기 상태
```js
const initMemberState = (sheet) => sheet ? {
  hp: sheet.health.default,
  skill: sheet.skill.default,
  magic: sheet.magic.default,
  actions: sheet.actions.default,
  xp: sheet.xp.default,
  spells: 0,
  charSkillLevels: initCharSkillLevels(sheet),
  classSkillLevels: {},
  classBonusApplied: false,
} : null;
```

### 클래스 효과 적용
```js
const applyClassToState = (state, classSheet, alreadyApplied) => {
  // classSkillLevels 초기화 + (alreadyApplied가 false일 때만) xp 보너스 가산
};
```

## 예산 계산

```js
const spent = useMemo(() => {
  let s = 0;
  for (const m of party) {
    if (m.hiredAt === "market") {
      const ch = CHARACTERS.find(c => c.id === m.charId);
      const cl = CLASSES.find(c  => c.id === m.classId);
      if (ch) s += ch.cost;
      if (cl) s += cl.cost;
    }
    for (const it of (m.items || [])) s += (it.cost || 0);
  }
  return s;
}, [party]);
```

`hiredAt === "initial"`은 비용 0.

## 클래스 교체 처리

`updateMember(idx, patch)`에서 `classId` 변경 감지 시:
1. 기존 state가 없으면 캐릭터 시트로 `initMemberState` 호출
2. 새 클래스 시트로 `applyClassToState` 호출 (xp 보너스 1회성, classSkillLevels 재초기화)
3. `classBonusApplied` 플래그로 중복 적용 방지

## 주요 컴포넌트

- **PegRow** — 스탯 peg(채워진 점 = 현재, 빈 점 = 최대) + ± 버튼
- **XpTrack** — 랭크 행별 줄바꿈, 각 행에 "Rank N" 라벨
- **SpellSlotTrack** — fuchsia 색조, 시전자 전용, XP와 동일 구조
- **SpecialSkillsList** — 캐릭터 시작 스킬 뱃지
- **ClassAbilities** — innate_abilities + innate_spells 뱃지
- **SkillTree** — 캐릭터/클래스 스킬 각각 별도 행. 레벨 peg 클릭으로 투자/해제. 랭크 게이트.
- **PartyRosterTab** — 위 컴포넌트를 조합한 멤버 카드

## SkillTree 투자 로직

```js
const canInvest   = !invested && lv === cur + 1 && lv <= rank;
const canUninvest = lv === cur && cur > (origin === "char" ? s.level : s.default_level);
```

- 다음 레벨 1칸씩만 투자 가능
- 현재 랭크 이하까지만 투자 가능
- 시작 레벨(캐릭터의 level 또는 클래스의 default_level) 미만 해제 불가

## UI 색상 컨벤션

- HP: red
- SKILL: sky
- MAGIC: violet
- ACTIONS: amber
- XP: emerald
- Spells: fuchsia
- 투자 가능 peg: 붉은 하이라이트 / 투자 불가(랭크 부족): 회색
