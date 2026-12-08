// 엔베론의 던전 캠페인 — 각 시나리오 상세 데이터
// 소스: 룰북 doc/rulebook/10. 엔베론의 던전 캠페인 1부.md + PDF 이미지

export const SCENARIO_DETAILS = {
    "of-coin-glory": {
        code: "입문", ko: "영광과 동전을 위하여", en: "Of Coin and Glory",
        campaign: "base",
        mapImage: "/maladum/scenarios/of-coin-glory.jpg",
        intro: "고대 던전의 불길한 입구 앞에 서자, 기대감이 혈관을 타고 거세게 솟구칩니다. 축축한 흙내음이 공기 중의 모험의 향기와 뒤섞입니다. 손에 검을 쥐고 주문을 준비한 채 여러분은 사악한 괴물들을 무찌르고 교활한 함정을 돌파하기 위해 어둠 속으로 발을 내딛습니다.",
        meta: "반복 플레이 가능한 단독 시나리오. 메인 캠페인 시작 전 연습용 또는 자원 부족 시 끼워 플레이. 캠페인 중 플레이 시 지연 +1",
        primary: "엔베론의 이 지역은 자원이 풍부합니다. 버려진 무기와 방어구, 전리품을 사냥해 파티에 실전 경험과 금화를 쌓으세요. 상황이 너무 위험해지기 전에 무사히 밖으로 나오기만 하면 됩니다.",
        secondary: "마을 주민들로부터 지하 묘지에 분실된 귀중품 회수 의뢰. 게임 준비 5단계에서 목표 토큰 7·8을 토큰 주머니에 추가. 회수 토큰 1개당 명성 +1 (파손 토큰은 가치 없음).",
        specialRules: "고대 기계 장치 (Ancient Mechanisms) — 레버 4개에 목표 토큰 1~6 중 4개를 무작위 배치. 모험가가 레버와 상호작용 시 토큰 공개 + 효과 해결:\n 1. 고장 (효과 없음)\n 2. 천창 열림 — 가장 가까운 어둠 카운터 제거\n 3. 천창 닫힘 — 가장 가까운 방에 어둠 카운터 추가\n 4. 무작위 문 1개 잠금\n 5. 무작위 문 1개 잠금해제\n 6. 노란 벽 제거 (비전술사의 방 접근)",
        setup: "핵심 아이템: 목표 1~6(레버 배치), 7~8(주머니 투입) · Dread Side A, 0 페그 · 주머니 추가: 고급 x6, 희귀 x1 · 따로 치워두기: 대형 고급 x2, 대형 희귀 x1",
        outcomes: {
            success: {
                label: "목표 달성 — 전리품 회수 + 명성 획득. 캠페인 중이었다면 지연 +1 반영 후 이전 진행 복귀.",
                nextOptions: [
                    { id: "quest-a", label: "퀘스트 A: 어둠 속의 비밀로 (메인 캠페인 시작)" },
                ],
            },
            failure: {
                label: "목표 실패 — 회수한 토큰만 명성 획득. 반복 플레이 가능.",
                nextOptions: [
                    { id: "of-coin-glory", label: "다시 도전 (영광과 동전)" },
                    { id: "quest-a", label: "퀘스트 A로 진행" },
                ],
            },
        },
    },

    "quest-a": {
        code: "A", ko: "어둠 속의 비밀", en: "Secrets in the Dark",
        campaign: "base",
        mapImage: "/maladum/scenarios/quest-a.jpg",
        intro: "유물 길드(Antiquities Guild)가 숨겨진 보물이 잠들어 있다는 인근 동굴에 주목했습니다. 길드 수장이 여러분에게 귀중한 고대 유물 회수를 의뢰하며 두둑한 보상을 약속합니다. 일확천금을 꿈꾸며 파티는 어두운 미지의 공간에 도사린 위험에 맞설 채비를 갖춥니다.",
        primary: "인근 동굴망에서 다수의 유물(목표 토큰 1~8)을 회수. 게임 준비 6단계에서 지도상의 모든 상자·보물 상자·석관에 유물 1개씩 배치. 시장 단계에서 각 유물은 반드시 6 길더에 판매 (파손은 반값 3길더). 유물은 개인 소장 불가. '회수한 유물 수' 기록.",
        secondary: "비전술사의 책상에 목표 토큰 9 배치. 회수 시 '비전 물품(Occult Paraphernalia)' 업적 표시 — 이후 퀘스트에서 유용.",
        specialRules: "별도 특수 규칙 없음.",
        setup: "핵심 아이템: 목표 1~8(용기 배치), 9(비전술사의 책상) · Dread Side A, 0 페그 · 주머니 추가: 고급 x6, 희귀 x1 · 따로 치워두기: 대형 고급 x2",
        outcomes: {
            success: {
                label: "유물 회수. 목표 토큰 1을 회수했다면 퀘스트 B(가보)를 먼저 플레이할지 선택. 그 외엔 유물 수에 따라 C 또는 D로.",
                nextOptions: [
                    { id: "quest-b", label: "퀘스트 B: 가보 (목표 토큰 1 회수 시만 선택 가능)" },
                    { id: "quest-c", label: "퀘스트 C: 새로운 힘의 부상 (유물 5개 이상)" },
                    { id: "quest-d", label: "퀘스트 D: 도굴꾼들 (유물 4개 이하)" },
                ],
            },
            failure: {
                label: "회수 유물이 적더라도 캠페인은 계속 진행. 다음은 회수한 유물 수에 따라.",
                nextOptions: [
                    { id: "quest-c", label: "퀘스트 C (유물 5개 이상)" },
                    { id: "quest-d", label: "퀘스트 D (유물 4개 이하)" },
                ],
            },
        },
    },

    "quest-b": {
        code: "B", ko: "가보", en: "The Heirloom",
        campaign: "base",
        mapImage: "/maladum/scenarios/quest-b.jpg",
        meta: "선택 퀘스트 — 퀘스트 A에서 목표 토큰 1을 회수한 경우에만 플레이 가능.",
        intro: "마을 주민이 여러분이 지닌 실종 친척의 장신구를 알아봅니다. 사랑하는 가족을 구해 달라는 애원에 양심이 흔들린 파티는 다시 햇빛이 닿지 않는 동굴 깊은 곳으로 향합니다.",
        primary: "주민의 친척(주민 캐릭터)을 발견 — 바리케이드 안에 숨어있으며 추가 체력 페그 + 무작위 아이템 2개를 지님. 모험가 접촉/피격 즉시 주민의 비명으로 공포 트래커 +3. AI: 빛 구역의 가장 가까운 수색 지형으로 이동 수색, 교전 회피. 설득 → 진입 거점으로 탈출시키면 10 길더 + 명성 +2 + '은혜를 입음(Favour Owed)' 업적.",
        secondary: "주민의 친척이 하던 일을 이어받아 값진 물건을 모조리 챙기세요!",
        specialRules: "어둠(Darkness) — 게임 구역 전체에 어둠 규칙 적용.",
        setup: "Dread Side A, 2 페그 · 주머니 추가: 고급 x4, 희귀 x1 · 따로 치워두기: 대형 고급 x3",
        outcomes: {
            success: {
                label: "주민 구조 성공 — 10길더 + 명성 +2 + '은혜를 입음' 업적. 지연 +1.",
                nextOptions: [
                    { id: "quest-c", label: "퀘스트 C (유물 5개 이상)" },
                    { id: "quest-d", label: "퀘스트 D (유물 4개 이하)" },
                ],
            },
            failure: {
                label: "주민 구조 실패. 지연 +1만 적용, 다음 퀘스트로.",
                nextOptions: [
                    { id: "quest-c", label: "퀘스트 C (유물 5개 이상)" },
                    { id: "quest-d", label: "퀘스트 D (유물 4개 이하)" },
                ],
            },
        },
    },

    "quest-c": {
        code: "C", ko: "새로운 힘의 부상", en: "A New Power Rising",
        campaign: "base",
        mapImage: "/maladum/scenarios/quest-c.jpg",
        meta: "퀘스트 A에서 유물 5개 이상 회수 시 플레이.",
        intro: "지하에서 마주한 공포가 양심을 짓누릅니다. 켈시온(Kelthion)의 학자들에게 지혜를 구해보라는 권고를 받은 여러분은, 이 새로운 위협을 입증할 확실한 물증을 찾기 위해 다시 동굴 속으로 발을 들입니다.",
        primary: "레버넌트들의 신체 표본 회수. 공포 단계별로 쓰러뜨린 적에게서 토큰 획득:\n · 라멘터(Lamentor): 동요 이후 각 단계 첫 처치 시 목표 1~3 드롭\n · 미리아(Myria): 각 단계 첫 처치 시 목표 4~5\n · 헬폰트(Hellfont): 첫 처치 시 목표 6\n · 부패 트롤(Rot Troll): 처치 시 목표 9\n수집 토큰은 판매 불가, 켈시온까지 운반해야 함.",
        secondary: "비밀 통로 조사 — 목표 토큰 7(주머니 투입) 또는 8(무작위 석관). 1개 발견 → 퀘스트 F 선택 가능. 2개 모두 → '해골의 흔적(Skeletal Trails)' 업적.",
        specialRules: "일렁이는 그림자 (Shifting Shadows) — 어둠 규칙 적용. 마법 주사위 3회 굴림으로 빛 카운터 배치. 동요 이후 새 단계마다 빛 1개가 다음 번호 방으로 이동. 레버와 상호작용으로도 빛 이동 가능.",
        setup: "핵심 아이템: 목표 1~6, 9(드롭용), 7(주머니), 8(무작위 석관) · Dread Side A, 2 페그 · 주머니 추가: 고급 x4, 희귀 x1 · 따로 치워두기: 대형 고급 x2",
        outcomes: {
            success: {
                label: "표본 회수 성공. 목표 7/8 회수 시 다음 퀘스트 선택 가능 — 도로(E) 또는 비밀 통로(F).",
                nextOptions: [
                    { id: "quest-e", label: "퀘스트 E: 학자들의 일식 (도로 경로)" },
                    { id: "quest-f", label: "퀘스트 F (비밀 통로 — 목표 7 또는 8 회수 시만)" },
                ],
            },
            failure: {
                label: "7·8 미발견 시 자동으로 퀘스트 E.",
                nextOptions: [
                    { id: "quest-e", label: "퀘스트 E: 학자들의 일식" },
                ],
            },
        },
    },

    "quest-d": {
        code: "D", ko: "도굴꾼들", en: "Resurrectionists",
        campaign: "base",
        mapImage: "/maladum/scenarios/quest-d.jpg",
        meta: "퀘스트 A에서 유물 4개 이하 회수 시 플레이.",
        intro: "길드에서 보잘것없는 수확을 비웃자 파티는 명성 회복을 위해 매장지의 보물을 노립니다. 켈시온으로 이어지는 지하 터널망도 발견. 잠재적 부와 언데드의 비밀을 함께 추적합니다.",
        primary: "거친 모험의 전리품을 모아 이름을 떨치기. 게임 시작 시 파티 장비·금고 길더 총액 기록. 게임 종료 시 순수 획득액 계산. 시장 단계에서 자산 20길더 증가당 명성 +1.",
        secondary: "1. 터널 지도 제작 — 등장 지점 6개 각각과 상호작용 시 '지도 등장 지점' 표시.\n2. 도굴 — 모든 무덤 지점 비활성 상태로 시작. 일반 수색은 방 전체가 아닌 무덤 지점에 적용. 수색 완료 시 그 즉시 활성화. '수색한 무덤 지점 수' 기록.",
        specialRules: "별도 특수 규칙 없음 (보조 목표 규칙 참조).",
        setup: "Dread Side A, 1 페그 · 주머니 추가: 고급 x5, 희귀 x1 · 따로 치워두기: 대형 고급 x1, 대형 희귀 x1",
        outcomes: {
            success: {
                label: "다음 시나리오: 퀘스트 F.",
                nextOptions: [
                    { id: "quest-f", label: "퀘스트 F" },
                ],
            },
            failure: {
                label: "실패여도 다음 시나리오로 진행: 퀘스트 F.",
                nextOptions: [
                    { id: "quest-f", label: "퀘스트 F" },
                ],
            },
        },
    },

    "quest-e": {
        code: "E", ko: "학자들의 일식", en: "Eclipse of the Scholars",
        campaign: "base",
        mapImage: "/maladum/scenarios/quest-e.jpg",
        meta: "퀘스트 C에서 도로로 이동 선택 또는 비밀 통로를 못 찾은 경우 플레이.",
        intro: "켈시온에 도착하자 혼돈뿐입니다. 공포에 질린 시민은 하수도 격자를 가리키며 사라집니다. 지하 배수로를 가로지르는 것 외 선택지가 없습니다.",
        primary: "수문(등장 지점 3~6) 봉쇄 — 각 수문 근처 레버와 상호작용으로 닫음. 수문 닫히면 해당 등장 지점 비활성. 4개 모두 닫고 탈출 시 명성 +4.",
        secondary: "'길 잃은 여행자(Lost Traveller)' 주민 카드 적용. 보드 배치된 3명 + 추가 등장 주민이 모두 이 카드 규칙 따름. 설득해 진입 거점으로 탈출시킨 주민 1명당 명성 +1.",
        specialRules: "유일한 탈출구는 위쪽뿐 — 진입 거점 무작위 교체 시 등장 지점 1·2만 대상.\n침수 구역 — 모든 칸이 수원(Source of Water). 어디서든 상호작용 1회로 화상 카운터 제거.",
        setup: "핵심 아이템: 길 잃은 여행자 카드, 수문 레버 4개 · Dread Side B, 0 페그 · 주머니 추가: 고급 x2 · 따로 치워두기: 대형 고급 x3, 대형 희귀 x2",
        outcomes: {
            success: {
                label: "4개 수문 모두 봉쇄 성공 — 명성 +4. 다음 시나리오: 퀘스트 G (먼저 막간(Interlude) 읽기).",
                nextOptions: [
                    { id: "quest-g", label: "퀘스트 G (막간 선행)" },
                ],
            },
            failure: {
                label: "일부 수문 미봉쇄. 열린 수문 1개당 지연 +2. 다음 시나리오: 퀘스트 H.",
                nextOptions: [
                    { id: "quest-h", label: "퀘스트 H" },
                ],
            },
        },
    },
};
