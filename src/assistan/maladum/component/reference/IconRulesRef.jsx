import { useMemo, useState } from "react";
import { Search, Tag, Package, BookOpen, Leaf } from "lucide-react";
import { parseBlocks, renderBlocks } from "./MarkdownRef";
import iconsData from "../../resource/dataSet/icons.json";
import CardIcon from "../CardIcon";
import { rulebook } from "./refData";

const ICON_NAME_INDEX = (() => {
    const m = {};
    for (const [name, def] of Object.entries(iconsData)) {
        m[name.toLowerCase()] = name;
        for (const alias of def.aliases || []) {
            m[String(alias).toLowerCase()] = name;
        }
    }
    return m;
})();

function findIconKey(en) {
    if (!en) return null;
    const dash = en.trim().toLowerCase().replace(/\s+/g, "-");
    if (ICON_NAME_INDEX[dash]) return ICON_NAME_INDEX[dash];
    const flat = en.trim().toLowerCase().replace(/\s+/g, "");
    if (ICON_NAME_INDEX[flat]) return ICON_NAME_INDEX[flat];
    const spaced = en.trim().toLowerCase();
    if (ICON_NAME_INDEX[spaced]) return ICON_NAME_INDEX[spaced];
    return null;
}

const CAT_META = {
    "icons":     { label: "아이콘",           icon: BookOpen, color: "bg-fuchsia-500/20 text-fuchsia-200 ring-fuchsia-400/30" },
    "items":     { label: "특수 아이템",       icon: Package,  color: "bg-amber-500/20 text-amber-200 ring-amber-400/30" },
    "resources": { label: "자원·소모품",       icon: Leaf,     color: "bg-emerald-500/20 text-emerald-200 ring-emerald-400/30" },
};

function buildEntries() {
    const out = [];
    for (const e of rulebook.icons) out.push({ ...e, section: "icons" });
    for (const e of rulebook.items) out.push({ ...e, section: "items" });
    for (const e of rulebook.resources) out.push({ ...e, section: "resources" });
    return out;
}

export default function IconRulesRef() {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("all");

    const entries = useMemo(() => buildEntries(), []);

    const counts = useMemo(() => ({
        all:       entries.length,
        icons:     entries.filter(e => e.section === "icons").length,
        items:     entries.filter(e => e.section === "items").length,
        resources: entries.filter(e => e.section === "resources").length,
    }), [entries]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return entries.filter(e => {
            if (category !== "all" && e.section !== category) return false;
            if (!q) return true;
            return (e.searchText || "").toLowerCase().includes(q);
        });
    }, [entries, query, category]);

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="한글·영문·본문 검색..."
                        className="w-full rounded-lg bg-black/30 pl-10 pr-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40"
                    />
                </div>
                <div className="flex flex-wrap gap-1.5">
                    <CatBtn active={category === "all"} onClick={() => setCategory("all")} icon={Tag} label="전체" count={counts.all} />
                    <CatBtn active={category === "icons"} onClick={() => setCategory("icons")} icon={BookOpen} label="아이콘" count={counts.icons} />
                    <CatBtn active={category === "items"} onClick={() => setCategory("items")} icon={Package} label="특수 아이템" count={counts.items} />
                    <CatBtn active={category === "resources"} onClick={() => setCategory("resources")} icon={Leaf} label="자원·소모품" count={counts.resources} />
                </div>
            </div>

            <div className="text-[11px] text-slate-500 px-1">{filtered.length}개 결과</div>

            {filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                    조건에 맞는 항목이 없습니다.
                </div>
            ) : (
                <div className="flex flex-col gap-2.5">
                    {filtered.map((e, i) => <EntryCard key={`${e.section}-${i}-${e.ko}`} entry={e} />)}
                </div>
            )}
        </div>
    );
}

function CatBtn({ active, onClick, icon: Icon, label, count }) {
    return (
        <button type="button" onClick={onClick}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${active ? "bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white shadow" : "bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08]"}`}>
            <Icon className="w-3.5 h-3.5" />
            {label} <span className={active ? "opacity-80" : "text-slate-500"}>({count})</span>
        </button>
    );
}

function EntryCard({ entry }) {
    const blocks = useMemo(() => parseBlocks(entry.text), [entry.text]);
    const iconKey = useMemo(() => findIconKey(entry.en), [entry.en]);
    const meta = CAT_META[entry.section];

    return (
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
            <header className="mb-2 flex items-start gap-3">
                {iconKey && (
                    <div className="shrink-0 flex items-center justify-center rounded-lg bg-black/30 ring-1 ring-white/10 p-1.5 w-11 h-11">
                        <CardIcon name={iconKey} size={28} />
                    </div>
                )}
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 tracking-wider uppercase ${meta?.color || ""}`}>
                            {meta?.label || entry.section}
                        </span>
                        {entry.subsection && (
                            <span className="text-[10px] text-slate-500">· {entry.subsection}</span>
                        )}
                    </div>
                    <h3 className="text-base font-bold text-white">
                        {entry.ko}
                        {entry.en && (
                            <span className="ml-2 text-[13px] font-mono font-normal text-slate-500">({entry.en})</span>
                        )}
                    </h3>
                </div>
            </header>
            <div className="pl-0 sm:pl-14">{renderBlocks(blocks)}</div>
        </article>
    );
}
