import { useState } from "react";
import { ScrollText, ChevronDown, Minus, Plus } from "lucide-react";
import {
    DELAY_TRACK, ACHIEVEMENTS, MALAGAUNT_DEFEATS, REWARDS, NECROTIC_KNOWLEDGE,
    createInitialCampaignLog,
} from "../resource/dataSet/campaignLogSchema";

// 캠페인 일지 트래커 — 캠페인 모드에서만 사용
// state: { delayTrack: bool[], achievements: {...}, malagauntDefeats: bool[], rewards: {...}, necrotic: {...} }
// setState: 전체 교체 setter
export default function CampaignLogTracker({ state, setState }) {
    const log = state || createInitialCampaignLog();

    const updateDelay = (idx, v) => setState({ ...log, delayTrack: log.delayTrack.map((x, i) => (i === idx ? v : x)) });
    const updateAchv = (id, v) => setState({ ...log, achievements: { ...log.achievements, [id]: v } });
    const updateMalagaunt = (idx, v) => setState({ ...log, malagauntDefeats: log.malagauntDefeats.map((x, i) => (i === idx ? v : x)) });
    const updateReward = (id, v) => setState({ ...log, rewards: { ...log.rewards, [id]: v } });
    const updateNecro = (id, v) => setState({ ...log, necrotic: { ...log.necrotic, [id]: v } });

    const delayFilled = log.delayTrack.filter(Boolean).length;
    const delayRedFilled = DELAY_TRACK.redSlots.filter(i => log.delayTrack[i - 1]).length;
    const malagauntFilled = log.malagauntDefeats.filter(Boolean).length;

    return (
        <div className="rounded-2xl border border-rose-400/20 bg-gradient-to-br from-rose-500/5 to-fuchsia-500/[0.03] p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-rose-300" />
                <h3 className="text-sm font-semibold text-rose-100">엔베론의 던전 — 캠페인 일지</h3>
                <span className="ml-auto text-[10px] text-slate-500">자동 저장</span>
            </div>

            <div className="flex flex-col gap-2.5">
                <Section
                    title="지연 트랙 (Delay Track)"
                    summary={`+${delayFilled} · 빨간 칸 ${delayRedFilled}`}
                    defaultOpen
                >
                    <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">{DELAY_TRACK.rule}</p>
                    <div className="flex flex-wrap gap-1.5">
                        {log.delayTrack.map((v, i) => {
                            const isRed = DELAY_TRACK.redSlots.includes(i + 1);
                            return (
                                <button key={i} type="button" onClick={() => updateDelay(i, !v)}
                                    className={`w-8 h-8 rounded-full ring-2 text-[11px] font-bold transition-all
                                        ${v
                                            ? (isRed ? "bg-rose-500 ring-rose-400 text-white" : "bg-emerald-500 ring-emerald-400 text-white")
                                            : (isRed ? "bg-rose-500/5 ring-rose-400/60 text-rose-300/60" : "bg-white/5 ring-white/20 text-slate-500")
                                        }`}>
                                    {i + 1}
                                </button>
                            );
                        })}
                    </div>
                </Section>

                <Section
                    title="업적 (Achievements)"
                    summary={`${countAchievements(log.achievements)}`}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {ACHIEVEMENTS.map(a => (
                            <AchvRow key={a.id} schema={a} value={log.achievements[a.id]} onChange={v => updateAchv(a.id, v)} />
                        ))}
                    </div>
                </Section>

                <Section
                    title="말라건트 격퇴 (Defeating the Malagaunt)"
                    summary={`${malagauntFilled}/${MALAGAUNT_DEFEATS.total}`}
                >
                    <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">{MALAGAUNT_DEFEATS.rule}</p>
                    <div className="flex flex-wrap gap-1.5">
                        {log.malagauntDefeats.map((v, i) => (
                            <button key={i} type="button" onClick={() => updateMalagaunt(i, !v)}
                                className={`w-7 h-7 rounded-full ring-2 text-[10px] font-bold transition-all
                                    ${v ? "bg-rose-500 ring-rose-400 text-white" : "bg-white/5 ring-white/20 text-slate-500"}`}>
                                {i + 1}
                            </button>
                        ))}
                    </div>
                </Section>

                <Section
                    title="보상 (Rewards)"
                    summary={`${Object.values(log.rewards).filter(v => typeof v === "boolean" ? v : v > 0).length}/${REWARDS.length}`}
                >
                    <div className="flex flex-col gap-2">
                        {REWARDS.map(r => (
                            <RewardRow key={r.id} schema={r} value={log.rewards[r.id]} onChange={v => updateReward(r.id, v)} />
                        ))}
                    </div>
                </Section>

                <Section
                    title="사령 지식 보상 (Necrotic Knowledge Rewards)"
                    summary={`${countNecroSlots(log.necrotic)}`}
                >
                    <div className="flex flex-col gap-2">
                        {NECROTIC_KNOWLEDGE.map(n => (
                            <NecroRow key={n.id} schema={n} value={log.necrotic[n.id]} onChange={v => updateNecro(n.id, v)} />
                        ))}
                    </div>
                </Section>
            </div>
        </div>
    );
}

