import { PanelCard, SectionHeader, PhaseStep, Bullet } from "./refUi";
import { getQuickSection } from "./refData";

const POSTGAME_ACCENTS = ["cyan", "amber", "emerald", "rose"];

export default function NpcPostGameRef() {
    const sec = getQuickSection(5);
    const ai = sec?.npc_ai || [];
    const postgame = sec?.postgame || [];

    return (
        <div className="flex flex-col gap-4">
            <PanelCard>
                <SectionHeader>NPC AI 행동 우선순위 (위에서 아래로 확인)</SectionHeader>
                <ol className="flex flex-col gap-2">
                    {ai.map((row, i) => (
                        <li key={i} className="flex items-start gap-3 rounded-xl bg-black/20 p-3 ring-1 ring-white/5">
                            <span className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30">
                                {i + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="text-sm font-semibold text-white">{row.priority}</div>
                                <div className="text-[12px] text-slate-300 leading-relaxed mt-0.5">{row.desc}</div>
                            </div>
                        </li>
                    ))}
                </ol>
            </PanelCard>

            <PanelCard>
                <SectionHeader>캠페인 사후 단계 (Post-Game Sequence)</SectionHeader>
                <ol className="flex flex-col gap-3">
                    {postgame.map((p, i) => (
                        <PhaseStep
                            key={p.phase_en}
                            n={String(i + 1)}
                            title={`${p.phase_ko} (${p.phase_en})`}
                            accent={POSTGAME_ACCENTS[i % POSTGAME_ACCENTS.length]}
                        >
                            <Bullet>{p.desc}</Bullet>
                        </PhaseStep>
                    ))}
                </ol>
            </PanelCard>
        </div>
    );
}
