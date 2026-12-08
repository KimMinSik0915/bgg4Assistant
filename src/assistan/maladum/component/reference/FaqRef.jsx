import { useMemo, useState } from "react";
import { Search, HelpCircle, ChevronDown } from "lucide-react";
import { parseBlocks, renderBlocks } from "./MarkdownRef";
import { faqData } from "./refData";

export default function FaqRef() {
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();

    const filteredSections = useMemo(() => {
        if (!q) return faqData.sections;
        return faqData.sections
            .map(sec => ({
                ...sec,
                entries: sec.entries.filter(e =>
                    `${e.question} ${e.answer}`.toLowerCase().includes(q)
                ),
            }))
            .filter(sec => sec.entries.length > 0);
    }, [q]);

    const totalCount = filteredSections.reduce((n, s) => n + s.entries.length, 0);

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="FAQ·정오표 검색..."
                        className="w-full rounded-lg bg-black/30 pl-10 pr-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40"
                    />
                </div>
            </div>

            <div className="text-[11px] text-slate-500 px-1">
                {totalCount}개 결과 · {filteredSections.length}개 섹션 · 출처 <code className="text-slate-400">{faqData.source}</code>
            </div>

            {filteredSections.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                    조건에 맞는 항목이 없습니다.
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {filteredSections.map(sec => (
                        <FaqSection key={sec.id} section={sec} defaultOpen={!!q} />
                    ))}
                </div>
            )}
        </div>
    );
}

function FaqSection({ section, defaultOpen }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-white/[0.03]">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30">
                    <HelpCircle className="w-3.5 h-3.5" />
                </span>
                <h3 className="text-sm font-bold text-white flex-1">{section.title}</h3>
                <span className="text-[11px] text-rose-300/70 font-mono">{section.entries.length}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-0" : "-rotate-90"}`} />
            </button>
            {open && (
                <div className="px-4 pb-4 pt-1 flex flex-col gap-2.5 border-t border-white/5">
                    {section.intro && (
                        <p className="text-[12px] text-slate-400 leading-relaxed pt-2">{section.intro}</p>
                    )}
                    {section.entries.map(e => <FaqEntry key={e.id} entry={e} />)}
                </div>
            )}
        </section>
    );
}

function FaqEntry({ entry }) {
    const [open, setOpen] = useState(false);
    const blocks = useMemo(() => parseBlocks(entry.answer), [entry.answer]);
    return (
        <article className="rounded-xl bg-black/20 ring-1 ring-white/5 overflow-hidden">
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-white/[0.03]">
                <span className="text-rose-300/80 text-[13px] font-bold shrink-0 mt-0.5">Q.</span>
                <span className="text-[13px] font-semibold text-white flex-1 leading-relaxed">{entry.question}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform mt-0.5 shrink-0 ${open ? "rotate-0" : "-rotate-90"}`} />
            </button>
            {open && (
                <div className="px-3 pb-3 pt-1 border-t border-white/5">
                    <div className="flex gap-2 pt-2">
                        <span className="text-emerald-300/80 text-[13px] font-bold shrink-0">A.</span>
                        <div className="text-[13px] text-slate-200 leading-relaxed flex-1">{renderBlocks(blocks)}</div>
                    </div>
                </div>
            )}
        </article>
    );
}
