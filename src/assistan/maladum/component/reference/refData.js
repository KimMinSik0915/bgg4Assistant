import quickRef from "../../resource/dataSet/quickRef.json";
import rulebook from "../../resource/dataSet/rulebook.json";
import faqData from "../../resource/dataSet/faq.json";
import terrainData from "../../resource/dataSet/terrain.json";
import classBoardsData from "../../resource/dataSet/classBoards.json";

export { quickRef, rulebook, faqData, terrainData, classBoardsData };

// 빠른 참조 섹션 번호 → id 매핑
export function getQuickSection(number) {
    return quickRef.sections.find(s => s.number === String(number));
}

// rulebook 섹션 조회: "1.1" 같은 번호로
export function getRulePart(partNum) {
    return rulebook.parts.find(p => p.number === String(partNum));
}

export function getRuleSection(sectionNumber) {
    for (const p of rulebook.parts) {
        const s = p.sections.find(x => x.number === String(sectionNumber));
        if (s) return s;
    }
    return null;
}

// 통합 검색 소스 — 모든 항목을 flat record로 변환
export function buildSearchIndex() {
    const out = [];

    // 1. quickRef sections (ReferenceManager의 "빠른 참조" 탭에 매핑)
    for (const sec of quickRef.sections) {
        // 메인 섹션 자체
        out.push({
            kind: "quickref-section",
            category: "빠른 참조",
            subcategory: sec.title,
            title: sec.title,
            text: sec.raw,
            hay: sec.searchText.toLowerCase(),
            ref: { quickRefId: sec.id },
        });

        // 세부 데이터: 상태 이상
        if (sec.type === "status_effects") {
            for (const e of sec.effects) {
                out.push({
                    kind: "status",
                    category: "빠른 참조",
                    subcategory: "상태 이상",
                    title: e.ko,
                    en: e.en,
                    text: `${e.effect}  —  해제: ${e.clear}`,
                    hay: `${e.ko} ${e.en} ${e.effect} ${e.clear}`.toLowerCase(),
                    ref: { quickRefId: sec.id, itemKo: e.ko },
                });
            }
        }
        // 세부 데이터: 모험가 행동
        if (sec.type === "actions") {
            for (const a of sec.basic) {
                out.push({
                    kind: "action",
                    category: "빠른 참조",
                    subcategory: "기본 행동",
                    title: a.name_ko,
                    en: a.name_en,
                    text: a.rule,
                    hay: `${a.name_ko} ${a.name_en} ${a.rule}`.toLowerCase(),
                    ref: { quickRefId: sec.id, itemKo: a.name_ko },
                });
            }
            for (const a of sec.effortless) {
                out.push({
                    kind: "action",
                    category: "빠른 참조",
                    subcategory: "수월한 행동",
                    title: a.name_ko,
                    en: a.name_en,
                    text: a.rule,
                    hay: `${a.name_ko} ${a.name_en} ${a.rule}`.toLowerCase(),
                    ref: { quickRefId: sec.id, itemKo: a.name_ko },
                });
            }
        }
        // 세부 데이터: 무기 아이콘 (빠른 참조 요약판)
        if (sec.type === "combat_magic") {
            for (const w of (sec.weapon_icons || [])) {
                out.push({
                    kind: "weapon-icon",
                    category: "빠른 참조",
                    subcategory: "무기·장비 특성",
                    title: w.name_ko,
                    en: w.name_en,
                    text: w.effect,
                    hay: `${w.name_ko} ${w.name_en} ${w.effect}`.toLowerCase(),
                    ref: { quickRefId: sec.id, itemKo: w.name_ko },
                });
            }
        }
        // 세부 데이터: NPC AI 우선순위 + 사후 정산
        if (sec.type === "npc_postgame") {
            for (const x of (sec.npc_ai || [])) {
                out.push({
                    kind: "npc-ai",
                    category: "빠른 참조",
                    subcategory: "NPC AI",
                    title: x.priority,
                    text: x.desc,
                    hay: `${x.priority} ${x.desc}`.toLowerCase(),
                    ref: { quickRefId: sec.id, itemKo: x.priority },
                });
            }
            for (const x of (sec.postgame || [])) {
                out.push({
                    kind: "postgame",
                    category: "빠른 참조",
                    subcategory: "사후 정산",
                    title: x.phase_ko,
                    en: x.phase_en,
                    text: x.desc,
                    hay: `${x.phase_ko} ${x.phase_en} ${x.desc}`.toLowerCase(),
                    ref: { quickRefId: sec.id, itemKo: x.phase_ko },
                });
            }
        }
        // 세부 데이터: 라운드 단계
        if (sec.type === "round_order") {
            for (const p of (sec.phases || [])) {
                out.push({
                    kind: "round-phase",
                    category: "빠른 참조",
                    subcategory: "라운드 단계",
                    title: p.phase_ko,
                    en: p.phase_en,
                    text: (p.bullets || []).join(" · "),
                    hay: `${p.phase_ko} ${p.phase_en} ${(p.bullets || []).join(" ")}`.toLowerCase(),
                    ref: { quickRefId: sec.id, itemKo: p.phase_ko },
                });
            }
        }
    }

    // 2. rulebook parts.sections (상세 규칙)
    for (const p of rulebook.parts) {
        for (const s of p.sections) {
            out.push({
                kind: "rule-section",
                category: "상세 규칙",
                subcategory: p.title,
                title: `${s.number} ${s.title}`,
                text: s.content,
                hay: s.searchText.toLowerCase(),
                ref: { partId: p.id, sectionId: s.id },
            });
        }
    }

    // 3. 주문
    for (const sp of rulebook.spells) {
        out.push({
            kind: "spell",
            category: "주문·기술 사전",
            subcategory: `${sp.school_ko} · ${sp.level}레벨`,
            title: sp.ko,
            en: sp.en,
            level: sp.level,
            tags: sp.tags,
            text: sp.text,
            hay: sp.searchText.toLowerCase(),
            ref: { spellId: sp.id },
        });
    }

    // 4. 기술 (track-level 묶음 생성)
    for (const sk of rulebook.skills) {
        out.push({
            kind: "skill",
            category: "주문·기술 사전",
            subcategory: `${sk.category_ko} · ${sk.track_ko} ${sk.level}레벨`,
            title: `${sk.track_ko} ${sk.level}레벨`,
            en: `${sk.track_en} L${sk.level}`,
            level: sk.level,
            tags: sk.tags,
            text: sk.text,
            hay: sk.searchText.toLowerCase(),
            ref: { skillId: sk.id },
        });
    }

    // 5. 아이콘
    for (const ic of rulebook.icons) {
        out.push({
            kind: "icon",
            category: "아이콘·아이템",
            subcategory: "아이콘",
            title: ic.ko,
            en: ic.en,
            text: ic.text,
            hay: ic.searchText.toLowerCase(),
            ref: { iconId: ic.id },
        });
    }

    // 6. 아이템
    for (const it of rulebook.items) {
        out.push({
            kind: "item",
            category: "아이콘·아이템",
            subcategory: it.subsection || "특수 아이템",
            title: it.ko,
            en: it.en,
            text: it.text,
            hay: it.searchText.toLowerCase(),
            ref: { itemId: it.id },
        });
    }

    // 7. 자원·소모품
    for (const r of rulebook.resources) {
        out.push({
            kind: "resource",
            category: "아이콘·아이템",
            subcategory: r.subsection || "자원·소모품",
            title: r.ko,
            en: r.en,
            text: r.text,
            hay: r.searchText.toLowerCase(),
            ref: { resourceId: r.id },
        });
    }

    // 8.5. 지형 상세 (terrain.json) — 섹션 단위 record
    for (const sec of (terrainData.sections || [])) {
        // 각 섹션 본문을 markdown에서 추출: "## N. title" 부터 다음 "## " 전까지
        const re = new RegExp(`^## ${sec.number}\\.?\\s+[^\\n]+\\n([\\s\\S]*?)(?=^##\\s|\\Z)`, "m");
        const m = terrainData.markdown.match(re);
        const body = m ? m[1].trim() : "";
        out.push({
            kind: "terrain-detail",
            category: "상세 규칙",
            subcategory: "지형 상세",
            title: `${sec.number}. ${sec.title}`,
            text: body,
            hay: `${sec.title} ${body}`.toLowerCase(),
            ref: { terrainSection: sec.number },
        });
    }

    // 8.7. 클래스 — classBoards.json: 각 직업의 각 스킬 + 각 주문을 레코드 하나로
    for (const cls of (classBoardsData.classes || [])) {
        for (const sk of (cls.skills || [])) {
            const text = Object.entries(sk.levels || {})
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([lv, body]) => `Lv${lv}: ${body}`)
                .join("  ");
            out.push({
                kind: "class-board",
                category: "클래스",
                subcategory: cls.name,
                title: sk.name,
                text,
                hay: `${cls.name} ${sk.name} ${text}`.toLowerCase(),
                ref: { classNum: cls.num, skillName: sk.name },
            });
        }
        for (const sp of (cls.spells || [])) {
            out.push({
                kind: "class-spell",
                category: "클래스",
                subcategory: `${cls.name} · 주문`,
                title: sp.name,
                text: sp.body,
                hay: `${cls.name} ${sp.name} ${sp.body}`.toLowerCase(),
                ref: { classNum: cls.num, spellName: sp.name },
            });
        }
    }

    // 9. FAQ — faq.json의 섹션별 Q/A
    for (const sec of faqData.sections) {
        for (const e of sec.entries) {
            out.push({
                kind: "faq",
                category: "FAQ·정오표",
                subcategory: sec.title,
                title: e.question,
                text: e.answer,
                hay: `${e.question} ${e.answer}`.toLowerCase(),
                ref: { faqSectionId: sec.id, faqEntryId: e.id },
            });
        }
    }

    return out;
}