function Section({ title, summary, defaultOpen = false, children }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="rounded-xl bg-black/20 ring-1 ring-white/5 overflow-hidden">
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-white/[0.03]">
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-0" : "-rotate-90"}`} />
                <span className="text-sm font-semibold text-white flex-1">{title}</span>
                <span className="text-[11px] text-rose-300/80 font-mono">{summary}</span>
            </button>
            {open && <div className="px-3 pb-3 pt-1">{children}</div>}
        </div>
    );
}

function AchvRow({ schema, value, onChange }) {
    if (schema.type === "check") {
        return (
            <button type="button" onClick={() => onChange(!value)}
                className="flex items-center gap-2 rounded-lg bg-white/[0.02] px-2.5 py-1.5 hover:bg-white/[0.05] text-left ring-1 ring-white/5">
                <CheckCircle checked={value} />
                <span className="text-[13px] text-slate-200 flex-1">{schema.ko}</span>
                <span className="text-[10px] font-mono text-slate-500">{schema.en}</span>
            </button>
        );
    }
    if (schema.type === "number") {
        return (
            <div className="flex items-center gap-2 rounded-lg bg-white/[0.02] px-2.5 py-1.5 ring-1 ring-white/5">
                <span className="text-[13px] text-slate-200 flex-1">{schema.ko}</span>
                <NumberStepper value={value || 0} onChange={onChange} />
            </div>
        );
    }
    if (schema.type === "slots") {
        return (
            <div className="rounded-lg bg-white/[0.02] px-2.5 py-1.5 ring-1 ring-white/5">
                <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[13px] text-slate-200 flex-1">{schema.ko}</span>
                    <span className="text-[10px] font-mono text-slate-500">{schema.en}</span>
                </div>
                <div className="flex gap-1">
                    {(value || []).map((v, i) => (
                        <button key={i} type="button" onClick={() => onChange(value.map((x, j) => j === i ? !x : x))}
                            className={`w-6 h-6 rounded-full ring-2 text-[10px] font-bold transition-all
                                ${v ? "bg-emerald-500 ring-emerald-400 text-white" : "bg-white/5 ring-white/20 text-slate-500"}`}>
                            {i + 1}
                        </button>
                    ))}
                </div>
            </div>
        );
    }
    if (schema.type === "apprentice") {
        const v = value || { freed: false, defeated: false, name: "" };
        return (
            <div className="rounded-lg bg-white/[0.02] px-2.5 py-1.5 ring-1 ring-white/5 sm:col-span-2">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-[13px] text-slate-200">{schema.ko}</span>
                    <button type="button" onClick={() => onChange({ ...v, freed: !v.freed, defeated: v.freed ? v.defeated : false })}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] ring-1 ${v.freed ? "bg-emerald-500/20 text-emerald-200 ring-emerald-400/30" : "bg-white/5 text-slate-500 ring-white/10"}`}>
                        해방됨
                    </button>
                    <button type="button" onClick={() => onChange({ ...v, defeated: !v.defeated, freed: v.defeated ? v.freed : false })}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] ring-1 ${v.defeated ? "bg-rose-500/20 text-rose-200 ring-rose-400/30" : "bg-white/5 text-slate-500 ring-white/10"}`}>
                        격퇴됨
                    </button>
                </div>
                <input type="text" value={v.name || ""} onChange={e => onChange({ ...v, name: e.target.value })}
                    placeholder="이름 (Name)"
                    className="w-full rounded-md bg-black/30 px-2 py-1 text-[12px] text-white placeholder:text-slate-600 ring-1 ring-white/10 outline-none focus:ring-rose-400/40" />
            </div>
        );
    }
    return null;
}

