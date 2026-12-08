// 현재 지원하는 세트 메타 (사용자가 가지고 있는 확장 3개)
// 신규 세트 추가 시 이 파일에 한 줄 추가하고 resource/ko/에 JSON 복사하면 됨.
import baseGame from "../ko/base-game.json";
import ofAleAndAdventure from "../ko/of-ale-and-adventure.json";
import oblivionsMaw from "../ko/oblivions-maw.json";
import baseGameEn from "../en/base-game.json";
import ofAleAndAdventureEn from "../en/of-ale-and-adventure.json";
import oblivionsMawEn from "../en/oblivions-maw.json";

export const maladumSets = [
    {
        id: "base-game",
        name: "Base Game",
        name_ko: "기본판",
        name_ko_full: "엔베론의 던전 (Dungeons of Enveron)",
        data: baseGame,
        dataEn: baseGameEn,
        accent: "from-rose-500 to-amber-500",
        dot: "bg-rose-400",
    },
    {
        id: "of-ale-and-adventure",
        name: "Of Ale And Adventure",
        name_ko: "에일과 모험",
        name_ko_full: "에일과 모험 (Of Ale And Adventure)",
        data: ofAleAndAdventure,
        dataEn: ofAleAndAdventureEn,
        accent: "from-amber-500 to-orange-500",
        dot: "bg-amber-400",
    },
    {
        id: "oblivions-maw",
        name: "Oblivion's Maw",
        name_ko: "망각의 아귀",
        name_ko_full: "망각의 아귀 (Oblivion's Maw)",
        data: oblivionsMaw,
        dataEn: oblivionsMawEn,
        accent: "from-fuchsia-500 to-purple-500",
        dot: "bg-fuchsia-400",
    },
];
