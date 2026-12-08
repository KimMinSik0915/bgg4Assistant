import { Search } from "lucide-react";

export default function LocalSearchBar({ value, onChange, placeholder = "이 섹션 안에서 검색...", resultHint }) {
    return (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                    type="text"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full rounded-lg bg-black/30 pl-10 pr-3 py-1.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 outline-none focus:ring-rose-400/40"
                />
            </div>
            {value && resultHint && (
                <div className="mt-1 px-1 text-[11px] text-slate-500">{resultHint}</div>
            )}
        </div>
    );
}
