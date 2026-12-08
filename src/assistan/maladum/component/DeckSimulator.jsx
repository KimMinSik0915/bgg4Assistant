import { useEffect, useMemo, useState } from "react";
import {
    Shuffle, Undo2, Play, Layers, ChevronDown, ChevronUp, Tag,
    Trash2, Bookmark, Sparkles, RotateCcw, FastForward, Zap, X, Eye,
} from "lucide-react";
import { maladumSets } from "../resource/dataSet/setMeta";
import { allCards, shuffleCards, DREAD_BANDS } from "../util/cardCatalog";
import CardView from "./CardView";

const TYPE_KO_MAP = {
    Environment: "환경",
    Revenant: "레븐넌트",
    Dungeon: "던전",
    Denizen: "주민",
    Novice: "초보",
    Veteran: "베테랑",
    Corrupter: "타락자",
    "Wandering Beast": "유랑 야수",
    Malagaunt: "말라건트",
};

function splitTypes(type) {
    return String(type || "").split(/[+/,]/).map(s => s.trim()).filter(Boolean);
}

const STORAGE_KEY = "maladum-deck-sim-v1";

function loadStoredState() {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function saveStoredState(obj) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch {
        // storage full / disabled — silently ignore
    }
}

// 자동 폐기 룰을 적용하며 덱에서 다음 유효 카드를 찾는다.
// autoDiscardVeteran=true면 Veteran 유형은 자동으로 폐기더미로 보낸다.
function pickNextRespectingAutoDiscard(deck, autoDiscardVeteran) {
    const autoDiscarded = [];
    let remaining = deck;
    let picked = null;
    while (remaining.length > 0) {
        const [next, ...rest] = remaining;
        if (autoDiscardVeteran && splitTypes(next.type).includes("Veteran")) {
            autoDiscarded.push(next);
            remaining = rest;
            continue;
        }
        picked = next;
        remaining = rest;
        break;
    }
    return { picked, remaining, autoDiscarded };
}

// 유형별 요청 수량(remain)에 맞춰, 복합 유형 카드가 여러 수요를 동시 충족하도록 그리디로 덱 구성.
// 반환: { selected: 셔플된 덱, unused: 덱에 들어가지 않은 미사용 풀 }
function buildDeckFromCounts(pool, counts) {
    const remain = { ...counts };
    const selected = [];
    const unused = [];
    const shuffled = shuffleCards(pool);
    for (const card of shuffled) {
        const parts = splitTypes(card.type);
        const useful = parts.filter(p => (remain[p] || 0) > 0);
        if (useful.length === 0) {
            unused.push(card);
            continue;
        }
        selected.push(card);
        for (const p of useful) remain[p]--;
    }
    return { selected: shuffleCards(selected), unused };
}

const BAND_CLASS = [
    "from-emerald-500 to-emerald-600",
    "from-yellow-500 to-yellow-600",
    "from-orange-500 to-orange-600",
    "from-rose-500 to-rose-600",
    "from-red-600 to-red-700",
    "from-fuchsia-600 to-purple-700",
];

