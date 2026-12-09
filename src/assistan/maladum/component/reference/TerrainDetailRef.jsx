import MarkdownRef from "./MarkdownRef";
import terrainData from "../../resource/dataSet/terrain.json";

// 지형(Terrain) 상세 규칙 — 코어 룰북 p.46~75 통합 레퍼런스
// 소스: doc/rulebook/maladum_terrain_v1.md
export default function TerrainDetailRef() {
    return <MarkdownRef markdown={terrainData.markdown} withSearch />;
}
