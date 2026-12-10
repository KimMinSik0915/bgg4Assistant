# Maladum 데이터 모델

캐릭터·클래스 시트 JSON 스키마와 사용 규칙.

## characterSheets.json

위치: [src/assistan/maladum/resource/dataSet/characterSheets.json](../src/assistan/maladum/resource/dataSet/characterSheets.json)

```jsonc
{
  "id": "callan",            // 고유 id (CHARACTERS와 매칭)
  "name_ko": "칼란",
  "cost": 54,                // 길더 (시장 영입 시에만 과금)
  "health":  { "default": 8, "max": 10 },
  "skill":   { "default": 4, "max": 6 },
  "magic":   { "default": 0, "max": 0 },
  "actions": { "default": 3, "max": 3 },
  "xp": {
    "default": 0,
    "max": 15,               // 전체 상한
    "max_rank": 4,           // 도달 가능한 최대 랭크
    "ranks": [3, 4, 4, 4]    // 각 랭크 완료에 필요한 XP (= 랭크당 셀 수)
  },
  "special_skills": [        // 시작 스킬 (0~3개)
    {
      "name": "quick_draw",
      "name_ko": "속사",
      "type": "active",      // active | passive | …
      "category": "combat",
      "level": 1,
      "max_level": 3,
      "in_armour_slot": false
    }
  ]
}
```

- 캐릭터 cost 범위: 54~90 길더
- 파일 수: 15
- `special_skills`는 시작 스킬이지 장비가 아님.

## classSheets.json

위치: [src/assistan/maladum/resource/dataSet/classSheets.json](../src/assistan/maladum/resource/dataSet/classSheets.json)

```jsonc
{
  "id": "rook",
  "name_ko": "룩",
  "cost": 15,                // 길더 (시장 영입 시만)
  "stat_modifiers": {
    "health": 0,             // 캐릭터 max에 가감
    "skill": 0,
    "magic": 1,
    "actions": 0,
    "xp": 3,                 // 1회성: current xp에만 보너스 (max 영향 X)
    "unarmed_combat": 0
  },
  "innate_abilities": ["eagle_eye", "…"],
  "innate_spells": ["…"],
  "spells": {                // 시전자 전용
    "max": 6,
    "max_rank": 3,
    "ranks": [2, 2, 2]
  },
  "skills": [                // 직업 스킬 진행도
    {
      "name": "arcana",
      "name_ko": "비술",
      "default_level": 0,
      "max_level": 3
    }
  ]
}
```

- 클래스 cost 범위: 5~20 길더
- 파일 수: 17
- 시전자 클래스(유다이몬, 프라이모리스트, 룩, 마구스, 성기사)만 `spells` 보유

## campaignData.js — CHARACTERS/CLASSES

- id + cost + 이미지 경로만 담는 얕은 배열
- 이미지:
  - 캐릭터: `${CHA_IMG}/<slug>.jpg`
  - 클래스: `${CL_IMG}/<slug>.jpg`
- **파일명 오타가 있어도 디스크 실제 파일명과 맞춰 유지** (예: 실제 이미지 파일이 오타면 campaignData.js도 오타 유지)

## 추가·수정 가이드

### 새 캐릭터 추가
1. `characterSheets.json`에 엔트리 추가
2. `campaignData.js`의 CHARACTERS에 `{ id, name_ko, cost, image }` 추가
3. 이미지 파일을 `CHA_IMG` 경로에 배치 (디스크 파일명 그대로)
4. `git add -f` (JSON이 ignore 대상)

### 새 클래스 추가
위와 동일, classSheets/CLASSES로.

### stat_modifiers 해석 규칙 (중요)
- health/skill/magic/actions/unarmed_combat → **max 가감**
- xp → **current XP 보너스 (1회성)**
- 클래스 변경 시 보너스 재적용 방지 → `state.classBonusApplied` 플래그 활용
