import { useMemo, useState } from "react";
import { Search, Wand2, Swords, Sparkles } from "lucide-react";
import { parseBlocks, renderBlocks } from "./MarkdownRef";
import CardIcon from "../CardIcon";
import iconsData from "../../resource/dataSet/icons.json";
import { SKILL_TRACK_KEY, SPELL_SCHOOL_KEY } from "../../resource/dataSet/skillTrackIconMap";
import { rulebook } from "./refData";

function hasIcon(key) { return key && iconsData[key] ? key : null; }
function getSpellIconKey(schoolKo) { return hasIcon(SPELL_SCHOOL_KEY[schoolKo]); }
function getSkillIconKey(trackEn, level) {
    if (!trackEn) return null;
    const base = SKILL_TRACK_KEY[trackEn.toUpperCase()];
    if (!base) return null;
    return hasIcon(`${base}_${level}`);
}

const GROUP_COLOR = {
    "신체 학파":       "bg-blue-500/20 text-blue-200 ring-blue-400/30",
    "감응 학파":       "bg-purple-500/20 text-purple-200 ring-purple-400/30",
    "원소 학파":       "bg-emerald-500/20 text-emerald-200 ring-emerald-400/30",
    "금지 학파":       "bg-slate-500/25 text-slate-200 ring-slate-400/30",
    "민첩 기술":       "bg-sky-500/20 text-sky-200 ring-sky-400/30",
    "교활 기술":       "bg-fuchsia-500/20 text-fuchsia-200 ring-fuchsia-400/30",
    "인내 기술":       "bg-amber-500/20 text-amber-200 ring-amber-400/30",
    "마법 기술":       "bg-indigo-500/20 text-indigo-200 ring-indigo-400/30",
    "근접 기술":       "bg-rose-500/20 text-rose-200 ring-rose-400/30",
    "원거리 기술":     "bg-cyan-500/20 text-cyan-200 ring-cyan-400/30",
    "은신 기술":       "bg-slate-500/20 text-slate-300 ring-slate-500/30",
    "지원 기술":       "bg-teal-500/20 text-teal-200 ring-teal-400/30",
    "생존 기술":       "bg-green-500/20 text-green-200 ring-green-400/30",
    "마을 주민 기술":  "bg-orange-500/20 text-orange-200 ring-orange-400/30",
};
const DEFAULT_GROUP_COLOR = "bg-white/[0.04] text-slate-300 ring-white/10";

function spellsAsEntries() {
    return rulebook.spells.map(sp => ({
        type: "spell",
        group: sp.school_ko,
        level: sp.level,
        ko: sp.ko,
        en: sp.en,
        text: sp.text,
        hay: sp.searchText.toLowerCase(),
    }));
}

function skillsAsEntries() {
    return rulebook.skills.map(sk => ({
        type: "skill",
        group: sk.category_ko,
        track_ko: sk.track_ko,
        track_en: sk.track_en,
        level: sk.level,
        sub_label: sk.sub_label,
        text: sk.text,
        hay: sk.searchText.toLowerCase(),
    }));
}

