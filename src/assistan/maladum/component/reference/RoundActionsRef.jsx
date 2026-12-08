import { PanelCard, SectionHeader, Bullet, PhaseStep } from "./refUi";
import { getQuickSection } from "./refData";

const PHASE_ACCENTS = ["rose", "amber", "red", "emerald", "cyan"];

export default function RoundActionsRef() {
    const round = getQuickSection(1); // 라운드 진행 순서
    const actions = getQuickSection(2); // 모험가 행동 일람

    return (
        <div className="flex flex-col gap-4">
            <PanelCard>
                <SectionHeader>{round?.title || "라운드 진행 순서"}</SectionHeader>
                <ol className="flex flex-col gap-3">
                    {(round?.phases || []).map((p, i) => (
                        <PhaseStep key={p.phase_en} n={String(i + 1)} title={`${p.phase_ko} (${p.phase_en})`} accent={PHASE_ACCENTS[i % PHASE_ACCENTS.length]}>
                            {p.bullets.map((b, j) => (
                                <Bullet key={j}>{b}</Bullet>
                            ))}
                        </PhaseStep>
                    ))}
                </ol>
            </PanelCard>

            <PanelCard>
                <SectionHeader>모험가 행동 (Actions & Effortless Actions)</SectionHeader>

                <div className="mt-3">
                    <div className="text-xs font-semibold text-rose-200 mb-2">기본 행동 (턴당 2회)</div>
                    <ul className="flex flex-col gap-1.5 text-[13px] text-slate-200 leading-relaxed">
                        {(actions?.basic || []).map((a) => (
                            <li key={a.name_en}>
                                <b className="text-white">{a.name_ko}</b>
                                {a.name_en && <span className="ml-1 text-[11px] font-mono text-slate-500">({a.name_en})</span>}
                                <span className="text-slate-300 whitespace-pre-line">: {a.rule}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5">
                    <div className="text-xs font-semibold text-amber-200 mb-2">수월한 행동 (라운드당 1회 무료 · 이동 중 끼워넣기 불가)</div>
                    <ul className="flex flex-col gap-1.5 text-[13px] text-slate-200 leading-relaxed">
                        {(actions?.effortless || []).map((a) => (
                            <li key={a.name_en}>
                                <b className="text-white">{a.name_ko}</b>
                                {a.name_en && <span className="ml-1 text-[11px] font-mono text-slate-500">({a.name_en})</span>}
                                <span className="text-slate-300 whitespace-pre-line">: {a.rule}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </PanelCard>
        </div>
    );
}
