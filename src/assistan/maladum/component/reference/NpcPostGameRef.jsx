import { useMemo, useState } from "react";
import { PanelCard, SectionHeader, PhaseStep, Bullet } from "./refUi";
import { renderInline } from "./MarkdownRef";
import { getQuickSection } from "./refData";
import LocalSearchBar from "./LocalSearchBar";

const POSTGAME_ACCENTS = ["cyan", "amber", "emerald", "rose"];

export default function NpcPostGameRef() {
    const sec = getQuickSection(5);
    const ai = sec?.npc_ai || [];
    const postgame = sec?.postgame || [];

    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const match = (...s) => !q || s.some(x => (x || "").toLowerCase().includes(q));

    const aiList = useMemo(() => ai.filter(r => match(r.priority, r.desc)), [ai, q]);
    const pgList = useMemo(() => postgame.filter(p => match(p.phase_ko, p.phase_en, p.desc)), [postgame, q]);

    const total = aiList.length + pgList.length;

    return (
        <div className="flex flex-col gap-4">
            <LocalSearchBar value={query} onChange={setQuery} resultHint={`${total}개 항목 일치`} />

            {aiList.length > 0 && (
                <PanelCard>
                    <SectionHeader>NPC AI 행동 우선순위 (위에서 아래로 확인)</SectionHeader>
                    <ol className="flex flex-col gap-2">
                        {aiList.map((row, i) => (
                            <li key={i} className="flex items-start gap-3 rounded-xl bg-black/20 p-3 ring-1 ring-white/5">
                                <span className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30">
                                    {i + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="text-sm font-semibold text-white">{renderInline(row.priority)}</div>
                                    <div className="text-[12px] text-slate-300 leading-relaxed mt-0.5">{renderInline(row.desc)}</div>
                                </div>
                            </li>
                        ))}
                    </ol>
                </PanelCard>
            )}

            {pgList.length > 0 && (
                <PanelCard>
                    <SectionHeader>캠페인 사후 단계 (Post-Game Sequence)</SectionHeader>
                    <ol className="flex flex-col gap-3">
                        {pgList.map((p, i) => (
                            <PhaseStep
                                key={p.phase_en}
                                n={String(i + 1)}
                                title={`${p.phase_ko} (${p.phase_en})`}
                                accent={POSTGAME_ACCENTS[i % POSTGAME_ACCENTS.length]}
                            >
                                <Bullet>{renderInline(p.desc)}</Bullet>
                            </PhaseStep>
                        ))}
                    </ol>
                </PanelCard>
            )}

            {q && total === 0 && (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                    조건에 맞는 항목이 없습니다.
                </div>
            )}
        </div>
    );
}
