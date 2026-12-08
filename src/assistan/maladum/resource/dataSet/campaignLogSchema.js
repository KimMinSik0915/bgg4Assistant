// 엔베론의 던전 (Dungeons of Enveron) — 캠페인 일지 스키마
// 참조: maladum 표준용어 v1.3, 캠페인 일지 참조 카드

// 지연 트랙 (Delay Track) — 12칸, 4/7/10/12는 빨간 칸
export const DELAY_TRACK = {
    total: 12,
    redSlots: [4, 7, 10, 12], // 1-indexed
    rule: "이 수치만큼 시작 공포를 증가시킵니다. 채워진 빨간 칸 1개마다 마법 주사위를 굴려, 공포 트래커 맨 아래에서부터 나온 눈만큼 빈 칸을 세어 올라간 자리에 초록색 페그 1개를 꽂습니다. 게임 도중 공포가 상승하여 초록색 페그가 교체될 때마다 즉시 추가 이벤트 카드 1장을 뽑아 해결합니다.",
};

// 업적 (Achievements)
// type: "check" | "number" | "slots" (여러 번호 칸) | "apprentice" (복합)
export const ACHIEVEMENTS = [
    { id: "relics",         ko: "유물 회수",             en: "Relics Retrieved",         type: "number" },
    { id: "occult",         ko: "비전 연구물",            en: "Occult Paraphernalia",    type: "check"  },
    { id: "favour",         ko: "은혜를 입음",            en: "Favour Owed",             type: "check"  },
    { id: "skeletal",       ko: "해골의 흔적",            en: "Skeletal Trails",         type: "check"  },
    { id: "entryPoints",    ko: "지도에 표시된 등장 지점", en: "Entry Points Mapped",     type: "slots", slots: 6 },
    { id: "gravesSearched", ko: "수색한 무덤 지점",       en: "Grave Points Searched",   type: "number" },
    { id: "invaders",       ko: "탈출한 침략자",          en: "Escaped Invaders",        type: "number" },
    { id: "corpses",        ko: "조사한 시신",            en: "Corpses Examined",        type: "number" },
    { id: "unwilling",      ko: "억지로 끌려온 견습생",    en: "Unwilling Apprentice",    type: "check"  },
    { id: "troll",          ko: "트롤 격퇴",             en: "Troll Defeated",          type: "check"  },
    { id: "sanctified",     ko: "성별된 방",             en: "Sanctified Rooms",        type: "number" },
    { id: "thinning",       ko: "무리 솎아내기",          en: "Thinning the Horde",      type: "number" },
    { id: "apprentice",     ko: "견습생",               en: "Apprentice",               type: "apprentice" },
];

// 말라건트 격퇴 (Defeating the Malagaunt) — 6칸
export const MALAGAUNT_DEFEATS = {
    total: 6,
    rule: "말라건트(Malagaunt)가 게임에 등장할 때마다, 이곳에 표시된 칸 1개당 이벤트 덱에서 이벤트 카드 1장을 게임에서 제거한 뒤 덱을 다시 섞습니다.",
};

// 보상 (Rewards)
// type: "check" | "number" (단일 수치)
export const REWARDS = [
    {
        id: "ongoing", ko: "지속적인 연구", en: "Ongoing Research", type: "check",
        desc: "매 시장 단계마다 '사령 지식 보상' 중 아직 표시되지 않은 첫 번째 항목을 표시합니다.",
    },
    {
        id: "wisdom", ko: "던전 탐험가의 지혜", en: "Dungeoneer's Wisdom", type: "number",
        desc: "이 합계 수치를 1 감소시켜 함정 토큰 1개 또는 함정 카드 1장을 아무 효과 없이 버릴 수 있습니다.",
    },
    {
        id: "soulshield", ko: "영혼 방패", en: "Soulshield", type: "check",
        desc: "'X' 표시가 된 아이템이 파손되지 않고 플레이 중인 동안, 모험가들은 해당 해골/죽음 아이콘 카드 효과에 저항할 때 무료 마법 페그 1개를 얻습니다. 소지자는 공포 유발 특성을 얻습니다(레버넌트는 이 효과에 면역이 아닙니다).",
    },
    {
        id: "aid", ko: "원조 제안", en: "Offer of Aid", type: "check",
        desc: "명성 1을 소모해 '사경을 헤맴(생환 판정)' 주사위 굴림을 재굴림. 구조 임무 전 주민 보드 3장을 무작위로 뽑아 1명의 설득 수치만큼 명성(최소 1)을 소모해 합류 가능.",
    },
    {
        id: "guild", ko: "길드 인맥", en: "Guild Contacts", type: "check",
        desc: "매 게임 종료 후 무작위로 직업 보드 2장. 이 보드들의 '캠페인 단계 기술'을 기술 페그 대신 명성 소모로 원하는 레벨로 사용 가능.",
    },
];

