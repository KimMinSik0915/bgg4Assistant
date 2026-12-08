import MarkdownRef from "./MarkdownRef";
import { getRuleSection } from "./refData";

export default function AdventurerActionsRef() {
    const s = getRuleSection("2.2");
    if (!s) return null;
    return <MarkdownRef markdown={`## ${s.number} ${s.title}\n\n${s.content}`} withSearch />;
}
