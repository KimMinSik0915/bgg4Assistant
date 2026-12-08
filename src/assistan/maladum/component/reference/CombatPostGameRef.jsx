import MarkdownRef from "./MarkdownRef";
import { getRuleSection } from "./refData";

export default function CombatPostGameRef() {
    const md = ["2.3", "2.4", "2.5"]
        .map(n => getRuleSection(n))
        .filter(Boolean)
        .map(s => `## ${s.number} ${s.title}\n\n${s.content}`)
        .join("\n\n");
    return <MarkdownRef markdown={md} withSearch />;
}
