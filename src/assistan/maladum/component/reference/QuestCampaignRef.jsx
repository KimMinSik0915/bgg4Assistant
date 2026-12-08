import MarkdownRef from "./MarkdownRef";
import { getRuleSection } from "./refData";

export default function QuestCampaignRef() {
    const md = ["2.1", "3.3"]
        .map(n => getRuleSection(n))
        .filter(Boolean)
        .map(s => `## ${s.number} ${s.title}\n\n${s.content}`)
        .join("\n\n");
    return <MarkdownRef markdown={md} withSearch />;
}