// 사령 지식 보상 (Necrotic Knowledge Rewards)
// slots = 체크 칸 수
export const NECROTIC_KNOWLEDGE = [
    {
        id: "tactical", ko: "전술적 통찰", en: "Tactical Insight", slots: 2,
        desc: "표시된 칸 1개당 이벤트 덱에 랭크/베테랑 카드 1장을 추가합니다.",
    },
    {
        id: "graverobbery", ko: "도굴", en: "Graverobbery", slots: 1,
        desc: "무덤 지점 위에 서 있지 않고 접촉한 상태에서 일반 수색 수행 시, 토큰 1개를 추가로 뽑은 뒤 둘 중 1개를 선택해 버립니다(함정 토큰은 버릴 수 없습니다).",
    },
    {
        id: "poisonRes", ko: "독 저항", en: "Poison Resistance", slots: 1,
        desc: "모험가는 중독 판정 굴림 직후 반응으로 기술 페그 1개를 소모해 그 효과를 무시할 수 있습니다.",
    },
    {
        id: "targetWeak", ko: "약점 포착", en: "Target Weakness", slots: 2,
        desc: "표시된 칸 수 이하의 랭크를 가진 레버넌트를 대상으로 한 공격 굴림 직후 반응으로 기술 페그 1개를 소모해 피해 1을 입힐 수 있습니다.",
    },
    {
        id: "telltale", ko: "결정적 징후", en: "Telltale Signs", slots: 2,
        desc: "모험가는 자신의 랭크 이하 레벨까지 '추적(Tracking)' 기술을 사용할 수 있습니다.",
    },
    {
        id: "combatExp", ko: "전투 경험", en: "Combat Experience", slots: 1,
        desc: "모험가는 레버넌트를 공격할 때 매 굴림마다 빈 면(Blank) 주사위 1개를 재굴림할 수 있습니다.",
    },
    {
        id: "hallowing", ko: "축성 의식", en: "Hallowing Ritual", slots: 1,
        desc: "기본 행동 1회를 사용하여 마법 페그 1개를 소모해 자신이 서 있는 칸의 무덤 지점을 비활성화할 수 있습니다. 해당 무덤 지점 위에 알림 카운터를 놓아 표시합니다.",
    },
];

// 초기 상태 생성자
export function createInitialCampaignLog() {
    const achievements = {};
    for (const a of ACHIEVEMENTS) {
        if (a.type === "check") achievements[a.id] = false;
        else if (a.type === "number") achievements[a.id] = 0;
        else if (a.type === "slots") achievements[a.id] = new Array(a.slots).fill(false);
        else if (a.type === "apprentice") achievements[a.id] = { freed: false, defeated: false, name: "" };
    }
    const rewards = {};
    for (const r of REWARDS) {
        rewards[r.id] = r.type === "number" ? 0 : false;
    }
    const necrotic = {};
    for (const n of NECROTIC_KNOWLEDGE) {
        necrotic[n.id] = new Array(n.slots).fill(false);
    }
    return {
        delayTrack: new Array(DELAY_TRACK.total).fill(false),
        achievements,
        malagauntDefeats: new Array(MALAGAUNT_DEFEATS.total).fill(false),
        rewards,
        necrotic,
    };
}
