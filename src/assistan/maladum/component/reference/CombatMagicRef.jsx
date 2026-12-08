import { PanelCard, SectionHeader } from "./refUi";
import MarkdownRef, { renderInline } from "./MarkdownRef";
import { getQuickSection } from "./refData";

export default function CombatMagicRef() {
    const sec = getQuickSection(3);
    const subs = sec?.subsections || {};
    const magicTable = sec?.magic_result_table || [];
    const weaponIcons = sec?.weapon_icons || [];

    return (
        <div className="flex flex-col gap-4">
            {/* 서브섹션: 주사위 구성 + 피해 공식 등 (raw md 렌더) */}
            {Object.entries(subs).map(([title, body]) => (
                <PanelCard key={title}>
                    <SectionHeader>{title}</SectionHeader>
                    <div className="text-[13px] text-slate-200 leading-relaxed">
                        <MarkdownRef inline markdown={body} />
                    </div>
                </PanelCard>
            ))}

            {/* 마법 주사위 결과표 */}
            {magicTable.length > 0 && (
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
                                {magicTable.map((r, i) => (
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
                            {weaponIcons.map((w, i) => (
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
        </div>
    );
}
