import { useState, useEffect } from "react";
import { BookMarked, ListOrdered, BookOpenText, Package, HelpCircle } from "lucide-react";

import IconReference from "./reference/IconReference";
import RoundActionsRef from "./reference/RoundActionsRef";
import CombatMagicRef from "./reference/CombatMagicRef";
import StatusEffectsRef from "./reference/StatusEffectsRef";
import NpcPostGameRef from "./reference/NpcPostGameRef";
import AdventurerActionsRef from "./reference/AdventurerActionsRef";
import TerrainPartyRef from "./reference/TerrainPartyRef";
import IconRulesRef from "./reference/IconRulesRef";
import SpellsSkillsRef from "./reference/SpellsSkillsRef";
import OverviewRef from "./reference/OverviewRef";
import CoreConceptsRef from "./reference/CoreConceptsRef";
import QuestCampaignRef from "./reference/QuestCampaignRef";
import FaqRef from "./reference/FaqRef";
import CombatPostGameRef from "./reference/CombatPostGameRef";
import GlobalSearch from "./reference/GlobalSearch";

const CATEGORIES = [
    {
        id: "intro",
        label: "입문·개요",
        icon: BookMarked,
        desc: "처음 접할 때 읽는 소개·세계관",
        sections: [
            { id: "overview", title: "게임 개요",   Component: OverviewRef },
            { id: "core",     title: "핵심 개념",   Component: CoreConceptsRef },
        ],
    },
    {
        id: "quickref",
        label: "빠른 참조",
        icon: ListOrdered,
        desc: "플레이 중 즉시 참조하는 요약 치트시트",
        layout: "tabs",
        sections: [
            { id: "round",  title: "라운드·행동", Component: RoundActionsRef },
            { id: "combat", title: "전투·마법",   Component: CombatMagicRef },
            { id: "status", title: "상태 이상",   Component: StatusEffectsRef },
            { id: "npc",    title: "NPC·사후",    Component: NpcPostGameRef },
        ],
    },
    {
        id: "rules",
        label: "상세 규칙",
        icon: BookOpenText,
        desc: "룰 해석 필요할 때 보는 전체 룰북 본문",
        sections: [
            { id: "adventurer",  title: "행동·기술·마법",         Component: AdventurerActionsRef },
            { id: "terrain",     title: "지형·파티",              Component: TerrainPartyRef },
            { id: "quest",       title: "퀘스트·캠페인",          Component: QuestCampaignRef },
            { id: "combat-post", title: "전투 세부·사후 정산 상세", Component: CombatPostGameRef },
        ],
    },
    {
        id: "compendium",
        label: "사전·일람",
        icon: Package,
        desc: "특정 요소를 찾아볼 때 검색 가능한 데이터",
        sections: [
            { id: "spellsskills", title: "주문·기술 사전",    Component: SpellsSkillsRef },
            { id: "iconrules",    title: "아이콘·아이템 규칙", Component: IconRulesRef },
            { id: "icons",        title: "아이콘",            Component: IconReference },
        ],
    },
    {
        id: "faq",
        label: "FAQ·정오표",
        icon: HelpCircle,
        desc: "Q&A·공식 수정 사항",
        sections: [
            { id: "faq", title: "FAQ·정오표", Component: FaqRef },
        ],
    },
];

