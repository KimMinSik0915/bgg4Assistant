import { useMemo } from "react";
import { Search, X, Tag } from "lucide-react";
import { buildSearchIndex } from "./refData";

// 전역 검색: 모든 참조표 데이터를 가로질러 검색
// query / onQueryChange 는 controlled props (ReferenceManager가 상태 관리)
export default function GlobalSearch({ query, onQueryChange }) {
    const index = useMemo(() => buildSearchIndex(), []);

    const filtered = useMemo(() => {
        const q = (query || "").trim().toLowerCase();
        if (!q) return null;
        const tokens = q.split(/\s+/).filter(Boolean);
        return index.filter(e => tokens.every(t => e.hay.includes(t)));
    }, [query, index]);

    const grouped = useMemo(() => {
        if (!filtered) return null;
        const g = {};
        for (const e of filtered) {
            const key = e.category;
            if (!g[key]) g[key] = [];
            g[key].push(e);
        }
        return g;
    }, [filtered]);

    return (
        <div className="flex flex-col gap-3">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                    type="text"
                    value={query || ""}
                    onChange={e => onQueryChange(e.target.value)}
                    placeholder="전체 참조표 검색 (한글·영문·본문, 공백으로 AND)"
                    className="w-full rounded-xl bg-black/30 pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40"
                />
                {query && (
                    <button
                        type="button"
                        onClick={() => onQueryChange("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/10 text-slate-400"
                        aria-label="검색어 지우기"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {filtered !== null && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-4">
                    <div className="mb-3 text-[11px] text-slate-500 flex items-center gap-2">
                        <Tag className="w-3 h-3" />
                        {filtered.length}개 결과
                        {filtered.length === 0 && <span className="text-slate-400">— 조건에 맞는 항목이 없습니다</span>}
                    </div>

                    <div className="flex flex-col gap-4">
                        {grouped && Object.entries(grouped).map(([cat, entries]) => (
                            <section key={cat}>
                                <h3 className="mb-2 text-[11px] uppercase tracking-widest text-rose-300/70">
                                    {cat} ({entries.length})
                                </h3>
                                <div className="flex flex-col gap-1.5">
                                    {entries.slice(0, 50).map((e, i) => (
                                        <ResultCard key={`${e.kind}-${i}-${e.title}`} entry={e} />
                                    ))}
                                    {entries.length > 50 && (
                                        <div className="text-[11px] text-slate-500 pl-2">
                                            … 외 {entries.length - 50}개 (더 좁혀서 검색하세요)
                                        </div>
                                    )}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function ResultCard({ entry }) {
    const Icon = kindIcon(entry.kind);
    return (
        <div className="rounded-lg bg-white/[0.03] ring-1 ring-white/5 px-3 py-2">
            <div className="flex items-start gap-2">
                <span className={`shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md text-[10px] font-bold ${kindBadge(entry.kind)}`}>
                    {Icon}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white">{entry.title}</span>
                        {entry.en && <span className="text-[11px] font-mono text-slate-500">({entry.en})</span>}
                        <span className="text-[10px] text-slate-500 ml-auto">{entry.subcategory}</span>
                    </div>
                    <div className="text-[12px] text-slate-300 leading-relaxed mt-0.5 whitespace-pre-wrap">
                        {entry.text}
                    </div>
                </div>
            </div>
        </div>
    );
}

function kindBadge(kind) {
    const map = {
        "status":           "bg-rose-500/20 text-rose-200",
        "action":           "bg-amber-500/20 text-amber-200",
        "weapon-icon":      "bg-slate-500/20 text-slate-200",
        "npc-ai":           "bg-red-500/20 text-red-200",
        "postgame":         "bg-cyan-500/20 text-cyan-200",
        "round-phase":      "bg-purple-500/20 text-purple-200",
        "quickref-section": "bg-fuchsia-500/20 text-fuchsia-200",
        "rule-section":     "bg-emerald-500/20 text-emerald-200",
        "spell":            "bg-fuchsia-500/20 text-fuchsia-200",
        "skill":            "bg-amber-500/20 text-amber-200",
        "icon":             "bg-sky-500/20 text-sky-200",
        "item":             "bg-amber-500/20 text-amber-200",
        "resource":         "bg-green-500/20 text-green-200",
        "faq":              "bg-rose-500/20 text-rose-200",
    };
    return map[kind] || "bg-white/5 text-slate-300";
}

function kindIcon(kind) {
    const map = {
        "status": "⚠", "action": "▶", "weapon-icon": "⚒", "npc-ai": "✺",
        "postgame": "⏭", "round-phase": "⏱", "quickref-section": "⚡",
        "rule-section": "📖", "spell": "✦", "skill": "✧", "icon": "◉",
        "item": "◆", "resource": "✿", "faq": "?",
    };
    return map[kind] || "·";
}
