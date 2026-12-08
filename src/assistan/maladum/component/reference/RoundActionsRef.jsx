import { useMemo, useState } from "react";
import { PanelCard, SectionHeader, Bullet, PhaseStep } from "./refUi";
import { renderInline } from "./MarkdownRef";
import { getQuickSection } from "./refData";
import LocalSearchBar from "./LocalSearchBar";

const PHASE_ACCENTS = ["rose", "amber", "red", "emerald", "cyan"];

export default function RoundActionsRef() {
    const round = getQuickSection(1); // 라운드 진행 순서
    const actions = getQuickSection(2); // 모험가 행동 일람
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const match = (...s) => !q || s.some(x => (x || "").toLowerCase().includes(q));

    const phases = useMemo(() => (round?.phases || []).filter(p =>
        match(p.phase_ko, p.phase_en, ...(p.bullets || []))
    ), [round, q]);
    const basic = useMemo(() => (actions?.basic || []).filter(a => match(a.name_ko, a.name_en, a.rule)), [actions, q]);
    const effortless = useMemo(() => (actions?.effortless || []).filter(a => match(a.name_ko, a.name_en, a.rule)), [actions, q]);

    const total = phases.length + basic.length + effortless.length;

    return (
        <div className="flex flex-col gap-4">
            <LocalSearchBar value={query} onChange={setQuery} resultHint={`${total}개 항목 일치`} />

            {phases.length > 0 && (
                <PanelCard>
                    <SectionHeader>{round?.title || "라운드 진행 순서"}</SectionHeader>
                    <ol className="flex flex-col gap-3">
                        {phases.map((p, i) => (
                            <PhaseStep key={p.phase_en} n={String(i + 1)} title={`${p.phase_ko} (${p.phase_en})`} accent={PHASE_ACCENTS[i % PHASE_ACCENTS.length]}>
                                {p.bullets.map((b, j) => (
                                    <Bullet key={j}>{renderInline(b)}</Bullet>
                                ))}
                            </PhaseStep>
                        ))}
                    </ol>
                </PanelCard>
            )}

            {(basic.length > 0 || effortless.length > 0) && (
                <PanelCard>
                    <SectionHeader>모험가 행동 (Actions & Effortless Actions)</SectionHeader>

                    {basic.length > 0 && (
                        <div className="mt-3">
                            <div className="text-xs font-semibold text-rose-200 mb-2">기본 행동 (턴당 2회)</div>
                            <ul className="flex flex-col gap-1.5 text-[13px] text-slate-200 leading-relaxed">
                                {basic.map((a) => (
                                    <li key={a.name_en}>
                                        <b className="text-white">{a.name_ko}</b>
                                        {a.name_en && <span className="ml-1 text-[11px] font-mono text-slate-500">({a.name_en})</span>}
                                        <span className="text-slate-300 whitespace-pre-line">: {renderInline(a.rule)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {effortless.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-white/5">
                            <div className="text-xs font-semibold text-amber-200 mb-2">수월한 행동 (라운드당 1회 무료 · 이동 중 끼워넣기 불가)</div>
                            <ul className="flex flex-col gap-1.5 text-[13px] text-slate-200 leading-relaxed">
                                {effortless.map((a) => (
                                    <li key={a.name_en}>
                                        <b className="text-white">{a.name_ko}</b>
                                        {a.name_en && <span className="ml-1 text-[11px] font-mono text-slate-500">({a.name_en})</span>}
                                        <span className="text-slate-300 whitespace-pre-line">: {renderInline(a.rule)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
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