export default function SpellsSkillsRef() {
    const [query, setQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [groupFilter, setGroupFilter] = useState(() => new Set());
    const [levelFilter, setLevelFilter] = useState(() => new Set());

    const entries = useMemo(() => [...spellsAsEntries(), ...skillsAsEntries()], []);

    const availableGroups = useMemo(() => {
        const s = new Set();
        for (const e of entries) {
            if (typeFilter === "all" || e.type === typeFilter) s.add(e.group);
        }
        return Array.from(s);
    }, [entries, typeFilter]);

    const availableLevels = useMemo(() => {
        const s = new Set();
        for (const e of entries) {
            if (typeFilter === "all" || e.type === typeFilter) s.add(e.level);
        }
        return Array.from(s).sort((a, b) => a - b);
    }, [entries, typeFilter]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return entries.filter(e => {
            if (typeFilter !== "all" && e.type !== typeFilter) return false;
            if (groupFilter.size > 0 && !groupFilter.has(e.group)) return false;
            if (levelFilter.size > 0 && !levelFilter.has(e.level)) return false;
            if (!q) return true;
            return e.hay.includes(q);
        });
    }, [entries, query, typeFilter, groupFilter, levelFilter]);

    const counts = useMemo(() => ({
        all:   entries.length,
        spell: entries.filter(e => e.type === "spell").length,
        skill: entries.filter(e => e.type === "skill").length,
    }), [entries]);

    const toggle = (setter) => (val) => {
        setter(prev => {
            const next = new Set(prev);
            if (next.has(val)) next.delete(val); else next.add(val);
            return next;
        });
    };
    const changeType = (t) => { setTypeFilter(t); setGroupFilter(new Set()); setLevelFilter(new Set()); };

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="주문/기술 이름·영문·본문 검색..."
                        className="w-full rounded-lg bg-black/30 pl-10 pr-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40"
                    />
                </div>
                <div className="flex flex-wrap gap-1.5">
                    <TypeBtn active={typeFilter === "all"}   onClick={() => changeType("all")}   icon={Sparkles} label="전체" count={counts.all} />
                    <TypeBtn active={typeFilter === "spell"} onClick={() => changeType("spell")} icon={Wand2}    label="주문" count={counts.spell} />
                    <TypeBtn active={typeFilter === "skill"} onClick={() => changeType("skill")} icon={Swords}   label="기술" count={counts.skill} />
                </div>

                {availableGroups.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/5">
                        <div className="mb-1.5 text-[10px] uppercase tracking-widest text-slate-500">
                            {typeFilter === "spell" ? "학파" : typeFilter === "skill" ? "카테고리" : "학파 / 카테고리"}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {availableGroups.map(g => {
                                const on = groupFilter.has(g);
                                const color = GROUP_COLOR[g] || DEFAULT_GROUP_COLOR;
                                return (
                                    <button key={g} type="button"
                                        onClick={() => toggle(setGroupFilter)(g)}
                                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 transition-all ${on ? color : "bg-white/[0.02] text-slate-500 ring-white/10"}`}>
                                        {g}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {availableLevels.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/5">
                        <div className="mb-1.5 text-[10px] uppercase tracking-widest text-slate-500">레벨</div>
                        <div className="flex flex-wrap gap-1.5">
                            {availableLevels.map(lv => {
                                const on = levelFilter.has(lv);
                                return (
                                    <button key={lv} type="button"
                                        onClick={() => toggle(setLevelFilter)(lv)}
                                        className={`inline-flex items-center justify-center w-9 h-7 rounded-md text-[11px] font-bold ring-1 transition-all ${on ? "bg-rose-500/25 text-rose-100 ring-rose-400/40" : "bg-white/[0.02] text-slate-500 ring-white/10"}`}>
                                        Lv{lv}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            <div className="text-[11px] text-slate-500 px-1">{filtered.length}개 결과</div>

            {filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
                    조건에 맞는 항목이 없습니다.
                </div>
            ) : (
                <div className="flex flex-col gap-2.5">
                    {filtered.map((e, i) => (
                        <EntryCard key={`${e.type}-${e.group}-${e.level}-${e.ko || e.track_ko}-${i}`} entry={e} />
                    ))}
                </div>
            )}
        </div>
    );
}

function TypeBtn({ active, onClick, icon: Icon, label, count }) {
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
    const isSpell = entry.type === "spell";
    const typeBadge = isSpell ? "bg-fuchsia-500/20 text-fuchsia-200 ring-fuchsia-400/30" : "bg-amber-500/20 text-amber-200 ring-amber-400/30";
    const groupColor = GROUP_COLOR[entry.group] || DEFAULT_GROUP_COLOR;
    const iconKey = isSpell ? getSpellIconKey(entry.group) : getSkillIconKey(entry.track_en, entry.level);

    return (
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
            <header className="mb-2 flex items-start gap-3">
                {iconKey && (
                    <div className="shrink-0 flex items-center justify-center rounded-lg bg-black/30 ring-1 ring-white/10 p-1.5 w-14 h-14">
                        <CardIcon name={iconKey} size={44} />
                    </div>
                )}
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 tracking-wider uppercase ${typeBadge}`}>
                            {isSpell ? "SPELL" : "SKILL"}
                        </span>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${groupColor}`}>
                            {entry.group}
                        </span>
                        <span className="inline-flex items-center justify-center w-7 h-5 rounded-md text-[10px] font-bold bg-rose-500/25 text-rose-100 ring-1 ring-rose-400/30">
                            Lv{entry.level}
                        </span>
                    </div>
                    <h3 className="text-base font-bold text-white">
                        {isSpell ? (
                            <>
                                {entry.ko}
                                {entry.en && <span className="ml-2 text-[13px] font-mono font-normal text-slate-500">({entry.en})</span>}
                            </>
                        ) : (
                            <>
                                {entry.track_ko}
                                {entry.track_en && <span className="ml-2 text-[12px] font-mono font-normal text-slate-500">({entry.track_en})</span>}
                                {entry.sub_label && <span className="ml-2 text-[11px] text-rose-300/80">— {entry.sub_label}</span>}
                            </>
                        )}
                    </h3>
                </div>
            </header>
            <div>{renderBlocks(blocks)}</div>
        </article>
    );
}
