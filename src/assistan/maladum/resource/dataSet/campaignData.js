// 임시 데이터 — 실제 가격은 캐릭터 보드 / 직업 보드 / 토큰 뒷면 확인 필요
// 룰북 1부(모험가 고유명사), 5부(직업), 7.1 클래스 개요 참조

export const CHARACTERS = [
    { id: "callan",   ko: "칼란 헤이우드",   en: "Callan Haywood",   race: "인간",   cost: 18, recommended: true,  note: "근접 전투·방어" },
    { id: "greet",    ko: "그리트",          en: "Greet",            race: "그로블러", cost: 16, recommended: true,  note: "잠입·수색·지원" },
    { id: "moranna",  ko: "모라나",          en: "Moranna",          race: "인간",   cost: 20, recommended: true,  note: "말라다르 마법형" },
    { id: "syrio",    ko: "시리오 펠룬",     en: "Syrio Fel'run",    race: "엘드",   cost: 18, recommended: true,  note: "명사수·정찰" },
    { id: "beren",    ko: "베렌 테미스",     en: "Beren Themis",     race: "인간",   cost: 22, note: "노련한 원로 마법사" },
    { id: "nerinda",  ko: "네린다 파샤",     en: "Nerinda Pasha",    race: "인간",   cost: 20, note: "암살·기동" },
    { id: "grogmar",  ko: "회색의 그로그마르", en: "Grogmar of the Grey", race: "오르멘", cost: 22, note: "전선 돌파 전사" },
    { id: "ariah",    ko: "아리아",          en: "Ariah",            race: "인간",   cost: 18, note: "원거리 전문", expansion: "에일과 모험" },
    { id: "artain",   ko: "아르테인",        en: "Artain",           race: "인간",   cost: 19, note: "치유·오라 지원", expansion: "에일과 모험" },
    { id: "brahm",    ko: "브람",            en: "Brahm",            race: "인간",   cost: 17, note: "노련한 전투 감각", expansion: "에일과 모험" },
    { id: "emmerik",  ko: "에메릭",          en: "Emmerik",          race: "인간",   cost: 21, note: "마법·학식", expansion: "에일과 모험" },
    { id: "galen",    ko: "갈렌",            en: "Galen",            race: "엘드",   cost: 19, note: "기동·사격", expansion: "에일과 모험" },
    { id: "hendley",  ko: "헨들리",          en: "Hendley",          race: "드웰라", cost: 19, note: "양손 곤봉 전사", expansion: "에일과 모험" },
    { id: "kriga",    ko: "크리가",          en: "Kriga",            race: "인간",   cost: 20, note: "근접 강타 여전사", expansion: "에일과 모험" },
    { id: "unger",    ko: "웅거",            en: "Unger",            race: "트레가", cost: 23, note: "거구 전선 압도", expansion: "에일과 모험" },
];

export const CLASSES = [
    { id: "sellsword",  ko: "용병",           en: "Sellsword",   cost: 8,  family: "전사",       desc: "근접·방패 방어" },
    { id: "rogue",      ko: "도적",           en: "Rogue",       cost: 8,  family: "탐색·기동", desc: "잠긴 문·함정·기습" },
    { id: "ranger",     ko: "레인저",         en: "Ranger",      cost: 9,  family: "원거리·야생", desc: "활·추적·야생" },
    { id: "brawler",    ko: "브롤러",         en: "Brawler",     cost: 8,  family: "근접·제압", desc: "맨손·둔기·밀치기" },
    { id: "prymorist",  ko: "프라이모리스트", en: "Prymorist",   cost: 12, family: "말라다르", desc: "내재·감응·원소 마법" },
    { id: "firebrand",  ko: "파이어브랜드",   en: "Firebrand",   cost: 11, family: "말라다르", desc: "화염·근접 마법 결합" },
    { id: "mentor",     ko: "멘토",           en: "Mentor",      cost: 12, family: "지원·말라다르", desc: "치유·보호·정화" },
];