function RewardRow({ schema, value, onChange }) {
    const isNum = schema.type === "number";
    return (
        <div className="rounded-lg bg-white/[0.02] px-3 py-2 ring-1 ring-white/5">
            <div className="flex items-start gap-2">
                {isNum ? (
                    <div className="shrink-0 mt-0.5"><NumberStepper value={value || 0} onChange={onChange} /></div>
                ) : (
                    <button type="button" onClick={() => onChange(!value)} className="shrink-0 mt-0.5">
                        <CheckCircle checked={value} size="lg" />
                    </button>
                )}
                <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold text-white">{schema.ko}</span>
                        <span className="text-[10px] font-mono text-slate-500">({schema.en})</span>
                    </div>
                    {schema.desc && (
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{schema.desc}</p>
                    )}
                </div>
            </div>
        </div>
    );
}

function NecroRow({ schema, value, onChange }) {
    const slots = value || new Array(schema.slots).fill(false);
    const filled = slots.filter(Boolean).length;
    return (
        <div className="rounded-lg bg-white/[0.02] px-3 py-2 ring-1 ring-white/5">
            <div className="flex items-start gap-2">
                <div className="shrink-0 flex gap-1 mt-0.5">
                    {slots.map((v, i) => (
                        <button key={i} type="button" onClick={() => onChange(slots.map((x, j) => j === i ? !x : x))}>
                            <CheckCircle checked={v} size="md" />
                        </button>
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold text-white">{schema.ko}</span>
                        <span className="text-[10px] font-mono text-slate-500">({schema.en})</span>
                        {schema.slots > 1 && <span className="text-[10px] text-rose-300/70">{filled}/{schema.slots}</span>}
                    </div>
                    {schema.desc && (
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{schema.desc}</p>
                    )}
                </div>
            </div>
        </div>
    );
}

function CheckCircle({ checked, size = "md" }) {
    const px = size === "lg" ? "w-5 h-5" : size === "md" ? "w-4 h-4" : "w-3.5 h-3.5";
    return (
        <span className={`inline-block rounded-full ring-2 transition-colors ${px}
            ${checked ? "bg-emerald-500 ring-emerald-400" : "bg-white/5 ring-white/25"}`} />
    );
}

function NumberStepper({ value, onChange }) {
    return (
        <div className="inline-flex items-center gap-1 rounded-md bg-black/30 ring-1 ring-white/10 overflow-hidden">
            <button type="button" onClick={() => onChange(Math.max(0, (value || 0) - 1))}
                className="w-6 h-6 inline-flex items-center justify-center text-slate-400 hover:bg-white/5">
                <Minus className="w-3 h-3" />
            </button>
            <span className="min-w-[1.5rem] text-center text-[13px] font-mono font-bold text-white px-1">{value || 0}</span>
            <button type="button" onClick={() => onChange((value || 0) + 1)}
                className="w-6 h-6 inline-flex items-center justify-center text-slate-400 hover:bg-white/5">
                <Plus className="w-3 h-3" />
            </button>
        </div>
    );
}

function countAchievements(a) {
    let checks = 0, nums = 0;
    for (const schema of ACHIEVEMENTS) {
        const v = a[schema.id];
        if (schema.type === "check" && v) checks++;
        else if (schema.type === "number" && v > 0) nums += v;
        else if (schema.type === "slots" && Array.isArray(v)) checks += v.filter(Boolean).length;
        else if (schema.type === "apprentice" && v) {
            if (v.freed) checks++; if (v.defeated) checks++;
        }
    }
    return `✓${checks} · Σ${nums}`;
}

function countNecroSlots(n) {
    let filled = 0, total = 0;
    for (const schema of NECROTIC_KNOWLEDGE) {
        total += schema.slots;
        const v = n[schema.id];
        if (Array.isArray(v)) filled += v.filter(Boolean).length;
    }
    return `${filled}/${total}`;
}
