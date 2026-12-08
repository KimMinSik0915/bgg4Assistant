import MarkdownRef from "./MarkdownRef";
import { getRuleSection } from "./refData";

export default function TerrainPartyRef() {
    const md = ["3.1", "3.2"]
        .map(n => getRuleSection(n))
        .filter(Boolean)
        .map(s => `## ${s.number} ${s.title}\n\n${s.content}`)
        .join("\n\n");
    return <MarkdownRef markdown={md} withSearch />;
}