// 일반 등급(Common) 장비 샘플. 실제 토큰 뒷면 숫자 기준으로 교체 필요.
export const ITEMS = [
    { id: "dagger",       ko: "단검",          en: "Dagger",          cost: 3,  slot: "weapon", kind: "근접" },
    { id: "shortsword",   ko: "단검류 장검",   en: "Short Sword",     cost: 5,  slot: "weapon", kind: "근접" },
    { id: "longsword",    ko: "장검",          en: "Long Sword",      cost: 7,  slot: "weapon", kind: "근접" },
    { id: "mace",         ko: "메이스",        en: "Mace",            cost: 6,  slot: "weapon", kind: "근접 (타격)" },
    { id: "spear",        ko: "창",            en: "Spear",           cost: 5,  slot: "weapon", kind: "근접 (장거리)" },
    { id: "bow",          ko: "활",            en: "Bow",             cost: 6,  slot: "weapon", kind: "원거리" },
    { id: "crossbow",     ko: "석궁",          en: "Crossbow",        cost: 8,  slot: "weapon", kind: "원거리 (준비)" },
    { id: "sling",        ko: "투석구",        en: "Sling",           cost: 3,  slot: "weapon", kind: "원거리" },
    { id: "shield",       ko: "방패",          en: "Shield",          cost: 4,  slot: "armour", kind: "방패" },
    { id: "leather",      ko: "가죽 갑옷",     en: "Leather Armour",  cost: 5,  slot: "armour", kind: "경갑" },
    { id: "chainmail",    ko: "사슬 갑옷",     en: "Chainmail",       cost: 8,  slot: "armour", kind: "중갑" },
    { id: "helmet",       ko: "투구",          en: "Helmet",          cost: 3,  slot: "armour", kind: "투구" },
    { id: "cloak",        ko: "망토",          en: "Cloak",           cost: 3,  slot: "armour", kind: "망토" },
    { id: "torch",        ko: "횃불",          en: "Torch",           cost: 2,  slot: "gear",   kind: "도구" },
    { id: "rope",         ko: "밧줄",          en: "Rope",            cost: 2,  slot: "gear",   kind: "도구" },
    { id: "key",          ko: "열쇠",          en: "Key",             cost: 2,  slot: "gear",   kind: "도구" },
    { id: "lockpick",     ko: "자물쇠 따개",   en: "Lockpicks",       cost: 4,  slot: "gear",   kind: "도구" },
    { id: "arrows",       ko: "화살 (탄약)",   en: "Arrows",          cost: 2,  slot: "gear",   kind: "탄약" },
    { id: "bolts",        ko: "볼트 (탄약)",   en: "Bolts",           cost: 2,  slot: "gear",   kind: "탄약" },
    { id: "healing",      ko: "치유 물약",     en: "Healing Potion",  cost: 4,  slot: "potion", kind: "물약" },
    { id: "antidote",     ko: "해독제",        en: "Antidote",        cost: 3,  slot: "potion", kind: "물약" },
    { id: "herbs",        ko: "약초",          en: "Herbs",           cost: 2,  slot: "potion", kind: "약초" },
    { id: "fungus",       ko: "버섯",          en: "Fungus",          cost: 2,  slot: "potion", kind: "약초" },
];

// 캠페인 시나리오 (엔베론의 던전 캠페인 1부 — scenarioDetails.js 매핑)
export const SCENARIOS = [
    { id: "of-coin-glory", campaign: "base", code: "입문", ko: "영광과 동전을 위하여", en: "Of Coin and Glory",     desc: "반복 플레이 가능 입문 퀘스트. 자금·경험 보충용." },
    { id: "quest-a",       campaign: "base", code: "A",    ko: "어둠 속의 비밀",       en: "Secrets in the Dark",   desc: "유물 길드 의뢰. 동굴망에서 유물 회수. 분기: 5+ → C / 4- → D." },
    { id: "quest-b",       campaign: "base", code: "B",    ko: "가보",                 en: "The Heirloom",          desc: "선택 — Q.A 목표 1 회수 시. 주민 구조 + 어둠 적용." },
    { id: "quest-c",       campaign: "base", code: "C",    ko: "새로운 힘의 부상",     en: "A New Power Rising",    desc: "유물 5+ 회수. 괴수 신체 표본 회수 + 일렁이는 그림자." },
    { id: "quest-d",       campaign: "base", code: "D",    ko: "도굴꾼들",             en: "Resurrectionists",      desc: "유물 4- 회수. 터널 지도 + 무덤 지점 수색." },
    { id: "quest-e",       campaign: "base", code: "E",    ko: "학자들의 일식",        en: "Eclipse of the Scholars", desc: "켈시온 하수도 수문 봉쇄 + 길 잃은 여행자 구조." },
];

export const CAMPAIGNS = [
    { id: "base",     ko: "엔베론의 던전",   en: "Dungeons of Enveron" },
    { id: "ale",      ko: "에일과 모험",     en: "Of Ale and Adventure" },
    { id: "oblivion", ko: "망각의 아귀",     en: "Oblivion's Maw" },
];
