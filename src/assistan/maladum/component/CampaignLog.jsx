import { useEffect, useMemo, useState } from "react";
import {
    Swords, Zap, ChevronLeft, ChevronRight, Users, Coins,
    Check, Package, ScrollText, UserCircle, Plus, Minus, X,
} from "lucide-react";
import { CHARACTERS, CLASSES, SCENARIOS, CAMPAIGNS } from "../resource/dataSet/campaignData";
import { SCENARIO_DETAILS } from "../resource/dataSet/scenarioDetails";
import { createInitialCampaignLog } from "../resource/dataSet/campaignLogSchema";
import CampaignLogTracker from "./CampaignLogTracker";

const STORAGE_KEY = "maladum-campaign-log-v1";

function loadStored() {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch { return null; }
}
function saveStored(obj) {
    if (typeof window === "undefined") return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); } catch {}
}

const DEFAULT_CAMPAIGN_BUDGET = 100;

export default function CampaignLog() {
    const stored = useMemo(loadStored, []);
    const [step, setStep] = useState(() => stored?.step || "mode");
    const [mode, setMode] = useState(() => stored?.mode || null);                 // "campaign" | "oneshot"
    const [playerCount, setPlayerCount] = useState(() => stored?.playerCount || 1);
    const [budget, setBudget] = useState(() => stored?.budget ?? DEFAULT_CAMPAIGN_BUDGET);
    const [party, setParty] = useState(() => stored?.party || []);                // [{ charId, classId, items: [{itemId, count}] }]
    const [scenario, setScenario] = useState(() => stored?.scenario || null);
    const [campaignLog, setCampaignLog] = useState(() => stored?.campaignLog || createInitialCampaignLog());

    useEffect(() => {
        saveStored({ step, mode, playerCount, budget, party, scenario, campaignLog });
    }, [step, mode, playerCount, budget, party, scenario, campaignLog]);

    const resetAll = () => {
        if (!window.confirm("모든 캠페인 로그를 초기화합니다. 계속할까요?")) return;
        setStep("mode"); setMode(null); setPlayerCount(1);
        setBudget(DEFAULT_CAMPAIGN_BUDGET); setParty([]); setScenario(null);
        setCampaignLog(createInitialCampaignLog());
    };

    // ---- 비용 계산 ----
    const spent = useMemo(() => {
        let s = 0;
        for (const m of party) {
            const ch = CHARACTERS.find(c => c.id === m.charId);
            const cl = CLASSES.find(c => c.id === m.classId);
            if (ch) s += ch.cost;
            if (cl) s += cl.cost;
            for (const it of (m.items || [])) {
                s += (it.cost || 0);
            }
        }
        return s;
    }, [party]);
    const remaining = budget - spent;

    // ---- 네비게이션 ----
    const goNext = () => {
        if (step === "mode") {
            if (!mode) return;
            if (mode === "campaign") setBudget(DEFAULT_CAMPAIGN_BUDGET);
            setStep("party");
        } else if (step === "party") {
            if (party.length === 0) { alert("최소 1명의 모험가를 영입해주세요."); return; }
            if (remaining < 0) { alert(`예산 초과 (${remaining} 길더). 조정해주세요.`); return; }
            if (mode === "oneshot") setStep("scenario");
            else {
                // 캠페인 → 자동으로 입문 퀘스트 (영광과 동전을 위하여)로 시작
                setScenario("of-coin-glory");
                setStep("main");
            }
        } else if (step === "scenario") {
            if (!scenario) { alert("시나리오를 선택해주세요."); return; }
            setStep("main");
        }
    };
    const goBack = () => {
        if (step === "party") setStep("mode");
        else if (step === "scenario") setStep("party");
        else if (step === "main") setStep(mode === "oneshot" ? "scenario" : "party");
    };

    return (
        <div className="flex flex-col gap-4 max-w-3xl mx-auto">
            {/* 진행 표시 */}
            <StepProgress step={step} mode={mode} />

            {step === "mode"     && <StepMode mode={mode} setMode={setMode} playerCount={playerCount} setPlayerCount={setPlayerCount} />}
            {step === "party"    && <StepParty mode={mode} playerCount={playerCount} budget={budget} setBudget={setBudget} party={party} setParty={setParty} spent={spent} remaining={remaining} />}
            {step === "scenario" && <StepScenario scenario={scenario} setScenario={setScenario} />}
            {step === "main"     && <StepMain mode={mode} party={party} budget={budget} spent={spent} remaining={remaining} scenario={scenario} setScenario={setScenario} campaignLog={campaignLog} setCampaignLog={setCampaignLog} />}

            {/* 하단 네비게이션 */}
            <div className="flex items-center justify-between gap-2 mt-2">
                <button
                    type="button"
                    onClick={goBack}
                    disabled={step === "mode"}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] px-4 py-2.5 text-sm text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08] disabled:opacity-40"
                >
                    <ChevronLeft className="w-4 h-4" /> 이전
                </button>

                <button
                    type="button"
                    onClick={resetAll}
                    className="text-[11px] text-slate-500 hover:text-rose-300"
                >
                    전체 초기화
                </button>

                {step !== "main" ? (
                    <button
                        type="button"
                        onClick={goNext}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/20 hover:opacity-90"
                    >
                        다음 <ChevronRight className="w-4 h-4" />
                    </button>
                ) : (
                    <span className="text-[11px] text-slate-500">진행 중</span>
                )}
            </div>
        </div>
    );
}

