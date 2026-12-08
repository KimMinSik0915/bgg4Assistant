import { useMemo, useState } from "react";
import { PanelCard, SectionHeader } from "./refUi";
import MarkdownRef, { renderInline } from "./MarkdownRef";
import { getQuickSection } from "./refData";
import LocalSearchBar from "./LocalSearchBar";

export default function CombatMagicRef() {
    const sec = getQuickSection(3);
    const subs = sec?.subsections || {};
    const magicTable = sec?.magic_result_table || [];
    const weaponIcons = sec?.weapon_icons || [];

    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const match = (...s) => !q || s.some(x => (x || "").toLowerCase().includes(q));

    const subEntries = useMemo(() =>
        Object.entries(subs).filter(([title, body]) => match(title, body)),
    [subs, q]);
    const mTable = useMemo(() => magicTable.filter(r => match(r.result, r.mod, r.effect)), [magicTable, q]);
    const wIcons = useMemo(() => weaponIcons.filter(w => match(w.name_ko, w.name_en, w.effect)), [weaponIcons, q]);

    const total = subEntries.length + mTable.length + wIcons.length;

    return (
        <div className="flex flex-col gap-4">
            <LocalSearchBar value={query} onChange={setQuery} resultHint={`${total}개 항목 일치`} />

            {/* 서브섹션: 주사위 구성 + 피해 공식 등 (raw md 렌더) */}
            {subEntries.map(([title, body]) => (
                <PanelCard key={title}>
                    <SectionHeader>{title}</SectionHeader>
                    <div className="text-[13px] text-slate-200 leading-relaxed">
                        <MarkdownRef inline markdown={body} />
                    </div>
                </PanelCard>
            ))}

            {/* 마법 주사위 결과표 */}
            {mTable.length > 0 && (
                <PanelCard>
                    <SectionHeader>마법 주사위 결과표</SectionHeader>
                    <div className="overflow-x-auto -mx-1">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="text-left text-rose-300/70 border-b border-white/10">
                                    <th className="py-2 px-3 font-semibold tracking-wider text-[11px] uppercase">결과</th>
                                    <th className="py-2 px-3 font-semibold tracking-wider text-[11px] uppercase">보정</th>
                                    <th className="py-2 px-3 font-semibold tracking-wider text-[11px] uppercase">효과</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mTable.map((r, i) => (
                                    <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02]">
                                        <td className="py-2 px-3 align-top font-semibold text-white text-[13px]">{renderInline(r.result)}</td>
                                        <td className="py-2 px-3 align-top font-mono text-slate-300 text-[13px]">{renderInline(r.mod)}</td>
                                        <td className="py-2 px-3 align-top text-slate-200 leading-relaxed text-[13px]">{renderInline(r.effect)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </PanelCard>
            )}

            {/* 무기·장비 아이콘 빠른 일람표 */}
            {wIcons.length > 0 && (
                <PanelCard>
                    <SectionHeader>무기 및 장비 아이콘 빠른 일람표</SectionHeader>
                    <div className="overflow-x-auto -mx-1">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="text-left text-rose-300/70 border-b border-white/10">
                                    <th className="py-2 px-3 font-semibold tracking-wider text-[11px] uppercase">특성</th>
                                    <th className="py-2 px-3 font-semibold tracking-wider text-[11px] uppercase">핵심 규칙 효과</th>
                                </tr>
                            </thead>
                            <tbody>
                                {wIcons.map((w, i) => (
                                    <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02]">
                                        <td className="py-2 px-3 align-top font-semibold text-white whitespace-nowrap text-[13px]">
                                            {w.name_ko}
                                            {w.name_en && <span className="ml-1 text-[10px] font-mono text-slate-500">({w.name_en})</span>}
                                        </td>
                                        <td className="py-2 px-3 align-top text-slate-200 leading-relaxed text-[13px]">{renderInline(w.effect)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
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
