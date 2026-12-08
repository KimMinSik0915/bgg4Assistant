// 엔베론의 던전 (Dungeons of Enveron) — 캠페인 일지 스키마
// 데이터 소스: doc/rulebook/maladum_campaign_log_v1.md
// 파싱 → campaignLog.json → 여기서 re-export (하드코딩 금지)
import campaignLogData from "./campaignLog.json";

export const DELAY_TRACK = campaignLogData.delayTrack;
export const ACHIEVEMENTS = campaignLogData.achievements;
export const MALAGAUNT_DEFEATS = campaignLogData.malagauntDefeats;
export const REWARDS = campaignLogData.rewards;
export const NECROTIC_KNOWLEDGE = campaignLogData.necroticKnowledge;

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
