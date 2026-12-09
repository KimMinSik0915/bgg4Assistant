import { useEffect, useMemo, useState } from "react";
import {
    Swords, Zap, ChevronLeft, ChevronRight, Users, Coins,
    Check, Package, ScrollText, UserCircle, Plus, Minus, X,
    Map, Target, BookOpen,
} from "lucide-react";
import { CHARACTERS, CLASSES, SCENARIOS, CAMPAIGNS } from "../resource/dataSet/campaignData";
import { SCENARIO_DETAILS } from "../resource/dataSet/scenarioDetails";
import { createInitialCampaignLog } from "../resource/dataSet/campaignLogSchema";
import characterSheetsData from "../resource/dataSet/characterSheets.json";
import classSheetsData from "../resource/dataSet/classSheets.json";
import CampaignLogTracker from "./CampaignLogTracker";

// 캐릭터 시트 조회
const CHARACTER_SHEETS = characterSheetsData.reduce((acc, s) => {
    acc[s.name.toLowerCase()] = s;
    return acc;
}, {});
const CLASS_SHEETS = classSheetsData.reduce((acc, s) => {
    acc[s.name.toLowerCase()] = s;
    return acc;
}, {});
const getCharacterSheet = (charId) => charId ? CHARACTER_SHEETS[charId] : null;
const getClassSheet     = (classId) => classId ? CLASS_SHEETS[classId] : null;

// 스탯 max 계산 (클래스 모디파이어 반영. xp는 current 보너스라 max 불변)
const effMax = (sheet, classSheet, stat) => {
    if (!sheet) return 0;
    const base = sheet[stat === "hp" ? "health" : stat]?.max ?? 0;
    const mod = classSheet?.stat_modifiers?.[stat === "hp" ? "health" : stat] || 0;
    return Math.max(0, base + mod);
};

// 현재 랭크 (1-indexed). ranks=[5,5,4], xp=7 → rank 2 (첫 줄 완성 + 두 번째 줄 진행 중)
const currentRank = (xp, ranks) => {
    if (!ranks || ranks.length === 0) return 1;
    let remaining = xp;
    for (let i = 0; i < ranks.length; i++) {
        if (remaining < ranks[i]) return i + 1;
        remaining -= ranks[i];
    }
    return ranks.length; // 모두 완성 시 최대 랭크
};

// 초기 캐릭터 고유 스킬 레벨
const initCharSkillLevels = (sheet) => {
    const out = {};
    (sheet?.special_skills || []).forEach(s => {
        if (s.type === "skill" || s.type === "spell") {
            out[s.name] = s.level ?? 1;
        }
    });
    return out;
};

// 초기 클래스 스킬 레벨 (default_level 반영)
const initClassSkillLevels = (classSheet) => {
    const out = {};
    (classSheet?.skills || []).forEach(s => {
        out[s.name] = s.default_level ?? 0;
    });
    return out;
};

// 멤버 상태 초기화 (캐릭터만, 클래스 미선택)
const initMemberState = (sheet) => sheet ? {
    hp:      sheet.health.default,
    skill:   sheet.skill.default,
    magic:   sheet.magic.default,
    actions: sheet.actions.default,
    xp:      sheet.xp.default,
    spells:  0,
    charSkillLevels:  initCharSkillLevels(sheet),
    classSkillLevels: {},
    classBonusApplied: false,
} : null;

