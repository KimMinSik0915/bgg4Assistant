import MarkdownRef from "./MarkdownRef";
import classBoardsData from "../../resource/dataSet/classBoards.json";

// 직업 보드(Class Boards) — 25개 직업의 앞·뒷면 기술 전체 일람
export default function ClassBoardsRef() {
    return <MarkdownRef markdown={classBoardsData.markdown} withSearch />;
}
