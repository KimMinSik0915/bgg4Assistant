import MarkdownRef from "./MarkdownRef";
import { getRuleSection } from "./refData";

export default function OverviewRef() {
    const s = getRuleSection("1.1");
    if (!s) return null;
    const md = `## ${s.number} ${s.title}\n\n${s.content}`;
    return <MarkdownRef markdown={md} withSearch />;
}
