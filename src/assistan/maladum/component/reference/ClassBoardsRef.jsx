import { useMemo, useState } from "react";
import { Search, Users, ChevronDown, Swords, Shield, Wand2 } from "lucide-react";
import { parseBlocks, renderBlocks, renderInline } from "./MarkdownRef";
import classBoardsData from "../../resource/dataSet/classBoards.json";

function classHay(c) {
    const parts = [c.name, c.flavor || ""];
    for (const t of c.traits || []) parts.push(t.name, t.text);
    for (const s of c.skills || []) {
        parts.push(s.name);
        for (const v of Object.values(s.levels || {})) parts.push(v);
    }
    for (const sp of c.spells || []) parts.push(sp.name, sp.body);
    return parts.join(" ").toLowerCase();
}

export default function ClassBoardsRef() {
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();

    const filtered = useMemo(() => {
        if (!q) return classBoardsData.classes;
        return classBoardsData.classes.filter(c => classHay(c).includes(q));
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
                        placeholder="직업·기술 이름·효과 검색..."
                        className="w-full rounded-lg bg-black/30 pl-10 pr-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40"
                    />
                </div>
            </div>

            <div className="text-[11px] text-slate-500 px-1">
                {filtered.length}개 직업 · 출처 <code className="text-slate-400">{classBoardsData.source}</code>
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                    조건에 맞는 직업이 없습니다.
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filtered.map(c => (
                        <ClassCard key={c.num} cls={c} defaultOpen={!!q} query={q} />
                    ))}
                </div>
            )}
        </div>
    );
}

function ClassCard({ cls, defaultOpen, query }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full flex items-start gap-2 px-4 py-3 text-left hover:bg-white/[0.03]">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30 mt-0.5 shrink-0">
                    <Users className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] text-rose-300/70 font-mono shrink-0 mt-1">{String(cls.num).padStart(2, "0")}</span>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{cls.name}</h3>
                        <span className="text-[11px] text-slate-500 font-mono">· {(cls.skills || []).length} skills</span>
                    </div>
                    {cls.flavor && (
                        <p className="text-[12px] text-slate-400 italic leading-relaxed mt-1 line-clamp-2">
                            {cls.flavor}
                        </p>
                    )}
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform mt-1 shrink-0 ${open ? "rotate-0" : "-rotate-90"}`} />
            </button>
            {open && (
                <div className="px-4 pb-4 pt-2 border-t border-white/5 flex flex-col gap-3">
                    {cls.flavor && (
                        <blockquote className="text-[12px] text-slate-300 italic leading-relaxed border-l-2 border-rose-400/40 pl-3 py-1 bg-white/[0.02] rounded-r">
                            {cls.flavor}
                        </blockquote>
                    )}
                    {(cls.traits || []).length > 0 && (
                        <div className="rounded-xl bg-amber-500/5 ring-1 ring-amber-400/20 px-3 py-2">
                            <div className="text-[10px] uppercase tracking-widest text-amber-300/70 mb-1.5 flex items-center gap-1.5">
                                <Shield className="w-3 h-3" /> 고유 특성
                            </div>
                            <ul className="flex flex-col gap-1 text-[12.5px] text-slate-200 leading-relaxed">
                                {cls.traits.map((t, i) => (
                                    <li key={i}>
                                        <span className="font-semibold text-amber-200">{t.name}</span>
                                        <span className="text-slate-300"> — {renderInline(t.text)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                        {(cls.skills || []).map((s, i) => (
                            <SkillCard key={i} skill={s} defaultOpen={!!query} />
                        ))}
                    </div>
                    {(cls.spells || []).length > 0 && (
                        <div className="flex flex-col gap-2 mt-1">
                            <div className="text-[10px] uppercase tracking-widest text-fuchsia-300/70 flex items-center gap-1.5 px-1">
                                <Wand2 className="w-3 h-3" /> 전용 주문
                            </div>
                            {cls.spells.map((sp, i) => (
                                <SpellCard key={i} spell={sp} defaultOpen={!!query} />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

function SpellCard({ spell, defaultOpen }) {
    const [open, setOpen] = useState(defaultOpen);
    const blocks = useMemo(() => parseBlocks(spell.body), [spell.body]);
    return (
        <article className="rounded-xl bg-fuchsia-500/5 ring-1 ring-fuchsia-400/20 overflow-hidden">
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-fuchsia-500/10">
                <Wand2 className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                <span className="text-[13px] font-semibold text-fuchsia-100 flex-1">{spell.name}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-0" : "-rotate-90"}`} />
            </button>
            {open && (
                <div className="px-3 pb-3 pt-2 border-t border-fuchsia-400/10 text-[12.5px] text-slate-200 leading-relaxed">
                    {renderBlocks(blocks)}
                </div>
            )}
        </article>
    );
}

function SkillCard({ skill, defaultOpen }) {
    const [open, setOpen] = useState(defaultOpen);
    const levelKeys = Object.keys(skill.levels || {}).sort();
    return (
        <article className="rounded-xl bg-black/20 ring-1 ring-white/5 overflow-hidden">
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-white/[0.03]">
                <Swords className="w-3.5 h-3.5 text-rose-300/70 shrink-0" />
                <span className="text-[13px] font-semibold text-white flex-1">{skill.name}</span>
                <div className="flex gap-1">
                    {levelKeys.map(lv => (
                        <span key={lv} className="inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/25">
                            {lv}
                        </span>
                    ))}
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-0" : "-rotate-90"}`} />
            </button>
            {open && (
                <div className="px-3 pb-3 pt-1 border-t border-white/5 flex flex-col gap-1.5">
                    {skill.ref && (
                        <div className="text-[10px] text-slate-500 italic pt-1.5 pl-1">
                            참조 원본: {skill.ref}
                        </div>
                    )}
                    {levelKeys.map(lv => (
                        <LevelRow key={lv} level={lv} body={skill.levels[lv]} />
                    ))}
                </div>
            )}
        </article>
    );
}

function LevelRow({ level, body }) {
    const blocks = useMemo(() => parseBlocks(body), [body]);
    return (
        <div className="flex gap-2.5 pt-1.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-bold bg-rose-500/25 text-rose-100 ring-1 ring-rose-400/30 shrink-0 mt-0.5">
                {level}
            </span>
            <div className="text-[12.5px] text-slate-200 leading-relaxed flex-1 min-w-0">
                {renderBlocks(blocks)}
            </div>
        </div>
    );
}