// ---------- 진행 표시 ----------
function StepProgress({ step, mode }) {
    const steps = mode === "oneshot"
        ? ["mode", "party", "scenario", "main"]
        : ["mode", "party", "main"];
    const labels = { mode: "모드·인원", party: "파티 편성", scenario: "시나리오", main: "진행" };
    const idx = steps.indexOf(step);
    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {steps.map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                    <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                        i < idx ? "bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30"
                        : i === idx ? "bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white shadow"
                        : "bg-white/[0.03] text-slate-500 ring-1 ring-white/10"
                    }`}>
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-black/30 text-[10px]">{i + 1}</span>
                        {labels[s]}
                    </div>
                    {i < steps.length - 1 && <ChevronRight className="w-3 h-3 text-slate-600" />}
                </div>
            ))}
        </div>
    );
}

// ---------- Step 1: 모드 + 인원 ----------
function StepMode({ mode, setMode, playerCount, setPlayerCount }) {
    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h2 className="text-lg font-bold text-white mb-1">게임 모드</h2>
                <p className="text-xs text-slate-400 mb-4">어떤 방식으로 플레이할지 선택하세요.</p>
                <div className="grid grid-cols-2 gap-3">
                    <ModeCard
                        active={mode === "campaign"}
                        onClick={() => setMode("campaign")}
                        icon={<ScrollText className="w-5 h-5" />}
                        title="캠페인"
                        desc="시나리오 0부터 순차 진행. 기본 100 길더로 시작."
                    />
                    <ModeCard
                        active={mode === "oneshot"}
                        onClick={() => setMode("oneshot")}
                        icon={<Zap className="w-5 h-5" />}
                        title="원샷"
                        desc="원하는 시나리오·예산으로 단발성 플레이."
                    />
                </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h2 className="text-lg font-bold text-white mb-1">플레이 인원</h2>
                <p className="text-xs text-slate-400 mb-4">최대 4명까지 가능합니다.</p>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setPlayerCount(Math.max(1, playerCount - 1))}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08]"
                    >
                        <Minus className="w-4 h-4" />
                    </button>
                    <div className="flex-1 text-center">
                        <div className="text-4xl font-bold text-white">{playerCount}</div>
                        <div className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">명</div>
                    </div>
                    <button
                        onClick={() => setPlayerCount(Math.min(4, playerCount + 1))}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08]"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
                <p className="mt-3 text-[11px] text-slate-500 text-center">
                    * 솔로·협동 모두 가능. 참고로 모험가 수(파티 내 캐릭터)는 다음 단계에서 1~4명으로 별도 설정합니다.
                </p>
            </div>
        </div>
    );
}

function ModeCard({ active, onClick, icon, title, desc }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex flex-col items-start gap-2 rounded-xl p-4 text-left transition-all ${
                active
                    ? "bg-gradient-to-br from-rose-500/20 to-fuchsia-500/20 ring-2 ring-rose-400/60 shadow-lg shadow-rose-500/10"
                    : "bg-white/[0.02] ring-1 ring-white/10 hover:bg-white/[0.04]"
            }`}
        >
            <div className={`inline-flex items-center justify-center w-9 h-9 rounded-lg ${active ? "bg-rose-500/30 text-rose-100" : "bg-white/[0.05] text-slate-300"}`}>
                {icon}
            </div>
            <div className="text-base font-bold text-white">{title}</div>
            <div className="text-[11px] text-slate-400 leading-relaxed">{desc}</div>
            {active && <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-rose-200"><Check className="w-3 h-3" /> 선택됨</div>}
        </button>
    );
}

