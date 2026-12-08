import { useMemo, useState } from "react";
import { PanelCard, SectionHeader } from "./refUi";
import { renderInline } from "./MarkdownRef";
import { getQuickSection } from "./refData";
import LocalSearchBar from "./LocalSearchBar";

export default function StatusEffectsRef() {
    const sec = getQuickSection(4);
    const all = sec?.effects || [];
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const list = useMemo(() =>
        !q ? all : all.filter(s =>
            `${s.ko} ${s.en} ${s.effect} ${s.clear}`.toLowerCase().includes(q)
        ), [all, q]);

    return (
        <div className="flex flex-col gap-4">
            <LocalSearchBar value={query} onChange={setQuery} resultHint={`${list.length} / ${all.length}종 일치`} />

            <PanelCard>
                <SectionHeader>{sec?.title || "상태 이상 일람"} ({list.length}종)</SectionHeader>

                {list.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                        조건에 맞는 항목이 없습니다.
                    </div>
                ) : (
                    <>
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr className="text-left text-rose-300/70 border-b border-white/10">
                                        <th className="py-2 px-3 font-semibold tracking-wider text-xs uppercase">상태 이상</th>
                                        <th className="py-2 px-3 font-semibold tracking-wider text-xs uppercase">핵심 효과</th>
                                        <th className="py-2 px-3 font-semibold tracking-wider text-xs uppercase">해제 방법</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {list.map(s => (
                                        <tr key={s.en} className="border-b border-white/5 hover:bg-white/[0.02]">
                                            <td className="py-2.5 px-3 align-top">
                                                <div className="font-semibold text-white whitespace-nowrap">{s.ko}</div>
                                                <div className="text-[10px] font-mono text-slate-500">{s.en}</div>
                                            </td>
                                            <td className="py-2.5 px-3 align-top text-slate-200 leading-relaxed">
                                                {renderInline(s.effect)}
                                            </td>
                                            <td className="py-2.5 px-3 align-top text-slate-300 leading-relaxed">
                                                {renderInline(s.clear)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="md:hidden flex flex-col gap-2">
                            {list.map(s => (
                                <div key={s.en} className="rounded-xl bg-black/20 p-3 ring-1 ring-white/5">
                                    <div className="flex items-baseline gap-2 mb-1.5">
                                        <span className="font-semibold text-white">{s.ko}</span>
                                        <span className="text-[10px] font-mono text-slate-500">{s.en}</span>
                                    </div>
                                    <div className="text-[12px] text-slate-200 leading-relaxed">
                                        {renderInline(s.effect)}
                                    </div>
                                    <div className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
                                        <span className="text-rose-300/70 font-semibold">해제 </span>
                                        {renderInline(s.clear)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </PanelCard>
        </div>
    );
}
