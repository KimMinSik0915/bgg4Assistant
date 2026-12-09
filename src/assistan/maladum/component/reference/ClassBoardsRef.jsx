import { useMemo, useState } from "react";
import { Search, Users, ChevronDown } from "lucide-react";
import { parseBlocks, renderBlocks } from "./MarkdownRef";
import classBoardsData from "../../resource/dataSet/classBoards.json";

export default function ClassBoardsRef() {
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();

    const filteredSections = useMemo(() => {
        if (!q) return classBoardsData.sections;
        return classBoardsData.sections.filter(sec =>
            `${sec.title} ${sec.body}`.toLowerCase().includes(q)
        );
    }, [q]);

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="직업명 또는 기술명 검색..."
                        className="w-full rounded-lg bg-black/30 pl-10 pr-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40"
                    />
                </div>
            </div>

            <div className="text-[11px] text-slate-500 px-1">
                {filteredSections.length}개 직업 · 출처 <code className="text-slate-400">{classBoardsData.source}</code>
            </div>

            {filteredSections.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                    조건에 맞는 직업이 없습니다.
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filteredSections.map(sec => (
                        <ClassSection key={sec.id} section={sec} defaultOpen={!!q} />
                    ))}
                </div>
            )}
        </div>
    );
}

function ClassSection({ section, defaultOpen }) {
    const [open, setOpen] = useState(defaultOpen);
    const blocks = useMemo(() => parseBlocks(section.body), [section.body]);
    return (
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-white/[0.03]">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30">
                    <Users className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] text-rose-300/70 font-mono shrink-0">{String(section.num).padStart(2, "0")}</span>
                <h3 className="text-sm font-bold text-white flex-1">{section.title}</h3>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-0" : "-rotate-90"}`} />
            </button>
            {open && (
                <div className="px-4 pb-4 pt-2 border-t border-white/5 text-[13px] text-slate-200 leading-relaxed">
                    {renderBlocks(blocks)}
                </div>
            )}
        </section>
    );
}
