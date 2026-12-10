# 아이콘 없는 항목 (bgg4Assistant — 아이콘·아이템 규칙 탭)

> 생성 기준: `C:\Dev\ms\bgg4Assistant\src\assistan\maladum\resource\dataSet\icons.json` 와 `public/maladum/rulebook/icon-rules.md` 매칭 결과.

**현황**: 전체 89 항목 중 37 항목에 아이콘 매칭됨. **52 항목은 아이콘 없음**.

---

## 아이콘 규칙 섹션에서 매칭 실패 (38)

대부분 게임에 그래픽 토큰이 없는 규칙 개념(문법성 아이콘, 상태 플래그, 특수 룰 등). 필요한 것만 별도 디자인/수급 필요.

- 탄약 (Ammunition)
- 균형 잡힘 (Balanced)
- 책 (Book)
- 제작 - 자원 (Crafting - Resource)
- 둔중함 (Cumbersome)
- 어둠/빛 (Darkness/Light)
- 일회용/버림 (Discard)
- 무비용 (Effortless)
- 부동 (Immobile)
- 파괴 불가 (Indestructible)
- 무한 탄약 (Infinite Ammo)
- 열쇠 (Key)
- 지속 효과 (Lasting Effect)
- 장소 한정 (Location-Specific)
- 위험천만 (Hazardous)
- 고요함 (Lull)
- 숨겨진 장소 (Hidden Location)
- 주인 (Master)
- 무리 (Pack)
- 패리 (Parry)
- 준비 (Preparation)
- 정화 (Purification)
- 등급 (Rank)
- 장병기/사거리 (Reach)
- 반응형 (Reactive)
- 재생 (Regeneration - 핀 종류)  ← 괄호 안 추가 설명 때문. 파서 개선 후 Regeneration 아이콘 수급 시 매칭 가능
- 휴식 (Rest)
- 회복제 (Restoration)
- 보복 (Retaliation)
- 험지 (Rough Ground)
- 방패 막기 (Shield Block)
- 기술 (Skill)
- 비축품 (Stash)
- 함정 (Trap)
- 불안정 (Unreliable)
- 비인가 (Unsanctioned)
- 흡혈 (Vampiric - 핀 종류)  ← 괄호 안 추가 설명 때문. 파서 개선 후 Vampiric 아이콘 (기존 vampiric.png) 매칭 가능
- 불안정 폭발 (Volatile)

## 특수 아이템 노트에서 매칭 실패 (14)

특수 아이템은 보통 아이콘이 아니라 **카드 자체**로 존재. 아이콘 매칭이 아닌 **카드 이미지**를 수급하는 것이 더 적절할 수 있음.

- 치유 지식 (Healing Knowledge)
- 아다만틴 영약 (Adamantine Elixir)
- 축복받은 성수 (Blessed Water)
- 야영 장비 (Camping Gear)
- 인식의 강장제 (Cordial of Cognisance)
- 악마의 망토 (Daemon Mantle)
- 문 부수개 (Doorbuster)
- 가스 함정 (Gas Trap)
- 말라다르의 연감 (Maladaar's Almanac)
- 신비한 마도서 (Mystic Grimoire)
- 망각의 메아리 (Oblivion's Echo)
- 지배의 홀 (Sceptre of Dominion)
- 짐꾼의 썰매 (Sledge of Burden)
- 망령의 서 (Tome of Revenance)

---

## 제안되는 수급 전략

| 수준 | 대상 | 방법 |
|---|---|---|
| 쉬움 | 흡혈, 재생 | **이미 프로젝트에 vampiric.png가 있음**. 파서가 괄호 추가 설명을 걸러내도록 수정하면 바로 매칭. 재생도 regeneration 아이콘 수급하면 됨 |
| 중간 | 열쇠, 함정, 책, 횃불류, 숨겨진 장소 | 룰북 PDF의 작은 심볼 크롭 또는 game-icons.net 비슷한 느낌으로 대체 |
| 어려움 | 규칙 플래그 (Effortless, Reactive, Immobile 등) | 애초에 전용 그래픽 없음. 룰북에서는 텍스트로만 표현. 필요 시 자체 디자인 |
| 특수 | 아이템 카드 14종 | BGG의 카드 스캔 이미지 활용 (별도 섹션으로 "카드 뷰" 분리 권장) |