export default function ReferenceManager() {
    const [tab, setTab] = useState("intro");
    const [query, setQuery] = useState("");
    const [subTab, setSubTab] = useState({});  // { [categoryId]: sectionId }
    const active = CATEGORIES.find(c => c.id === tab) || CATEGORIES[0];
    const hasQuery = (query || "").trim().length > 0;
    const activeSubId = subTab[active.id] || active.sections[0]?.id;

    useEffect(() => {
        if (active.layout === "tabs" && !subTab[active.id]) {
            setSubTab(s => ({ ...s, [active.id]: active.sections[0].id }));
        }
    }, [active, subTab]);

    const scrollTo = (id) => {
        const el = document.getElementById(`sec-${id}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
        <div className="flex flex-col gap-4">
            {/* 상단 통합 검색 바 */}
            <GlobalSearch query={query} onQueryChange={setQuery} />

            {/* 검색 중이 아닐 때만 카테고리 뷰 표시 */}
            {!hasQuery && (
                <>
                    {/* 카테고리 탭 바 */}
                    <div className="sticky top-14 z-30 -mx-3 px-3 py-2 bg-[#0a0118]/90 backdrop-blur-sm sm:static sm:bg-transparent sm:backdrop-blur-none sm:mx-0 sm:px-0 sm:py-0">
                        <div className="inline-flex w-full flex-wrap gap-1 rounded-xl bg-white/[0.03] p-1 ring-1 ring-white/10 sm:w-auto">
                            {CATEGORIES.map(c => {
                                const Icon = c.icon;
                                const activeCat = c.id === tab;
                                return (
                                    <button key={c.id} type="button"
                                        onClick={() => setTab(c.id)}
                                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${activeCat ? "bg-gradient-to-r from-rose-500/80 to-fuchsia-500/80 text-white shadow" : "text-slate-300 hover:bg-white/5"}`}>
                                        <Icon className="w-3.5 h-3.5" />
                                        {c.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 카테고리 설명 + (바로가기 or 서브탭) */}
                    <div className="flex flex-col gap-2">
                        <div className="text-[11px] text-slate-500 px-1">{active.desc}</div>
                        {active.sections.length > 1 && active.layout === "tabs" && (
                            <div className="flex flex-wrap gap-1 rounded-xl bg-white/[0.03] p-1 ring-1 ring-white/10">
                                {active.sections.map(s => {
                                    const on = s.id === activeSubId;
                                    return (
                                        <button key={s.id} type="button"
                                            onClick={() => setSubTab(st => ({ ...st, [active.id]: s.id }))}
                                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${on ? "bg-gradient-to-r from-rose-500/70 to-fuchsia-500/70 text-white shadow" : "text-slate-300 hover:bg-white/5"}`}>
                                            {s.title}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        {active.sections.length > 1 && active.layout !== "tabs" && (
                            <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.02] p-2">
                                <span className="text-[10px] uppercase tracking-widest text-rose-300/60 self-center px-1.5">바로가기</span>
                                {active.sections.map(s => (
                                    <button key={s.id} type="button"
                                        onClick={() => scrollTo(s.id)}
                                        className="rounded-md bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.08]">
                                        {s.title}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 섹션 영역: tabs 레이아웃은 선택된 1개만, 기본은 세로 나열 */}
                    {active.layout === "tabs" ? (
                        <div>
                            {active.sections
                                .filter(s => s.id === activeSubId)
                                .map(s => (
                                    <section key={s.id} id={`sec-${s.id}`}>
                                        <s.Component />
                                    </section>
                                ))}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-10 [overflow-anchor:none]">
                            {active.sections.map((s, i) => (
                                <section key={s.id} id={`sec-${s.id}`} className="scroll-mt-28 [overflow-anchor:none]">
                                    {active.sections.length > 1 && (
                                        <div className="mb-3 flex items-center gap-3">
                                            <h2 className="text-xl font-bold text-white">{s.title}</h2>
                                            <div className="flex-1 h-px bg-gradient-to-r from-rose-400/40 to-transparent" />
                                            <span className="text-[10px] font-mono text-slate-500">{i + 1} / {active.sections.length}</span>
                                        </div>
                                    )}
                                    <s.Component />
                                </section>
                            ))}
                        </div>
                    )}

                    <p className="text-[11px] text-slate-500 text-center leading-relaxed mt-4">
                        자료 출처: 룰북 한글화 작업본 <code className="text-slate-400">doc/rulebook/maladum_v1_3.md · maladum_quick_reference_v1_3.md</code>
                    </p>
                </>
            )}
        </div>
    );
}
