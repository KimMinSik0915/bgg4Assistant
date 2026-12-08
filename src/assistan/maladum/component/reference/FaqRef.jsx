import { useMemo, useState } from "react";
import { Search, HelpCircle } from "lucide-react";
import { parseBlocks, renderBlocks } from "./MarkdownRef";
import { rulebook } from "./refData";

export default function FaqRef() {
    const [query, setQuery] = useState("");

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return rulebook.faq;
        return rulebook.faq.filter(e => (e.searchText || "").toLowerCase().includes(q));
    }, [query]);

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

            <div className="text-[11px] text-slate-500 px-1">{filtered.length}개 결과</div>

            {filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                    조건에 맞는 항목이 없습니다.
                </div>
            ) : (
                <div className="flex flex-col gap-2.5">
                    {filtered.map(e => <FaqCard key={e.id} entry={e} />)}
                </div>
            )}
        </div>
    );
}

function FaqCard({ entry }) {
    const blocks = useMemo(() => parseBlocks(entry.text), [entry.text]);
    return (
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
            <header className="mb-2 flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30">
                    <HelpCircle className="w-3.5 h-3.5" />
                </span>
                <h3 className="text-base font-bold text-white">{entry.topic}</h3>
            </header>
            <div>{renderBlocks(blocks)}</div>
        </article>
    );
}