// ---------- Step 2: 파티 편성 ----------
function StepParty({ mode, playerCount, budget, setBudget, party, setParty, spent, remaining }) {
    const canAddMore = party.length < 4;

    const addMember = (charId) => {
        if (!canAddMore) return;
        setParty(prev => [...prev, { charId, classId: null, items: [] }]);
    };
    const removeMember = (idx) => {
        setParty(prev => prev.filter((_, i) => i !== idx));
    };
    const updateMember = (idx, patch) => {
        setParty(prev => prev.map((m, i) => i === idx ? { ...m, ...patch } : m));
    };

    return (
        <div className="flex flex-col gap-4">
            {/* 예산 요약 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-4">
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-slate-500">예산</div>
                            {mode === "oneshot" ? (
                                <input
                                    type="number"
                                    min={0}
                                    value={budget}
                                    onChange={e => setBudget(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                    onFocus={e => e.target.select()}
                                    className="w-24 bg-transparent text-xl font-bold text-white tabular-nums outline-none focus:ring-1 focus:ring-rose-400/40 rounded px-1"
                                />
                            ) : (
                                <div className="text-xl font-bold text-white tabular-nums">{budget}</div>
                            )}
                            <div className="text-[10px] text-slate-500">길더 {mode === "campaign" && "(기본 100)"}</div>
                        </div>
                        <div className="h-10 w-px bg-white/10" />
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-slate-500">사용</div>
                            <div className="text-xl font-bold text-rose-200 tabular-nums">{spent}</div>
                        </div>
                        <div className="h-10 w-px bg-white/10" />
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-slate-500">잔액</div>
                            <div className={`text-xl font-bold tabular-nums ${remaining < 0 ? "text-rose-400" : "text-emerald-300"}`}>
                                {remaining}
                            </div>
                        </div>
                    </div>
                    <div className="text-[11px] text-slate-500">
                        <Users className="inline w-3 h-3 mr-1" />
                        파티 {party.length}/4명 · 플레이 인원 {playerCount}명
                    </div>
                </div>
                {remaining < 0 && (
                    <div className="mt-2 rounded-lg bg-rose-500/15 ring-1 ring-rose-400/30 px-3 py-1.5 text-[11px] text-rose-200">
                        ⚠ 예산 초과 · {Math.abs(remaining)} 길더 부족
                    </div>
                )}
            </div>

            {/* 파티 멤버 */}
            {party.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-8 text-center">
                    <UserCircle className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">아래에서 모험가를 영입해 시작하세요.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {party.map((m, i) => (
                        <PartyMemberCard
                            key={i}
                            idx={i}
                            member={m}
                            onRemove={() => removeMember(i)}
                            onUpdate={patch => updateMember(i, patch)}
                        />
                    ))}
                </div>
            )}

            {/* 모험가 추가 */}
            {canAddMore && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-widest uppercase text-rose-300/80">
                            모험가 영입 ({4 - party.length}명 더 가능)
                        </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                        {CHARACTERS.filter(c => !party.find(m => m.charId === c.id)).map(c => (
                            <button
                                key={c.id}
                                onClick={() => addMember(c.id)}
                                className="group text-left rounded-xl bg-white/[0.02] ring-1 ring-white/10 hover:bg-white/[0.06] hover:ring-rose-400/40 overflow-hidden transition"
                            >
                                {c.image && (
                                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                                        <img
                                            src={c.image}
                                            alt={c.ko}
                                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                            loading="lazy"
                                        />
                                    </div>
                                )}
                                <div className="p-2.5">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="text-sm font-semibold text-white truncate">{c.ko}</span>
                                        <span className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-300 tabular-nums">
                                            <Coins className="w-3 h-3" />{c.cost}
                                        </span>
                                    </div>
                                    <div className="text-[10px] text-slate-500 truncate">
                                        {c.race} · {c.note}
                                        {c.recommended && <span className="ml-1 text-rose-300">★</span>}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function PartyMemberCard({ idx, member, onRemove, onUpdate }) {
    const char = CHARACTERS.find(c => c.id === member.charId);
    const cls = CLASSES.find(c => c.id === member.classId);
    const [itemModalOpen, setItemModalOpen] = useState(false);

    const addItem = (cost) => {
        onUpdate({
            items: [...(member.items || []), { cost: Math.max(0, parseInt(cost, 10) || 0) }],
        });
    };
    const removeItem = (i) => {
        onUpdate({ items: member.items.filter((_, idx) => idx !== i) });
    };

    const itemsTotal = (member.items || []).reduce((s, it) => s + (it.cost || 0), 0);

    return (
        <div className="rounded-2xl border border-rose-400/20 bg-white/[0.02] p-3 sm:p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-3 min-w-0">
                    {char?.image && (
                        <img
                            src={char.image}
                            alt={char.ko}
                            className="shrink-0 rounded-lg object-cover ring-1 ring-rose-400/30"
                            style={{ width: "5rem", height: "3.75rem" }}
                            loading="lazy"
                        />
                    )}
                    <div className="min-w-0">
                        <div className="text-[10px] font-mono text-rose-300/70 tracking-widest uppercase">모험가 {idx + 1}</div>
                        <div className="text-base font-bold text-white">{char?.ko}</div>
                        <div className="text-[11px] text-slate-500">
                            {char?.race} · {char?.en} · <span className="text-amber-300 font-semibold">{char?.cost} 길더</span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={onRemove}
                    className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-md bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/20 hover:bg-rose-500/25"
                    title="영입 취소"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* 직업 선택 */}
            <div className="mb-3">
                <div className="mb-1.5 text-[10px] uppercase tracking-widest text-rose-300/70">직업</div>
                {cls ? (
                    <div className="inline-flex items-center gap-2 rounded-lg bg-rose-500/10 ring-1 ring-rose-400/30 px-2 py-1.5 pr-3">
                        {cls.image && (
                            <img
                                src={cls.image}
                                alt={cls.ko}
                                className="rounded object-cover ring-1 ring-rose-400/30"
                                style={{ width: "4rem", height: "1.25rem" }}
                                loading="lazy"
                            />
                        )}
                        <Swords className="w-3.5 h-3.5 text-rose-200" />
                        <span className="text-sm font-semibold text-white">{cls.ko}</span>
                        <span className="text-[11px] text-slate-400">· {cls.family}</span>
                        <span className="text-[11px] font-semibold text-amber-300 tabular-nums">{cls.cost}길더</span>
                        <button
                            onClick={() => onUpdate({ classId: null })}
                            className="ml-1 text-slate-500 hover:text-rose-300"
                            title="변경"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {CLASSES.map(c => (
                            <button
                                key={c.id}
                                onClick={() => onUpdate({ classId: c.id })}
                                className="group text-left rounded-lg bg-white/[0.04] ring-1 ring-white/10 hover:bg-white/[0.08] hover:ring-rose-400/40 overflow-hidden transition"
                                title={`${c.ko} · ${c.desc}`}
                            >
                                {c.image && (
                                    <div className="w-full overflow-hidden bg-slate-900" style={{ aspectRatio: "10/3" }}>
                                        <img
                                            src={c.image}
                                            alt={c.ko}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            loading="lazy"
                                        />
                                    </div>
                                )}
                                <div className="px-2 py-1.5 flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <span className="text-xs font-semibold text-slate-200 truncate">{c.ko}</span>
                                        <span className="ml-1 text-[10px] text-slate-500">· {c.family}</span>
                                    </div>
                                    <span className="text-[11px] font-bold text-amber-300 tabular-nums shrink-0">{c.cost}길더</span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* 장비 (길더만 기록) */}
            <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                        <Package className="w-3.5 h-3.5 text-amber-300" />
                        장비 지출 ({(member.items || []).length}건 · {itemsTotal}길더)
                    </span>
                    <button
                        type="button"
                        onClick={() => setItemModalOpen(true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-400/30 hover:bg-amber-500/25"
                    >
                        <Plus className="w-3 h-3" /> 추가
                    </button>
                </div>
                {(member.items || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {member.items.map((it, i) => (
                            <div key={i} className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-1 ring-1 ring-amber-400/20">
                                <Coins className="w-3 h-3 text-amber-300" />
                                <span className="text-[11px] font-semibold text-amber-100 tabular-nums">{it.cost}</span>
                                <button
                                    onClick={() => removeItem(i)}
                                    className="ml-0.5 w-4 h-4 rounded text-rose-300/70 hover:bg-rose-500/20 hover:text-rose-200 inline-flex items-center justify-center"
                                    title="삭제"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {itemModalOpen && (
                    <ItemCostModal
                        onAdd={(cost) => { addItem(cost); setItemModalOpen(false); }}
                        onClose={() => setItemModalOpen(false)}
                    />
                )}
            </div>
        </div>
    );
}

function ItemCostModal({ onAdd, onClose }) {
    const [value, setValue] = useState("");
    const submit = (e) => {
        e.preventDefault();
        const n = parseInt(value, 10);
        if (!Number.isFinite(n) || n < 0) return;
        onAdd(n);
    };
    return (
        <div
            role="dialog"
            aria-modal="true"
            onClick={onClose}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
            <form
                onSubmit={submit}
                onClick={e => e.stopPropagation()}
                className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-gradient-to-br from-[#140414] via-[#0d0416] to-[#080015] p-5 shadow-2xl"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="닫기"
                    className="absolute right-2 top-2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
                >
                    <X className="w-4 h-4" />
                </button>
                <h3 className="text-lg font-bold text-white mb-1">장비 지출 추가</h3>
                <p className="text-xs text-slate-400 mb-4">사용한 길더를 입력하세요.</p>
                <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-amber-300" />
                    <input
                        type="number"
                        min={0}
                        value={value}
                        onChange={e => setValue(e.target.value)}
                        autoFocus
                        placeholder="길더"
                        className="flex-1 rounded-lg bg-black/30 px-3 py-2.5 text-lg text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40 tabular-nums"
                    />
                </div>
                <div className="mt-5 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08]"
                    >
                        취소
                    </button>
                    <button
                        type="submit"
                        disabled={!value || parseInt(value, 10) < 0}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-fuchsia-500 px-4 py-2 text-xs font-bold text-white shadow hover:opacity-90 disabled:opacity-40"
                    >
                        <Check className="w-3.5 h-3.5" /> 추가
                    </button>
                </div>
            </form>
        </div>
    );
}

// ---------- Step 3: 시나리오 (원샷만) ----------
function StepScenario({ scenario, setScenario }) {
    const [filter, setFilter] = useState("all");
    const list = filter === "all" ? SCENARIOS : SCENARIOS.filter(s => s.campaign === filter);
    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h2 className="text-lg font-bold text-white mb-1">시나리오 선택</h2>
                <p className="text-xs text-slate-400 mb-4">플레이할 시나리오를 선택하세요.</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                    <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>전체</FilterChip>
                    {CAMPAIGNS.map(c => (
                        <FilterChip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>{c.ko}</FilterChip>
                    ))}
                </div>
                <div className="flex flex-col gap-1.5">
                    {list.map(s => {
                        const camp = CAMPAIGNS.find(c => c.id === s.campaign);
                        const active = scenario === s.id;
                        return (
                            <button
                                key={s.id}
                                onClick={() => setScenario(s.id)}
                                className={`text-left rounded-lg p-3 transition-all ${
                                    active
                                        ? "bg-gradient-to-r from-rose-500/20 to-fuchsia-500/10 ring-2 ring-rose-400/60"
                                        : "bg-white/[0.02] ring-1 ring-white/10 hover:bg-white/[0.06]"
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="text-[10px] font-mono text-rose-300/70">#{s.num}</span>
                                            <span className="text-sm font-semibold text-white">{s.ko}</span>
                                            <span className="text-[10px] text-slate-500 truncate">({s.en})</span>
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                            {camp?.ko} · {s.desc}
                                        </div>
                                    </div>
                                    {active && <Check className="w-4 h-4 text-rose-300 shrink-0" />}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

function FilterChip({ active, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-full px-2.5 py-1 text-[11px] transition-colors ${
                active
                    ? "bg-rose-500/25 text-rose-100 ring-1 ring-rose-300/50"
                    : "bg-white/[0.03] text-slate-400 ring-1 ring-white/10 hover:bg-white/[0.08]"
            }`}
        >
            {children}
        </button>
    );
}

// ---------- Step 4: 메인 (시나리오 뷰어) ----------
function StepMain({ mode, party, budget, spent, remaining, scenario, setScenario, campaignLog, setCampaignLog }) {
    const [outcome, setOutcome] = useState(null); // "success" | "failure" | null
    const sc = SCENARIOS.find(s => s.id === scenario);
    const camp = CAMPAIGNS.find(c => c.id === sc?.campaign);
    const detail = SCENARIO_DETAILS[scenario];

    const advanceTo = (nextId) => {
        setOutcome(null);
        setScenario(nextId);
        // 상단으로 스크롤
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="flex flex-col gap-4">
            {/* 파티·예산 요약 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
                    <div className="flex items-center gap-4 flex-wrap">
                        <span className="text-slate-500">모드</span>
                        <span className="text-white font-semibold">{mode === "campaign" ? "캠페인" : "원샷"}</span>
                        <span className="text-slate-700">·</span>
                        <span className="text-slate-500">시나리오</span>
                        <span className="text-white font-semibold">{sc ? `${sc.code} ${sc.ko}` : "—"}</span>
                        <span className="text-slate-700">·</span>
                        <span className="text-slate-500">파티</span>
                        <span className="text-white font-semibold">{party.length}명</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                        <span className="text-slate-500">예산 {budget}</span>
                        <span className="text-slate-700">·</span>
                        <span className="text-slate-500">사용</span>
                        <span className="text-rose-300 font-semibold">{spent}</span>
                        <span className="text-slate-700">·</span>
                        <span className="text-slate-500">잔액</span>
                        <span className={`font-semibold ${remaining < 0 ? "text-rose-400" : "text-emerald-300"}`}>{remaining}</span>
                    </div>
                </div>
            </div>

            {/* 시나리오 상세 */}
            {detail ? (
                <ScenarioView
                    detail={detail}
                    outcome={outcome}
                    onOutcome={setOutcome}
                    onAdvance={advanceTo}
                />
            ) : (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-8 text-center text-sm text-slate-400">
                    <p className="mb-3">선택된 시나리오의 상세 데이터가 아직 없습니다 (<code className="text-rose-300">{scenario}</code>).</p>
                    <button
                        type="button"
                        onClick={() => setScenario("of-coin-glory")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08]"
                    >
                        처음으로 (영광과 동전)
                    </button>
                </div>
            )}

            {/* 캠페인 일지 (캠페인 모드 전용) */}
            {mode === "campaign" && (
                <CampaignLogTracker state={campaignLog} setState={setCampaignLog} />
            )}

            {/* 파티 명단 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-rose-200 mb-2 flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> 파티 명단
                </h3>
                <ul className="flex flex-col gap-1.5">
                    {party.map((m, i) => {
                        const c = CHARACTERS.find(x => x.id === m.charId);
                        const cl = CLASSES.find(x => x.id === m.classId);
                        return (
                            <li key={i} className="flex items-center justify-between gap-2 text-sm">
                                <span className="text-white">
                                    <span className="text-[10px] font-mono text-slate-500 mr-1.5">#{i + 1}</span>
                                    {c?.ko}
                                    <span className="text-slate-500"> · </span>
                                    <span className="text-rose-200">{cl?.ko || "직업 미선택"}</span>
                                </span>
                                <span className="text-[11px] text-slate-500">장비 지출 {(m.items || []).reduce((s, it) => s + (it.cost || 0), 0)}길더</span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}

function ScenarioView({ detail, outcome, onOutcome, onAdvance }) {
    const [imgModalOpen, setImgModalOpen] = useState(false);
    return (
        <div className="flex flex-col gap-4">
            {/* 개요 */}
            <section className="rounded-2xl border border-rose-400/20 bg-gradient-to-br from-rose-500/10 to-fuchsia-500/5 p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center rounded-full bg-rose-500/25 px-2 py-0.5 text-[10px] font-bold text-rose-100 ring-1 ring-rose-400/40 tracking-wider uppercase">
                        {detail.code}
                    </span>
                    <h2 className="text-xl font-bold text-white">{detail.ko}</h2>
                    <span className="text-xs text-slate-400">({detail.en})</span>
                </div>
                {detail.meta && (
                    <div className="mb-2 rounded-lg bg-amber-500/10 ring-1 ring-amber-400/20 px-3 py-1.5 text-[11px] text-amber-200">
                        ⓘ {detail.meta}
                    </div>
                )}
                <p className="text-[13px] text-slate-200 leading-relaxed whitespace-pre-line italic">
                    {detail.intro}
                </p>
            </section>

            {/* 지도 (+ 이벤트카드 + 수색배분) */}
            {detail.mapImage && (
                <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                    <div className="mb-2 flex items-center justify-between">
                        <h3 className="text-xs font-semibold tracking-widest uppercase text-rose-300/80">
                            지도 · 이벤트 카드 · 수색 배분
                        </h3>
                        <button
                            type="button"
                            onClick={() => setImgModalOpen(true)}
                            className="text-[11px] text-slate-400 hover:text-rose-300"
                        >
                            크게 보기
                        </button>
                    </div>
                    <button type="button" onClick={() => setImgModalOpen(true)} className="w-full">
                        <img
                            src={detail.mapImage}
                            alt={`${detail.ko} 지도`}
                            className="w-full rounded-lg ring-1 ring-white/5 cursor-zoom-in"
                            loading="lazy"
                        />
                    </button>
                </section>
            )}

            {/* 목표 */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-xs font-semibold tracking-widest uppercase text-blue-300/80 mb-2">
                    주 목표 (Primary Objective)
                </h3>
                <p className="text-[13px] text-slate-200 leading-relaxed whitespace-pre-line">
                    {detail.primary}
                </p>

                {detail.secondary && (
                    <>
                        <h3 className="mt-4 text-xs font-semibold tracking-widest uppercase text-blue-300/80 mb-2">
                            보조 목표 (Secondary Objective)
                        </h3>
                        <p className="text-[13px] text-slate-200 leading-relaxed whitespace-pre-line">
                            {detail.secondary}
                        </p>
                    </>
                )}

                {detail.specialRules && (
                    <>
                        <h3 className="mt-4 text-xs font-semibold tracking-widest uppercase text-rose-300/80 mb-2">
                            특수 규칙
                        </h3>
                        <p className="text-[13px] text-slate-200 leading-relaxed whitespace-pre-line">
                            {detail.specialRules}
                        </p>
                    </>
                )}

                {detail.setup && (
                    <>
                        <h3 className="mt-4 text-xs font-semibold tracking-widest uppercase text-amber-300/80 mb-2">
                            게임 준비 요약
                        </h3>
                        <p className="text-[13px] text-slate-300 leading-relaxed whitespace-pre-line font-mono">
                            {detail.setup}
                        </p>
                    </>
                )}
            </section>

            {/* 결과 선택 */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-xs font-semibold tracking-widest uppercase text-rose-300/80 mb-3">
                    게임 결과
                </h3>
                <div className="grid grid-cols-2 gap-3 mb-3">
                    <button
                        type="button"
                        onClick={() => onOutcome("success")}
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                            outcome === "success"
                                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20"
                                : "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30 hover:bg-emerald-500/25"
                        }`}
                    >
                        <Check className="w-4 h-4" /> 목표 달성
                    </button>
                    <button
                        type="button"
                        onClick={() => onOutcome("failure")}
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                            outcome === "failure"
                                ? "bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/20"
                                : "bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30 hover:bg-rose-500/25"
                        }`}
                    >
                        <X className="w-4 h-4" /> 목표 실패
                    </button>
                </div>
                {outcome && detail.outcomes?.[outcome] && (
                    <div className={`rounded-lg p-3 ring-1 ${
                        outcome === "success"
                            ? "bg-emerald-500/10 ring-emerald-400/30"
                            : "bg-rose-500/10 ring-rose-400/30"
                    }`}>
                        <div className="text-[10px] uppercase tracking-widest mb-1 opacity-80">
                            {outcome === "success" ? "성공 결말" : "실패 결말"}
                        </div>
                        <p className={`text-[13px] leading-relaxed whitespace-pre-line mb-3 ${
                            outcome === "success" ? "text-emerald-100" : "text-rose-100"
                        }`}>
                            {detail.outcomes[outcome].label}
                        </p>
                        {detail.outcomes[outcome].nextOptions?.length > 0 && (
                            <div>
                                <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                                    다음 시나리오 선택
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    {detail.outcomes[outcome].nextOptions.map(opt => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => onAdvance(opt.id)}
                                            className="flex items-center justify-between gap-2 rounded-lg bg-rose-500/15 ring-1 ring-rose-400/30 hover:bg-rose-500/25 px-3 py-2 text-left"
                                        >
                                            <span className="text-sm font-semibold text-rose-100">{opt.label}</span>
                                            <ChevronRight className="w-4 h-4 text-rose-300 shrink-0" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </section>

            {/* 지도 크게 보기 모달 */}
            {imgModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setImgModalOpen(false)}
                    className="fixed inset-0 z-[60] flex items-center justify-center overflow-auto bg-black/90 p-4 backdrop-blur-sm"
                >
                    <div onClick={e => e.stopPropagation()} className="relative max-w-6xl w-full">
                        <button
                            type="button"
                            onClick={() => setImgModalOpen(false)}
                            aria-label="닫기"
                            className="absolute right-2 top-2 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <img src={detail.mapImage} alt={`${detail.ko} 지도 (확대)`} className="w-full rounded-lg" />
                    </div>
                </div>
            )}
        </div>
    );
}