export default function DeckSimulator() {
    const defaultSets = useMemo(() => new Set(maladumSets.map(s => s.id)), []);
    const stored = useMemo(loadStoredState, []);

    const [includedSets, setIncludedSets] = useState(() =>
        Array.isArray(stored?.includedSets) ? new Set(stored.includedSets) : defaultSets
    );
    const [typeCounts, setTypeCounts] = useState(() => stored?.typeCounts || {});
    const [dreadBand, setDreadBand] = useState(() => stored?.dreadBand ?? 0);

    // 영역 모델
    const [eventDeck, setEventDeck] = useState(() => stored?.eventDeck || []);
    const [current, setCurrent] = useState(() => stored?.current || null);
    const [discardPile, setDiscardPile] = useState(() => stored?.discardPile || []);
    const [activePlay, setActivePlay] = useState(() => stored?.activePlay || []);
    const [unusedPool, setUnusedPool] = useState(() => stored?.unusedPool || []);
    const [history, setHistory] = useState(() => stored?.history || []);
    const [autoDiscardVeteran, setAutoDiscardVeteran] = useState(() => !!stored?.autoDiscardVeteran);

    const [configOpen, setConfigOpen] = useState(false);
    const [viewingCard, setViewingCard] = useState(null);      // 상세보기 모달
    const [bottomTab, setBottomTab] = useState("keep");         // 하단 탭: keep / discard / unused / history
    const [chainOpen, setChainOpen] = useState(false);          // 연쇄 드로우 유형 선택 메뉴

    const typeMax = useMemo(() => {
        const m = {};
        for (const c of allCards()) {
            if (!includedSets.has(c.setId)) continue;
            for (const t of splitTypes(c.type)) {
                m[t] = (m[t] || 0) + 1;
            }
        }
        return m;
    }, [includedSets]);

    const typeList = useMemo(() => Object.keys(typeMax).sort(), [typeMax]);

    useEffect(() => {
        setTypeCounts(prev => {
            const next = {};
            for (const [t, max] of Object.entries(typeMax)) {
                next[t] = prev[t] !== undefined ? Math.min(prev[t], max) : max;
            }
            return next;
        });
    }, [typeMax]);

    // 모든 주요 상태를 localStorage에 자동 저장 (셔플 & 뽑기 이후 세션 보존)
    useEffect(() => {
        saveStoredState({
            includedSets: Array.from(includedSets),
            typeCounts,
            dreadBand,
            eventDeck,
            current,
            discardPile,
            activePlay,
            unusedPool,
            history,
            autoDiscardVeteran,
        });
    }, [
        includedSets, typeCounts, dreadBand,
        eventDeck, current, discardPile, activePlay, unusedPool, history,
        autoDiscardVeteran,
    ]);

    const targetDeckSize = useMemo(
        () => Object.values(typeCounts).reduce((s, n) => s + (n || 0), 0),
        [typeCounts]
    );

    const cardPool = useMemo(() => {
        return allCards().filter(c => includedSets.has(c.setId));
    }, [includedSets]);

    const remainingInDeck = eventDeck.length;
    const totalKnown = eventDeck.length + (current ? 1 : 0) + discardPile.length + activePlay.length;
    const isSessionActive = totalKnown > 0 || unusedPool.length > 0;

    const resetAllZones = () => {
        setEventDeck([]);
        setCurrent(null);
        setDiscardPile([]);
        setActivePlay([]);
        setUnusedPool([]);
        setHistory([]);
    };

    const handleToggleSet = (setId) => {
        setIncludedSets(prev => {
            const next = new Set(prev);
            if (next.has(setId)) next.delete(setId);
            else next.add(setId);
            return next;
        });
        resetAllZones();
    };

    const setTypeCountDirect = (type, value) => {
        const max = typeMax[type] || 0;
        const safe = Number.isFinite(value) ? value : 0;
        const clamped = Math.max(0, Math.min(max, Math.floor(safe)));
        setTypeCounts(prev => {
            if ((prev[type] || 0) === clamped) return prev;
            return { ...prev, [type]: clamped };
        });
        resetAllZones();
    };

    const setAllMax = () => {
        setTypeCounts(() => ({ ...typeMax }));
        resetAllZones();
    };

    const setAllZero = () => {
        const z = {};
        for (const t of typeList) z[t] = 0;
        setTypeCounts(z);
        resetAllZones();
    };

    // 새 덱 구성 + 첫 카드 공개 (current). 선택되지 않은 카드는 unusedPool로.
    const buildAndDraw = () => {
        if (cardPool.length === 0 || targetDeckSize === 0) return;
        const { selected, unused } = buildDeckFromCounts(cardPool, typeCounts);
        if (selected.length === 0) return;
        const { picked, remaining, autoDiscarded } = pickNextRespectingAutoDiscard(selected, autoDiscardVeteran);
        setEventDeck(remaining);
        setCurrent(picked);
        setDiscardPile(autoDiscarded);
        setActivePlay([]);
        setUnusedPool(unused);
        setHistory([]);
    };

    // 세션 진행 중이면 소프트 리셔플(남은 덱 + 버린 더미만 섞음, 유지/미사용/현재 보존).
    // 세션 시작 전이면 처음부터 빌드.
    const handleReshuffle = () => {
        if (!isSessionActive) {
            buildAndDraw();
            return;
        }
        const toReshuffle = [...eventDeck, ...discardPile];
        if (toReshuffle.length === 0) return;
        setEventDeck(shuffleCards(toReshuffle));
        setDiscardPile([]);
    };

    const handleDraw = () => {
        if (cardPool.length === 0 || targetDeckSize === 0) return;
        if (current) return; // 현재 카드 처리 전엔 뽑기 금지
        if (!isSessionActive) {
            buildAndDraw();
            return;
        }
        if (eventDeck.length === 0) return; // 덱 소진
        const { picked, remaining, autoDiscarded } = pickNextRespectingAutoDiscard(eventDeck, autoDiscardVeteran);
        setEventDeck(remaining);
        if (autoDiscarded.length > 0) {
            setDiscardPile(prev => [...prev, ...autoDiscarded]);
        }
        if (picked) setCurrent(picked);
    };

    // 연쇄 드로우: 특정 유형 카드가 나올 때까지 계속 뽑고, 중간 카드는 모두 버린다.
    // 나온 카드는 current로. 끝까지 못 찾으면 덱 소진.
    const chainDrawUntil = (targetType) => {
        if (current || eventDeck.length === 0) return;
        const discarded = [];
        let remaining = [...eventDeck];
        let found = null;
        while (remaining.length > 0) {
            const [next, ...rest] = remaining;
            remaining = rest;
            if (splitTypes(next.type).includes(targetType)) {
                found = next;
                break;
            }
            discarded.push(next);
        }
        setEventDeck(remaining);
        if (discarded.length > 0) {
            setDiscardPile(prev => [...prev, ...discarded]);
        }
        if (found) setCurrent(found);
    };

    const handleResolveCurrent = (action) => {
        if (!current) return;
        if (action === "discard") {
            setDiscardPile(prev => [...prev, current]);
        } else if (action === "shuffle") {
            setEventDeck(prev => shuffleCards([...prev, current]));
        } else if (action === "keep") {
            setActivePlay(prev => [...prev, current]);
        }
        setHistory(prev => [...prev, { card: current, action }]);
        setCurrent(null);
    };

    // activePlay 카드를 해당 index에서 꺼내 다른 영역으로 보내기
    const handleActivePlayAction = (idx, action) => {
        const card = activePlay[idx];
        if (!card) return;
        const next = activePlay.filter((_, i) => i !== idx);
        setActivePlay(next);
        if (action === "discard") {
            setDiscardPile(prev => [...prev, card]);
        } else if (action === "shuffle") {
            setEventDeck(prev => shuffleCards([...prev, card]));
        }
    };

    // 되돌리기: 현재 공개된 카드를 덱 top으로 되돌림 (#040 예지와 동일한 동작)
    const handleUndo = () => {
        if (!current) return;
        setEventDeck(prev => [current, ...prev]);
        setCurrent(null);
    };

    // 버린 더미에서 조건에 맞는 카드를 꺼내 current로.
    // mode='top'은 가장 최근 들어간 것, mode='random'은 조건 통과 중 랜덤.
    const recallFromDiscard = (predicate, mode) => {
        if (current) return;
        const matched = [];
        for (let i = 0; i < discardPile.length; i++) {
            if (predicate(discardPile[i])) matched.push(i);
        }
        if (matched.length === 0) return;
        let pickIdx;
        if (mode === "random") pickIdx = matched[Math.floor(Math.random() * matched.length)];
        else pickIdx = matched[matched.length - 1]; // top (가장 최근 버린)
        const card = discardPile[pickIdx];
        setDiscardPile(discardPile.filter((_, i) => i !== pickIdx));
        setCurrent(card);
    };

    // 버린 더미 전체를 덱에 넣고 섞기 (#065)
    const recallAllToDeck = () => {
        if (discardPile.length === 0) return;
        setEventDeck(prev => shuffleCards([...prev, ...discardPile]));
        setDiscardPile([]);
    };

    // 미사용 풀에서 유형 필터로 랜덤 1장을 뽑아 current로
    const drawFromUnused = (type) => {
        if (current) return;
        const candidates = type
            ? unusedPool.filter(c => splitTypes(c.type).includes(type))
            : unusedPool.slice();
        if (candidates.length === 0) return;
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        setUnusedPool(unusedPool.filter(c => c !== pick));
        setCurrent(pick);
    };

    // 각 영역의 "매치되는 카드" 수를 미리 계산
    const discardVeteranCount = useMemo(
        () => discardPile.filter(c => splitTypes(c.type).includes("Veteran")).length,
        [discardPile]
    );
    const discardNonVeteranCount = useMemo(
        () => discardPile.filter(c => !splitTypes(c.type).includes("Veteran")).length,
        [discardPile]
    );
    const discardRevenantCount = useMemo(
        () => discardPile.filter(c => splitTypes(c.type).includes("Revenant")).length,
        [discardPile]
    );

    // 미사용 풀의 유형별 수량
    const unusedByType = useMemo(() => {
        const m = {};
        for (const c of unusedPool) {
            for (const t of splitTypes(c.type)) {
                m[t] = (m[t] || 0) + 1;
            }
        }
        return m;
    }, [unusedPool]);
    const unusedTypeList = useMemo(() => Object.keys(unusedByType).sort(), [unusedByType]);

    const canDraw = !current && cardPool.length > 0 && targetDeckSize > 0 &&
        (!isSessionActive || eventDeck.length > 0);
    const empty = cardPool.length === 0 || targetDeckSize === 0;
    const deckEmpty = isSessionActive && !current && eventDeck.length === 0;
    const canReshuffle = !empty && (!isSessionActive || eventDeck.length + discardPile.length > 0);

    const setConfigPanel = (
        <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-rose-300/80">
                    <Layers className="w-3.5 h-3.5" /> 컨텐츠 세트
                </div>
                <div className="flex flex-col gap-1.5">
                    {maladumSets.map(s => {
                        const on = includedSets.has(s.id);
                        return (
                            <button
                                key={s.id}
                                onClick={() => handleToggleSet(s.id)}
                                className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors ${
                                    on
                                        ? "bg-gradient-to-r " + s.accent + " text-white shadow-md"
                                        : "bg-white/[0.02] text-slate-400 hover:bg-white/[0.06]"
                                }`}
                            >
                                <span className="flex items-center gap-2 min-w-0">
                                    <span className={`shrink-0 w-3.5 h-3.5 rounded ring-1 ${on ? "bg-white/90 ring-white/80" : "bg-transparent ring-white/30"}`}>
                                        {on && <span className="block w-full h-full rounded bg-rose-500/90" />}
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-sm font-semibold truncate">{s.name_ko}</span>
                                        <span className="block text-[10px] opacity-70 truncate">{s.name}</span>
                                    </span>
                                </span>
                                <span className={`text-xs tabular-nums ${on ? "text-white" : "text-slate-500"}`}>
                                    {s.data.cards.length}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {typeList.length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-rose-300/80">
                            <Tag className="w-3.5 h-3.5" /> 유형별 매수
                        </span>
                        <div className="flex items-center gap-1 text-[10px]">
                            <button
                                onClick={setAllMax}
                                className="rounded px-1.5 py-0.5 text-slate-400 hover:bg-white/[0.08] hover:text-slate-200"
                            >
                                최대
                            </button>
                            <span className="text-slate-700">·</span>
                            <button
                                onClick={setAllZero}
                                className="rounded px-1.5 py-0.5 text-slate-400 hover:bg-white/[0.08] hover:text-slate-200"
                            >
                                0
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        {typeList.map(t => {
                            const count = typeCounts[t] || 0;
                            const max = typeMax[t] || 0;
                            const label = TYPE_KO_MAP[t] || t;
                            const active = count > 0;
                            return (
                                <div
                                    key={t}
                                    className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 ${
                                        active ? "bg-rose-500/10 ring-1 ring-rose-400/20" : "bg-white/[0.02]"
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <div className={`text-sm font-semibold ${active ? "text-rose-100" : "text-slate-400"}`}>
                                            {label}
                                        </div>
                                        <div className="text-[10px] text-slate-500 truncate">{t}</div>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <input
                                            type="number"
                                            min={0}
                                            max={max}
                                            value={count}
                                            onChange={e => setTypeCountDirect(t, parseInt(e.target.value, 10))}
                                            onFocus={e => e.target.select()}
                                            className="w-14 rounded-md bg-white/[0.04] px-2 py-1 text-center text-sm font-bold text-white tabular-nums ring-1 ring-white/10 outline-none focus:ring-rose-400/40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                        />
                                        <span className="text-[10px] text-slate-500 tabular-nums">/{max}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-3 pt-3 border-t border-white/5 text-[11px] text-slate-500 leading-relaxed">
                        복합 유형 카드 1장은 포함된 모든 유형의 수요를 동시에 충족합니다.<br />
                        (예: 던전+주민 카드 → 던전 1, 주민 1 동시 차감)
                    </div>
                </div>
            )}

            <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">목표 덱 크기</span>
                <span className="text-white font-bold tabular-nums">
                    {targetDeckSize}장
                    {isSessionActive && totalKnown !== targetDeckSize && (
                        <span className="ml-1 text-slate-500">(실제 {totalKnown})</span>
                    )}
                </span>
            </div>

            <label className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 cursor-pointer hover:bg-white/[0.04]">
                <input
                    type="checkbox"
                    checked={autoDiscardVeteran}
                    onChange={e => setAutoDiscardVeteran(e.target.checked)}
                    className="mt-0.5 shrink-0 accent-rose-500"
                />
                <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                        <Zap className="w-3 h-3 text-amber-300" /> 베테랑 자동 폐기
                    </div>
                    <div className="text-[10px] text-slate-500 leading-snug mt-0.5">
                        뽑힌 Veteran 카드를 자동으로 폐기더미로 보내고 다음 카드까지 뽑음 (#049)
                    </div>
                </div>
            </label>
        </div>
    );

    // 하단 탭 설정 (비어있는 탭은 숨김)
    const BOTTOM_TABS = [
        { id: "keep",    label: "유지",    icon: Bookmark,    count: activePlay.length,  color: "amber"   },
        { id: "discard", label: "버린",    icon: Trash2,      count: discardPile.length, color: "slate"   },
        { id: "unused",  label: "미사용",  icon: Sparkles,    count: unusedPool.length,  color: "fuchsia" },
        { id: "history", label: "이력",    icon: RotateCcw,   count: history.length,     color: "cyan"    },
    ];
    const TAB_ACCENT = {
        amber:   { badge: "bg-amber-500/25 text-amber-100 ring-amber-400/40",   active: "bg-amber-500/20 text-amber-100 ring-amber-400/40" },
        slate:   { badge: "bg-slate-500/30 text-slate-100 ring-slate-400/40",   active: "bg-slate-500/20 text-slate-100 ring-slate-400/40" },
        fuchsia: { badge: "bg-fuchsia-500/25 text-fuchsia-100 ring-fuchsia-400/40", active: "bg-fuchsia-500/20 text-fuchsia-100 ring-fuchsia-400/40" },
        cyan:    { badge: "bg-cyan-500/25 text-cyan-100 ring-cyan-400/40",       active: "bg-cyan-500/20 text-cyan-100 ring-cyan-400/40" },
    };
    const availableTabs = BOTTOM_TABS.filter(t => t.count > 0);
    const activeTabId = availableTabs.find(t => t.id === bottomTab)?.id || availableTabs[0]?.id;

    // 세션 중이 아닐 때 보여줄 "덱 구성" 메인 뷰
    const setupView = (
        <div className="flex flex-col gap-4">
            <div className="text-center">
                <h2 className="text-lg sm:text-xl font-bold text-white">덱 구성</h2>
                <p className="mt-1 text-xs text-slate-400">
                    세트와 유형별 매수를 선택한 뒤 셔플 & 뽑기로 시작하세요.
                </p>
            </div>
            {setConfigPanel}
            <button
                onClick={handleDraw}
                disabled={!canDraw}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-500 px-4 py-3.5 text-base font-bold text-white shadow-lg shadow-rose-500/20 transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            >
                <Play className="w-5 h-5" />
                셔플 & 뽑기
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-4 max-w-3xl mx-auto">
            {/* 세션 시작 전 → 설정이 메인 */}
            {!isSessionActive ? setupView : (
                <>
                    {/* 1. 공포 단계 pill 바 (단독) */}
                    <div>
                        <div className="flex items-baseline justify-between mb-1.5 px-1">
                            <span className="text-[10px] tracking-widest uppercase text-rose-300/70">
                                공포 단계
                            </span>
                            <span className="text-xs font-semibold text-white">
                                {DREAD_BANDS[dreadBand].ko}
                                <span className="ml-1 text-[10px] text-slate-500">({DREAD_BANDS[dreadBand].en})</span>
                            </span>
                        </div>
                        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
                            {DREAD_BANDS.map(d => (
                                <button
                                    key={d.id}
                                    onClick={() => setDreadBand(d.id)}
                                    className={`flex-1 min-w-[56px] rounded-lg px-2 py-2 text-[11px] font-semibold whitespace-nowrap transition-all ${
                                        d.id === dreadBand
                                            ? `bg-gradient-to-r ${BAND_CLASS[d.id]} text-white shadow`
                                            : "bg-white/[0.03] text-slate-400 hover:bg-white/[0.08]"
                                    }`}
                                >
                                    {d.ko}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 2. 현재 카드 + 처리 버튼 */}
                    {current ? (
                        <div className="flex flex-col gap-2">
                            <CardView card={current} highlightDread={dreadBand} />
                            <div className="grid grid-cols-3 gap-2">
                                <button
                                    onClick={() => handleResolveCurrent("discard")}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-500/20 px-3 py-2.5 text-sm font-semibold text-slate-100 ring-1 ring-slate-400/30 hover:bg-slate-500/30"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    버리기
                                </button>
                                <button
                                    onClick={() => handleResolveCurrent("shuffle")}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500/20 px-3 py-2.5 text-sm font-semibold text-indigo-100 ring-1 ring-indigo-400/30 hover:bg-indigo-500/30"
                                >
                                    <Shuffle className="w-4 h-4" />
                                    덱에 섞기
                                </button>
                                <button
                                    onClick={() => handleResolveCurrent("keep")}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500/20 px-3 py-2.5 text-sm font-semibold text-amber-100 ring-1 ring-amber-400/30 hover:bg-amber-500/30"
                                >
                                    <Bookmark className="w-4 h-4" />
                                    유지
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-[22vh] min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] text-center p-6">
                            <Shuffle className="w-7 h-7 text-slate-600 mb-2" />
                            <p className="text-sm text-slate-400">
                                {deckEmpty
                                    ? '덱이 비었어요. 하단의 "🔀 다시 섞기"로 되돌리세요.'
                                    : '"카드 뽑기"로 다음 카드를 공개하세요.'}
                            </p>
                        </div>
                    )}

                    {deckEmpty && discardPile.length > 0 && (
                        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
                            덱이 소진되었습니다. "다시 섞기"로 버린 더미를 되돌릴 수 있어요. (유지/미사용 보존)
                        </div>
                    )}

                    {/* 3. 액션 바 */}
                    <div className="flex items-stretch gap-2">
                        <button
                            onClick={handleDraw}
                            disabled={!canDraw}
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Play className="w-4 h-4" />
                            {current ? "현재 카드 처리 필요" : "카드 뽑기"}
                        </button>

                        {!current && eventDeck.length > 0 && typeList.length > 0 && (
                            <div className="relative">
                                <button
                                    onClick={() => setChainOpen(o => !o)}
                                    title="특정 유형 카드가 나올 때까지 뽑기 (중간 카드는 자동 폐기)"
                                    className="h-full inline-flex items-center justify-center gap-1 rounded-xl bg-cyan-500/15 px-3 py-3 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-400/30 hover:bg-cyan-500/25"
                                >
                                    <FastForward className="w-4 h-4" />
                                    <span className="hidden sm:inline">유형까지</span>
                                    {chainOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                </button>
                                {chainOpen && (
                                    <div
                                        className="absolute right-0 top-full z-20 mt-1 w-56 rounded-xl border border-cyan-400/20 bg-[#140414] shadow-xl p-2"
                                        onMouseLeave={() => setChainOpen(false)}
                                    >
                                        <div className="text-[10px] uppercase tracking-widest text-cyan-300/70 px-2 py-1">
                                            나올 때까지 뽑기
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            {typeList.map(t => {
                                                const label = TYPE_KO_MAP[t] || t;
                                                const cnt = eventDeck.filter(c => splitTypes(c.type).includes(t)).length;
                                                return (
                                                    <button
                                                        key={t}
                                                        onClick={() => { chainDrawUntil(t); setChainOpen(false); }}
                                                        disabled={cnt === 0}
                                                        className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs text-slate-200 hover:bg-white/[0.06] disabled:opacity-40 disabled:cursor-not-allowed"
                                                    >
                                                        <span>{label}</span>
                                                        <span className="text-[10px] text-slate-500 tabular-nums">{cnt}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            onClick={handleUndo}
                            disabled={!current}
                            title="맨 위에 되돌리기 (예지 / Peek)"
                            className="inline-flex items-center justify-center rounded-xl bg-white/[0.04] px-3 py-3 text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08] disabled:opacity-40"
                        >
                            <Undo2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleReshuffle}
                            disabled={!canReshuffle}
                            title="남은 덱 + 버린 더미 섞기 (유지/미사용 유지)"
                            className="inline-flex items-center justify-center rounded-xl bg-white/[0.04] px-3 py-3 text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.08] disabled:opacity-40"
                        >
                            <Shuffle className="w-4 h-4" />
                        </button>
                    </div>

                    {/* 4. 영역 카운트 (충분한 여백) */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex gap-1.5 flex-wrap">
                                <ZoneChip label="덱"     count={remainingInDeck}    tone="slate" />
                                <ZoneChip label="버린"   count={discardPile.length} tone="slate" />
                                <ZoneChip label="유지"   count={activePlay.length}  tone="amber" />
                                <ZoneChip label="미사용" count={unusedPool.length}  tone="fuchsia" />
                            </div>
                            <span className="text-[10px] text-slate-500 ml-auto">
                                목표 {targetDeckSize}장
                                {totalKnown !== targetDeckSize && ` · 실제 ${totalKnown}`}
                            </span>
                        </div>
                    </div>

                    {/* 5. 하단 탭 패널 */}
                    {availableTabs.length > 0 && (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-1">
                            <div className="flex gap-1 p-1 border-b border-white/5 overflow-x-auto">
                                {availableTabs.map(t => {
                                    const Icon = t.icon;
                                    const isActive = t.id === activeTabId;
                                    const palette = TAB_ACCENT[t.color] || TAB_ACCENT.slate;
                                    return (
                                        <button
                                            key={t.id}
                                            onClick={() => setBottomTab(t.id)}
                                            className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                                isActive
                                                    ? `${palette.active} ring-1`
                                                    : "text-slate-400 hover:bg-white/[0.04]"
                                            }`}
                                        >
                                            <Icon className="w-3.5 h-3.5" />
                                            {t.label}
                                            <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full px-1 text-[10px] font-bold ring-1 ${palette.badge}`}>
                                                {t.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="p-3">
                                {activeTabId === "keep" && (
                                    <KeepTab
                                        activePlay={activePlay}
                                        onView={setViewingCard}
                                        onAction={handleActivePlayAction}
                                    />
                                )}
                                {activeTabId === "discard" && (
                                    <DiscardTab
                                        discardPile={discardPile}
                                        onView={setViewingCard}
                                        canRecall={!current}
                                        discardVeteranCount={discardVeteranCount}
                                        discardNonVeteranCount={discardNonVeteranCount}
                                        discardRevenantCount={discardRevenantCount}
                                        onRecall={recallFromDiscard}
                                        onRecallAll={recallAllToDeck}
                                    />
                                )}
                                {activeTabId === "unused" && (
                                    <UnusedTab
                                        unusedPool={unusedPool}
                                        unusedByType={unusedByType}
                                        unusedTypeList={unusedTypeList}
                                        canDraw={!current}
                                        onDraw={drawFromUnused}
                                    />
                                )}
                                {activeTabId === "history" && (
                                    <HistoryTab history={history} />
                                )}
                            </div>
                        </div>
                    )}

                    {/* 6. 접힌 덱 구성 (세션 중 설정 변경 필요시) */}
                    <div className="mt-2">
                        <button
                            onClick={() => setConfigOpen(o => !o)}
                            className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 hover:bg-white/[0.04]"
                        >
                            <span className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                                <Layers className="w-3.5 h-3.5" />
                                덱 구성 변경 ({includedSets.size}세트 · 목표 {targetDeckSize}장)
                            </span>
                            {configOpen
                                ? <ChevronUp className="w-4 h-4 text-slate-400" />
                                : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </button>
                        {configOpen && (
                            <div className="mt-3">
                                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 mb-3">
                                    ⚠ 설정 변경 시 진행 중인 세션이 초기화됩니다.
                                </div>
                                {setConfigPanel}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* 카드 상세 보기 모달 */}
            {viewingCard && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setViewingCard(null)}
                    className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:items-center"
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        className="relative w-full max-w-md"
                    >
                        <button
                            type="button"
                            onClick={() => setViewingCard(null)}
                            aria-label="닫기"
                            className="absolute right-2 top-2 z-10 rounded-full bg-black/60 p-2 text-white backdrop-blur hover:bg-black/80"
                        >
                            <X className="w-4 h-4" />
                        </button>
                        <CardView card={viewingCard} highlightDread={dreadBand} />
                    </div>
                </div>
            )}
        </div>
    );
}

// ---------- 하단 탭 패널 공용 ----------
const ZONE_TONE = {
    slate:   "bg-white/[0.04] text-slate-300 ring-white/10",
    rose:    "bg-rose-500/15 text-rose-200 ring-rose-400/30",
    amber:   "bg-amber-500/15 text-amber-200 ring-amber-400/30",
    fuchsia: "bg-fuchsia-500/15 text-fuchsia-200 ring-fuchsia-400/30",
};

function ZoneChip({ label, count, tone }) {
    const cls = ZONE_TONE[tone] || ZONE_TONE.slate;
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ring-1 ${cls}`}>
            <span className="text-[10px] uppercase tracking-wider opacity-80">{label}</span>
            <span className="font-bold tabular-nums">{count}</span>
        </span>
    );
}

function CardRow({ card, accent, onClick, actions }) {
    return (
        <div
            onClick={onClick}
            className={`flex items-center justify-between gap-2 rounded-lg bg-black/20 px-3 py-2 ring-1 ring-white/5 ${
                onClick ? "cursor-pointer hover:bg-black/30" : ""
            } transition-colors`}
        >
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono tabular-nums ${accent || "text-slate-500"}`}>
                        #{String(card.globalId).padStart(3, "0")}
                    </span>
                    <span className="text-sm font-semibold text-white truncate">{card.card_ko}</span>
                    {onClick && <Eye className="w-3 h-3 text-slate-500 shrink-0" />}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                    {card.type_ko || card.type} · {card.setName_ko}
                </div>
            </div>
            {actions && (
                <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                    {actions}
                </div>
            )}
        </div>
    );
}

function KeepTab({ activePlay, onView, onAction }) {
    return (
        <div className="flex flex-col gap-1.5">
            <div className="mb-1 text-[11px] text-amber-200/60">
                지속 효과 — 조건 해제 시 처리
            </div>
            {activePlay.map((c, i) => (
                <CardRow
                    key={`${c.setId}-${c.globalId}-${i}`}
                    card={c}
                    accent="text-amber-200/60"
                    onClick={() => onView(c)}
                    actions={
                        <>
                            <button
                                onClick={() => onAction(i, "discard")}
                                title="버리기"
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-slate-500/15 text-slate-200 ring-1 ring-slate-400/20 hover:bg-slate-500/30"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => onAction(i, "shuffle")}
                                title="덱에 섞기"
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-indigo-500/15 text-indigo-200 ring-1 ring-indigo-400/20 hover:bg-indigo-500/30"
                            >
                                <Shuffle className="w-3.5 h-3.5" />
                            </button>
                        </>
                    }
                />
            ))}
        </div>
    );
}

function DiscardTab({ discardPile, onView, canRecall, discardVeteranCount, discardNonVeteranCount, discardRevenantCount, onRecall, onRecallAll }) {
    const splitTypesLocal = (t) => String(t || "").split(/[+/,]/).map(s => s.trim()).filter(Boolean);
    return (
        <div className="flex flex-col gap-3">
            {canRecall && (
                <div className="flex flex-wrap gap-1.5">
                    <div className="text-[10px] uppercase tracking-widest text-slate-400 w-full flex items-center gap-1.5 mb-0.5">
                        <RotateCcw className="w-3 h-3" /> 가져오기
                    </div>
                    <button
                        onClick={() => onRecall(c => splitTypesLocal(c.type).includes("Veteran"), "top")}
                        disabled={discardVeteranCount === 0}
                        className="rounded-lg bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.08] disabled:opacity-40"
                    >
                        Top 베테랑 <span className="text-slate-500">({discardVeteranCount})</span>
                    </button>
                    <button
                        onClick={() => onRecall(c => !splitTypesLocal(c.type).includes("Veteran"), "top")}
                        disabled={discardNonVeteranCount === 0}
                        className="rounded-lg bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.08] disabled:opacity-40"
                    >
                        Top 非-베테랑 <span className="text-slate-500">({discardNonVeteranCount})</span>
                    </button>
                    <button
                        onClick={() => onRecall(c => splitTypesLocal(c.type).includes("Revenant"), "random")}
                        disabled={discardRevenantCount === 0}
                        className="rounded-lg bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.08] disabled:opacity-40"
                    >
                        레븐넌트 랜덤 <span className="text-slate-500">({discardRevenantCount})</span>
                    </button>
                    <button
                        onClick={onRecallAll}
                        className="rounded-lg bg-indigo-500/15 px-2.5 py-1 text-[11px] text-indigo-100 ring-1 ring-indigo-400/20 hover:bg-indigo-500/25"
                    >
                        모두 덱으로 섞기
                    </button>
                </div>
            )}
            <div className="flex flex-col gap-1.5 max-h-72 overflow-y-auto">
                {[...discardPile].reverse().map((c, revIdx) => (
                    <CardRow
                        key={`${c.setId}-${c.globalId}-${discardPile.length - 1 - revIdx}`}
                        card={c}
                        onClick={() => onView(c)}
                    />
                ))}
            </div>
        </div>
    );
}

function UnusedTab({ unusedPool, unusedByType, unusedTypeList, canDraw, onDraw }) {
    const TYPE_KO = {
        Environment: "환경", Revenant: "레븐넌트", Dungeon: "던전", Denizen: "주민",
        Novice: "초보", Veteran: "베테랑", Corrupter: "타락자",
        "Wandering Beast": "유랑 야수", Malagaunt: "말라건트",
    };
    return (
        <div className="flex flex-col gap-3">
            {canDraw && (
                <div className="flex flex-wrap gap-1.5">
                    <div className="text-[10px] uppercase tracking-widest text-fuchsia-300/70 w-full flex items-center gap-1.5 mb-0.5">
                        <Sparkles className="w-3 h-3" /> 추첨
                    </div>
                    <button
                        onClick={() => onDraw(null)}
                        className="rounded-lg bg-fuchsia-500/20 px-2.5 py-1 text-[11px] text-fuchsia-100 ring-1 ring-fuchsia-400/30 hover:bg-fuchsia-500/30 font-semibold"
                    >
                        아무 유형 랜덤
                    </button>
                    {unusedTypeList.map(t => {
                        const count = unusedByType[t] || 0;
                        return (
                            <button
                                key={t}
                                onClick={() => onDraw(t)}
                                disabled={count === 0}
                                className="rounded-lg bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.08] disabled:opacity-40"
                                title={t}
                            >
                                {TYPE_KO[t] || t} <span className="text-slate-500">({count})</span>
                            </button>
                        );
                    })}
                </div>
            )}
            <div className="text-[11px] text-slate-500">
                덱 구성 시 선택되지 않은 카드 {unusedPool.length}장. 카드 효과(예: 특수 소환)로 호출.
            </div>
        </div>
    );
}

function HistoryTab({ history }) {
    const recent = history.slice(-20).reverse();
    return (
        <div>
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">
                최근 → 과거 (최대 20개)
            </div>
            <div className="flex flex-col gap-1">
                {recent.map((h, i) => {
                    const c = h.card;
                    const actionLabel = h.action === "discard" ? "버림"
                        : h.action === "shuffle" ? "재셔플"
                        : "유지";
                    const actionColor = h.action === "discard" ? "text-slate-400"
                        : h.action === "shuffle" ? "text-indigo-300"
                        : "text-amber-300";
                    return (
                        <div
                            key={`${c.setId}-${c.globalId}-${history.length - 1 - i}`}
                            className="flex items-center gap-2 rounded-md bg-black/15 px-2.5 py-1.5 ring-1 ring-white/5"
                        >
                            <span className="text-[10px] font-mono text-slate-500 tabular-nums w-10">
                                #{String(c.globalId).padStart(3, "0")}
                            </span>
                            <span className="text-xs text-white truncate flex-1">{c.card_ko}</span>
                            <span className="text-[10px] text-slate-500 truncate hidden sm:inline">{c.setName_ko}</span>
                            <span className={`text-[10px] font-semibold ${actionColor} shrink-0 w-8 text-right`}>
                                {actionLabel}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