// 클래스 선택/변경 시 상태 조정 (xp 보너스 1회 + classSkillLevels 초기화)
const applyClassToState = (state, classSheet, alreadyAppliedClass) => {
    if (!state) return state;
    const mods = classSheet?.stat_modifiers || {};
    let nextXp = state.xp;
    // 같은 클래스 유지 시 보너스 재적용 금지, 다른 클래스로 바뀌면 다시 적용
    if (classSheet && !alreadyAppliedClass) {
        nextXp = state.xp + (mods.xp || 0);
    }
    return {
        ...state,
        xp: nextXp,
        classSkillLevels: initClassSkillLevels(classSheet),
        classBonusApplied: !!classSheet,
    };
};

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
    // 룰: 최초 파티 편성 시 캐릭터/클래스 비용은 공짜, 장비만 예산 소모.
    // 시장 단계에서 영입한 멤버만 캐릭터+클래스 비용 지출.
    // 과거 로컬스토리지 호환: hiredAt 미지정 → "initial" 로 간주.
    const spent = useMemo(() => {
        let s = 0;
        for (const m of party) {
            const atMarket = m.hiredAt === "market";
            if (atMarket) {
                const ch = CHARACTERS.find(c => c.id === m.charId);
                const cl = CLASSES.find(c => c.id === m.classId);
                if (ch) s += ch.cost;
                if (cl) s += cl.cost;
            }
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
            {step === "main"     && <StepMain mode={mode} party={party} setParty={setParty} budget={budget} spent={spent} remaining={remaining} scenario={scenario} setScenario={setScenario} campaignLog={campaignLog} setCampaignLog={setCampaignLog} />}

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
        const sheet = getCharacterSheet(charId);
        setParty(prev => [...prev, {
            charId, classId: null, items: [], hiredAt: "initial",
            state: initMemberState(sheet),
        }]);
    };
    const removeMember = (idx) => {
        setParty(prev => prev.filter((_, i) => i !== idx));
    };
    const updateMember = (idx, patch) => {
        setParty(prev => prev.map((m, i) => {
            if (i !== idx) return m;
            // 클래스 변경 시 state 동기화 (xp 보너스 + classSkillLevels 초기화)
            if ("classId" in patch && patch.classId !== m.classId) {
                const sheet = getCharacterSheet(m.charId);
                const classSheet = getClassSheet(patch.classId);
                const baseState = m.state || initMemberState(sheet);
                const nextState = applyClassToState(baseState, classSheet, m.state?.classBonusApplied && m.classId === patch.classId);
                return { ...m, ...patch, state: nextState };
            }
            return { ...m, ...patch };
        }));
    };

    return (
        <div className="flex flex-col gap-4">
            {/* 예산 요약 */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="mb-2 rounded-lg bg-blue-500/10 ring-1 ring-blue-400/20 px-3 py-1.5 text-[11px] text-blue-200">
                    ⓘ 최초 파티 편성: 캐릭터·클래스 비용 공짜 · 장비 구매만 예산 소모
                </div>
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
                                        <span
                                            className="shrink-0 inline-flex items-center gap-0.5 text-[10px] text-slate-500 tabular-nums"
                                            title="참고가 (최초 편성은 공짜 · 시장 단계 영입 시 차감)"
                                        >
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
                            {char?.race} · {char?.en} · <span className="text-slate-500" title="참고가 (최초 편성 공짜)">{char?.cost}길더</span>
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
                        <span className="text-[10px] text-slate-500 tabular-nums" title="참고가 (최초 편성 공짜)">{cls.cost}길더</span>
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
                                    <span className="text-[10px] text-slate-500 tabular-nums shrink-0" title="참고가">{c.cost}</span>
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
const PLAY_TABS = [
    { id: "map",       label: "지도 · 이벤트 카드 · 수색 배분", icon: Map },
    { id: "objective", label: "주 목표 · 특수규칙",             icon: Target },
    { id: "log",       label: "캠페인 일지",                   icon: BookOpen },
    { id: "party",     label: "파티원 목록",                   icon: Users },
];

function StepMain({ mode, party, setParty, budget, spent, remaining, scenario, setScenario, campaignLog, setCampaignLog }) {
    const [outcome, setOutcome] = useState(null); // "success" | "failure" | null
    const [playTab, setPlayTab] = useState("map");
    const [imgModalOpen, setImgModalOpen] = useState(false);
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

            {/* 시나리오 개요 (탭 공통) */}
            {detail && (
                <section className="rounded-2xl border border-rose-400/20 bg-gradient-to-br from-rose-500/10 to-fuchsia-500/5 p-4 sm:p-5">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="inline-flex items-center rounded-full bg-rose-500/25 px-2 py-0.5 text-[10px] font-bold text-rose-100 ring-1 ring-rose-400/40 tracking-wider uppercase">
                            {detail.code}
                        </span>
                        <h2 className="text-xl font-bold text-white">{detail.ko}</h2>
                        <span className="text-xs text-slate-400">({detail.en})</span>
                        {camp && <span className="ml-auto text-[11px] text-slate-500">{camp.ko}</span>}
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
            )}

            {/* 탭 네비게이션 */}
            {detail ? (
                <>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 flex flex-wrap gap-1">
                        {PLAY_TABS.filter(t => t.id !== "log" || mode === "campaign").map(t => {
                            const Icon = t.icon;
                            const active = playTab === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setPlayTab(t.id)}
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-semibold transition-all ${
                                        active
                                            ? "bg-gradient-to-r from-rose-500/30 to-fuchsia-500/20 text-rose-100 ring-1 ring-rose-400/40 shadow-sm"
                                            : "text-slate-400 hover:text-rose-200 hover:bg-white/[0.05]"
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    <span>{t.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* 탭 콘텐츠 */}
                    {playTab === "map" && (
                        <ScenarioMapTab detail={detail} onOpenModal={() => setImgModalOpen(true)} />
                    )}
                    {playTab === "objective" && (
                        <ScenarioObjectiveTab
                            detail={detail}
                            outcome={outcome}
                            onOutcome={setOutcome}
                            onAdvance={advanceTo}
                        />
                    )}
                    {playTab === "log" && mode === "campaign" && (
                        <CampaignLogTracker state={campaignLog} setState={setCampaignLog} />
                    )}
                    {playTab === "party" && <PartyRosterTab party={party} setParty={setParty} />}

                    {/* 지도 크게 보기 모달 */}
                    {imgModalOpen && detail.mapImage && (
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
                </>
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
        </div>
    );
}

// ---------- Play 탭: 지도 ----------
function ScenarioMapTab({ detail, onOpenModal }) {
    if (!detail.mapImage) {
        return (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-8 text-center text-sm text-slate-400">
                이 시나리오는 지도 이미지가 없습니다.
            </div>
        );
    }
    return (
        <div className="flex flex-col gap-4">
            {detail.mapImage && (
                <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                    <div className="mb-2 flex items-center justify-between">
                        <h3 className="text-xs font-semibold tracking-widest uppercase text-rose-300/80">
                            지도 · 이벤트 카드 · 수색 배분
                        </h3>
                        <button
                            type="button"
                            onClick={onOpenModal}
                            className="text-[11px] text-slate-400 hover:text-rose-300"
                        >
                            크게 보기
                        </button>
                    </div>
                    <button type="button" onClick={onOpenModal} className="w-full">
                        <img
                            src={detail.mapImage}
                            alt={`${detail.ko} 지도`}
                            className="w-full rounded-lg ring-1 ring-white/5 cursor-zoom-in"
                            loading="lazy"
                        />
                    </button>
                </section>
            )}
        </div>
    );
}

// ---------- Play 탭: 주 목표 · 특수규칙 ----------
function ScenarioObjectiveTab({ detail, outcome, onOutcome, onAdvance }) {
    return (
        <div className="flex flex-col gap-4">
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
        </div>
    );
}

// ---------- Peg 행 ----------
function PegRow({ label, labelColor, current, max, onInc, onDec }) {
    const dots = [];
    for (let i = 0; i < max; i++) {
        dots.push(
            <span
                key={i}
                className={`inline-block w-3 h-3 rounded-full ring-1 ${
                    i < current
                        ? "bg-rose-400 ring-rose-300/80 shadow-sm shadow-rose-500/40"
                        : "bg-slate-800 ring-slate-600/50"
                }`}
            />
        );
    }
    return (
        <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold tracking-widest uppercase w-14 shrink-0 ${labelColor}`}>{label}</span>
            <div className="flex items-center gap-1 flex-wrap">
                {dots}
            </div>
            <span className="text-[10px] text-slate-500 tabular-nums ml-1">{current}/{max}</span>
            <div className="ml-auto flex items-center gap-0.5">
                <button
                    type="button"
                    onClick={onDec}
                    disabled={current <= 0}
                    className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/[0.04] ring-1 ring-white/10 text-slate-300 hover:bg-white/[0.1] disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    <Minus className="w-3 h-3" />
                </button>
                <button
                    type="button"
                    onClick={onInc}
                    disabled={current >= max}
                    className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/[0.04] ring-1 ring-white/10 text-slate-300 hover:bg-white/[0.1] disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    <Plus className="w-3 h-3" />
                </button>
            </div>
        </div>
    );
}

// ---------- XP 트랙 (랭크별 줄바꿈) ----------
function XpTrack({ current, ranks, onInc, onDec, max }) {
    // 현재 XP 몇 번째 랭크 줄에 있는지 계산
    let filled = current;
    const rows = ranks.map((len, rankIdx) => {
        const rowFilled = Math.min(filled, len);
        filled -= rowFilled;
        const cells = [];
        for (let i = 0; i < len; i++) {
            cells.push(
                <span
                    key={i}
                    className={`inline-block w-3 h-3 rounded-sm ring-1 ${
                        i < rowFilled
                            ? "bg-amber-400 ring-amber-300/80"
                            : "bg-slate-800 ring-slate-600/50"
                    }`}
                />
            );
        }
        const isComplete = rowFilled === len;
        const isCurrent = rowFilled > 0 && !isComplete;
        return (
            <div key={rankIdx} className={`flex items-center gap-1.5 ${isComplete ? "opacity-50" : ""}`}>
                <span className={`text-[10px] font-mono w-10 shrink-0 ${isCurrent ? "text-amber-300 font-bold" : "text-slate-500"}`}>
                    Rank {rankIdx + 1}
                </span>
                <div className="flex items-center gap-0.5">{cells}</div>
                {isComplete && <Check className="w-3 h-3 text-emerald-400" />}
            </div>
        );
    });
    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold tracking-widest uppercase text-amber-300/80">경험치</span>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 tabular-nums">{current}/{max}</span>
                    <div className="flex items-center gap-0.5">
                        <button
                            type="button"
                            onClick={onDec}
                            disabled={current <= 0}
                            className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/[0.04] ring-1 ring-white/10 text-slate-300 hover:bg-white/[0.1] disabled:opacity-30"
                        >
                            <Minus className="w-3 h-3" />
                        </button>
                        <button
                            type="button"
                            onClick={onInc}
                            disabled={current >= max}
                            className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/[0.04] ring-1 ring-white/10 text-slate-300 hover:bg-white/[0.1] disabled:opacity-30"
                        >
                            <Plus className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            </div>
            {rows}
        </div>
    );
}

// ---------- 시작 스킬/능력 리스트 ----------
// ---------- 주문 슬롯 트랙 (시전자 전용) ----------
function SpellSlotTrack({ current, ranks, onInc, onDec, max }) {
    let filled = current;
    const rows = ranks.map((len, rankIdx) => {
        const rowFilled = Math.min(filled, len);
        filled -= rowFilled;
        const cells = [];
        for (let i = 0; i < len; i++) {
            cells.push(
                <span
                    key={i}
                    className={`inline-block w-3 h-3 rounded-full ring-1 ${
                        i < rowFilled
                            ? "bg-fuchsia-400 ring-fuchsia-300/80"
                            : "bg-slate-800 ring-slate-600/50"
                    }`}
                />
            );
        }
        const isComplete = rowFilled === len;
        const isCurrent  = rowFilled > 0 && !isComplete;
        return (
            <div key={rankIdx} className={`flex items-center gap-1.5 ${isComplete ? "opacity-50" : ""}`}>
                <span className={`text-[10px] font-mono w-10 shrink-0 ${isCurrent ? "text-fuchsia-300 font-bold" : "text-slate-500"}`}>Rank {rankIdx + 1}</span>
                <div className="flex items-center gap-0.5">{cells}</div>
                {isComplete && <Check className="w-3 h-3 text-emerald-400" />}
            </div>
        );
    });
    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold tracking-widest uppercase text-fuchsia-300/80">주문 슬롯</span>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 tabular-nums">{current}/{max}</span>
                    <div className="flex items-center gap-0.5">
                        <button type="button" onClick={onDec} disabled={current <= 0} className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/[0.04] ring-1 ring-white/10 text-slate-300 hover:bg-white/[0.1] disabled:opacity-30">
                            <Minus className="w-3 h-3" />
                        </button>
                        <button type="button" onClick={onInc} disabled={current >= max} className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/[0.04] ring-1 ring-white/10 text-slate-300 hover:bg-white/[0.1] disabled:opacity-30">
                            <Plus className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            </div>
            {rows}
        </div>
    );
}

function SpecialSkillsList({ skills }) {
    if (!skills || skills.length === 0) {
        return <div className="text-[11px] text-slate-500 italic">시작 스킬 없음</div>;
    }
    const typeStyle = {
        skill:          { bg: "bg-rose-500/10 ring-rose-400/30",      fg: "text-rose-100",     label: "스킬" },
        spell:          { bg: "bg-fuchsia-500/10 ring-fuchsia-400/30", fg: "text-fuchsia-100", label: "주문" },
        innate_ability: { bg: "bg-slate-500/15 ring-slate-400/30",    fg: "text-slate-100",    label: "타고남" },
    };
    return (
        <div className="flex flex-col gap-1">
            {skills.map((s, i) => {
                const style = typeStyle[s.type] || typeStyle.skill;
                return (
                    <div key={i} className={`flex items-center gap-2 rounded-lg px-2 py-1 ring-1 ${style.bg}`}>
                        <span className={`text-[9px] font-bold uppercase tracking-wider shrink-0 ${style.fg} opacity-70`}>
                            {style.label}
                        </span>
                        <span className={`text-xs font-semibold ${style.fg}`}>{s.name_ko}</span>
                        <span className="text-[10px] text-slate-500">({s.name})</span>
                        {s.category_ko && (
                            <span className="text-[10px] text-slate-500">· {s.category_ko}</span>
                        )}
                        {s.school_ko && (
                            <span className="text-[10px] text-slate-500">· {s.school_ko}</span>
                        )}
                        {typeof s.level === "number" && s.max_level ? (
                            <span className="text-[10px] text-slate-400 font-mono ml-auto">Lv {s.level}/{s.max_level}</span>
                        ) : typeof s.level === "number" ? (
                            <span className="text-[10px] text-slate-400 font-mono ml-auto">Lv {s.level}</span>
                        ) : null}
                        {s.in_armour_slot && (
                            <span className="text-[9px] bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/20 rounded px-1 py-0.5 font-semibold">갑옷 슬롯</span>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// ---------- 클래스 능력 섹션 (innate_abilities + innate_spells) ----------
function ClassAbilities({ classSheet }) {
    if (!classSheet) return null;
    const abilities = classSheet.innate_abilities || [];
    const innateSpells = classSheet.innate_spells || [];
    if (abilities.length === 0 && innateSpells.length === 0) return null;
    return (
        <div>
            <div className="text-[10px] font-bold tracking-widest uppercase text-rose-300/80 mb-1.5">직업 능력</div>
            <div className="flex flex-col gap-1">
                {abilities.map((a, i) => (
                    <div key={`a${i}`} className="flex items-center gap-2 rounded-lg bg-rose-500/10 ring-1 ring-rose-400/20 px-2 py-1">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-rose-200 opacity-70">능력</span>
                        <span className="text-xs font-semibold text-rose-100">{a.name_ko}</span>
                        <span className="text-[10px] text-slate-500">({a.name})</span>
                    </div>
                ))}
                {innateSpells.map((s, i) => (
                    <div key={`s${i}`} className="flex items-center gap-2 rounded-lg bg-fuchsia-500/10 ring-1 ring-fuchsia-400/20 px-2 py-1">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-fuchsia-200 opacity-70">내재 주문</span>
                        <span className="text-xs font-semibold text-fuchsia-100">{s.name_ko}</span>
                        <span className="text-[10px] text-slate-500">({s.name})</span>
                        {s.school_ko && <span className="text-[10px] text-slate-500 ml-auto">{s.school_ko}</span>}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ---------- 스킬 투자 트리 ----------
function SkillTree({ title, skills, levels, origin, rank, onInvest }) {
    if (!skills || skills.length === 0) return null;
    return (
        <div>
            <div className="text-[10px] font-bold tracking-widest uppercase text-slate-400 mb-1.5">{title}</div>
            <div className="flex flex-col gap-1">
                {skills.map((s, i) => {
                    const cur = levels[s.name] || 0;
                    const dots = [];
                    for (let lv = 1; lv <= s.max_level; lv++) {
                        const invested = lv <= cur;
                        const canInvest = !invested && lv === cur + 1 && lv <= rank;
                        const canUninvest = lv === cur && cur > (origin === "char" ? (s.level || 1) : (s.default_level || 0));
                        dots.push(
                            <button
                                key={lv}
                                type="button"
                                disabled={!canInvest && !canUninvest}
                                onClick={() => {
                                    if (canInvest) onInvest(origin, s.name, +1);
                                    else if (canUninvest) onInvest(origin, s.name, -1);
                                }}
                                title={
                                    invested
                                        ? (canUninvest ? `Lv ${lv} 해제` : `Lv ${lv} (고정)`)
                                        : (canInvest
                                            ? `Lv ${lv} 투자 (현재 랭크 ${rank})`
                                            : `랭크 ${lv} 이상 필요 (현재 ${rank})`)
                                }
                                className={`inline-block w-3.5 h-3.5 rounded-sm ring-1 transition ${
                                    invested
                                        ? "bg-rose-400 ring-rose-300/80 shadow-sm shadow-rose-500/40 hover:ring-rose-200"
                                        : canInvest
                                            ? "bg-slate-800 ring-rose-400/40 hover:bg-rose-500/30 cursor-pointer"
                                            : "bg-slate-800 ring-slate-700/50 cursor-not-allowed"
                                }`}
                            />
                        );
                    }
                    return (
                        <div key={i} className="flex items-center gap-2 text-[11px]">
                            <span className="text-slate-200 font-semibold truncate flex-1 min-w-0">
                                {s.name_ko}
                                <span className="text-slate-500 font-normal ml-1">({s.category_ko || s.name})</span>
                            </span>
                            <div className="flex items-center gap-0.5 shrink-0">{dots}</div>
                            <span className="text-[10px] text-slate-500 tabular-nums w-10 text-right">Lv {cur}/{s.max_level}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ---------- Play 탭: 파티원 목록 ----------
function PartyRosterTab({ party, setParty }) {
    if (party.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-8 text-center">
                <UserCircle className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">파티가 비어 있습니다.</p>
            </div>
        );
    }

    const updateMemberState = (idx, key, delta, max) => {
        setParty(prev => prev.map((m, i) => {
            if (i !== idx) return m;
            const sheet = getCharacterSheet(m.charId);
            const curState = m.state || initMemberState(sheet) || {};
            const next = Math.max(0, Math.min(max, (curState[key] || 0) + delta));
            return { ...m, state: { ...curState, [key]: next } };
        }));
    };

    const investSkillLevel = (idx, origin, skillName, delta) => {
        setParty(prev => prev.map((m, i) => {
            if (i !== idx) return m;
            const sheet = getCharacterSheet(m.charId);
            const curState = m.state || initMemberState(sheet) || {};
            const key = origin === "char" ? "charSkillLevels" : "classSkillLevels";
            const levels = { ...(curState[key] || {}) };
            levels[skillName] = Math.max(0, (levels[skillName] || 0) + delta);
            return { ...m, state: { ...curState, [key]: levels } };
        }));
    };

    const resetMemberState = (idx) => {
        setParty(prev => prev.map((m, i) => {
            if (i !== idx) return m;
            const sheet = getCharacterSheet(m.charId);
            const classSheet = getClassSheet(m.classId);
            const baseState = initMemberState(sheet);
            return { ...m, state: applyClassToState(baseState, classSheet, false) };
        }));
    };

    return (
        <div className="flex flex-col gap-3">
            {party.map((m, i) => {
                const c = CHARACTERS.find(x => x.id === m.charId);
                const cl = CLASSES.find(x => x.id === m.classId);
                const sheet = getCharacterSheet(m.charId);
                const classSheet = getClassSheet(m.classId);
                const state = m.state || initMemberState(sheet) || {};
                const itemsTotal = (m.items || []).reduce((s, it) => s + (it.cost || 0), 0);
                const rank = sheet ? currentRank(state.xp || 0, sheet.xp.ranks) : 1;
                const maxHp  = effMax(sheet, classSheet, "hp");
                const maxSk  = effMax(sheet, classSheet, "skill");
                const maxMg  = effMax(sheet, classSheet, "magic");
                const maxAc  = effMax(sheet, classSheet, "actions");
                const spellSlots = classSheet?.spells;

                return (
                    <div key={i} className="rounded-2xl border border-rose-400/20 bg-white/[0.02] p-3 sm:p-4">
                        {/* 상단: 초상화 + 이름 */}
                        <div className="flex items-start gap-3 mb-3">
                            {c?.image && (
                                <img
                                    src={c.image}
                                    alt={c.ko}
                                    className="shrink-0 rounded-lg object-cover ring-1 ring-rose-400/30"
                                    style={{ width: "6rem", height: "4.5rem" }}
                                    loading="lazy"
                                />
                            )}
                            <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-mono text-rose-300/70 tracking-widest uppercase">모험가 {i + 1}</div>
                                <div className="text-base font-bold text-white">{c?.ko || "—"}</div>
                                <div className="text-[11px] text-slate-500">
                                    {c?.race} · {c?.en} · <span title="참고가 (최초 편성 공짜)">{c?.cost}길더</span>
                                </div>
                            </div>
                            {sheet && (
                                <button
                                    type="button"
                                    onClick={() => resetMemberState(i)}
                                    title="스탯/XP를 보드 기본값으로 리셋"
                                    className="shrink-0 text-[10px] text-slate-500 hover:text-rose-300 underline underline-offset-2"
                                >
                                    리셋
                                </button>
                            )}
                        </div>

                        {/* 직업 */}
                        {cl ? (
                            <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 ring-1 ring-rose-400/30 p-2 mb-3">
                                {cl.image && (
                                    <img
                                        src={cl.image}
                                        alt={cl.ko}
                                        className="rounded object-cover ring-1 ring-rose-400/30"
                                        style={{ width: "7rem", height: "2.1rem" }}
                                        loading="lazy"
                                    />
                                )}
                                <Swords className="w-3.5 h-3.5 text-rose-200" />
                                <span className="text-sm font-semibold text-white">{cl.ko}</span>
                                <span className="text-[11px] text-slate-400">· {cl.family}</span>
                                <span className="ml-auto text-[10px] text-slate-500 tabular-nums" title="참고가">{cl.cost}길더</span>
                            </div>
                        ) : (
                            <div className="rounded-lg bg-slate-500/10 ring-1 ring-slate-500/20 px-3 py-2 text-[12px] text-slate-400 mb-3">
                                직업 미선택
                            </div>
                        )}

                        {/* 스탯 시트 */}
                        {sheet ? (
                            <div className="rounded-xl bg-slate-900/50 ring-1 ring-white/5 p-3 flex flex-col gap-2">
                                {/* 랭크 배지 */}
                                <div className="flex items-center justify-between mb-1">
                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500/30 to-rose-500/20 px-3 py-0.5 ring-1 ring-amber-400/30">
                                        <span className="text-[9px] font-bold uppercase tracking-widest text-amber-200/90">현재 랭크</span>
                                        <span className="text-sm font-black text-amber-100 tabular-nums">{rank}</span>
                                        <span className="text-[10px] text-amber-200/70">/ {sheet.xp.max_rank}</span>
                                    </div>
                                    {classSheet?.stat_modifiers?.xp > 0 && (
                                        <span className="text-[10px] text-emerald-300" title="클래스 보너스 XP (영입 시 적용)">+{classSheet.stat_modifiers.xp} XP (직업)</span>
                                    )}
                                </div>

                                <PegRow label="HP"    labelColor="text-rose-300"    current={state.hp}      max={maxHp} onInc={() => updateMemberState(i, "hp",      +1, maxHp)} onDec={() => updateMemberState(i, "hp",      -1, maxHp)} />
                                <PegRow label="SKILL" labelColor="text-sky-300"     current={state.skill}   max={maxSk} onInc={() => updateMemberState(i, "skill",   +1, maxSk)} onDec={() => updateMemberState(i, "skill",   -1, maxSk)} />
                                <PegRow label="MAGIC" labelColor="text-fuchsia-300" current={state.magic}   max={maxMg} onInc={() => updateMemberState(i, "magic",   +1, maxMg)} onDec={() => updateMemberState(i, "magic",   -1, maxMg)} />
                                <PegRow label="ACT"   labelColor="text-emerald-300" current={state.actions} max={maxAc} onInc={() => updateMemberState(i, "actions", +1, maxAc)} onDec={() => updateMemberState(i, "actions", -1, maxAc)} />

                                <div className="h-px bg-white/5 my-1" />

                                <XpTrack
                                    current={state.xp}
                                    max={sheet.xp.max}
                                    ranks={sheet.xp.ranks}
                                    onInc={() => updateMemberState(i, "xp", +1, sheet.xp.max)}
                                    onDec={() => updateMemberState(i, "xp", -1, sheet.xp.max)}
                                />

                                {/* 주문 슬롯 트랙 (시전자 전용) */}
                                {spellSlots && (
                                    <>
                                        <div className="h-px bg-white/5 my-1" />
                                        <SpellSlotTrack
                                            current={state.spells || 0}
                                            max={spellSlots.max}
                                            ranks={spellSlots.ranks}
                                            onInc={() => updateMemberState(i, "spells", +1, spellSlots.max)}
                                            onDec={() => updateMemberState(i, "spells", -1, spellSlots.max)}
                                        />
                                    </>
                                )}

                                <div className="h-px bg-white/5 my-1" />

                                <div>
                                    <div className="text-[10px] font-bold tracking-widest uppercase text-slate-400 mb-1.5">시작 스킬 · 능력</div>
                                    <SpecialSkillsList skills={sheet.special_skills} />
                                </div>

                                {classSheet && (
                                    <>
                                        <div className="h-px bg-white/5 my-1" />
                                        <ClassAbilities classSheet={classSheet} />
                                    </>
                                )}

                                {/* 스킬 투자 트리 */}
                                {(sheet.special_skills?.some(s => s.type === "skill" || s.type === "spell") || classSheet?.skills?.length > 0) && (
                                    <>
                                        <div className="h-px bg-white/5 my-1" />
                                        <div className="text-[11px] text-slate-500 italic mb-1">
                                            ⓘ 현재 랭크 <span className="text-amber-300 font-bold">{rank}</span> 이하만 투자 가능 · 클릭하여 +1 레벨
                                        </div>
                                        {sheet.special_skills?.filter(s => s.type === "skill" || s.type === "spell").length > 0 && (
                                            <SkillTree
                                                title="캐릭터 고유 스킬"
                                                skills={sheet.special_skills.filter(s => s.type === "skill" || s.type === "spell").map(s => ({
                                                    name: s.name,
                                                    name_ko: s.name_ko,
                                                    category_ko: s.category_ko || s.school_ko,
                                                    max_level: s.max_level ?? (s.level ?? 1),
                                                    level: s.level ?? 1,
                                                }))}
                                                levels={state.charSkillLevels || {}}
                                                origin="char"
                                                rank={rank}
                                                onInvest={(origin, name, delta) => investSkillLevel(i, origin, name, delta)}
                                            />
                                        )}
                                        {classSheet?.skills?.length > 0 && (
                                            <div className={sheet.special_skills?.length > 0 ? "mt-2" : ""}>
                                                <SkillTree
                                                    title={`직업 스킬 (${classSheet.name_ko})`}
                                                    skills={classSheet.skills}
                                                    levels={state.classSkillLevels || {}}
                                                    origin="class"
                                                    rank={rank}
                                                    onInvest={(origin, name, delta) => investSkillLevel(i, origin, name, delta)}
                                                />
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="rounded-lg bg-slate-500/5 ring-1 ring-slate-500/20 px-3 py-2 text-[11px] text-slate-500 italic">
                                캐릭터 시트 데이터 없음
                            </div>
                        )}

                        {/* 장비 요약 */}
                        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-400 px-1">
                            <span className="flex items-center gap-1.5">
                                <Package className="w-3 h-3 text-amber-300" />
                                장비 {(m.items || []).length}건
                            </span>
                            <span className="text-amber-300 font-semibold tabular-nums">{itemsTotal}길더</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
