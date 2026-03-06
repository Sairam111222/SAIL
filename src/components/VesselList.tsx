import { useState } from "react";
import { Search, Ship } from "lucide-react";
import { GlassCard } from "./GlassCard";

interface Vessel {
    id: string;
    name: string;
    type: string;
    status: "In Transit" | "Anchored" | "Docked" | "Delayed";
    progress: number;
}

interface VesselListProps {
    vessels: Vessel[];
    selectedId: string | null;
    onSelect: (id: string) => void;
}

export function VesselList({ vessels, selectedId, onSelect }: VesselListProps) {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"All" | "In Transit" | "Delayed">("All");

    const filteredVessels = vessels.filter(v =>
        (filter === "All" || v.status === filter) &&
        (v.name.toLowerCase().includes(search.toLowerCase()) || v.id.toLowerCase().includes(search.toLowerCase()))
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case "In Transit": return "text-blue-400 bg-blue-400/10";
            case "Anchored": return "text-amber-400 bg-amber-400/10";
            case "Docked": return "text-green-400 bg-green-400/10";
            case "Delayed": return "text-red-400 bg-red-400/10";
            default: return "text-slate-400 bg-slate-400/10";
        }
    };

    return (
        <GlassCard className="h-full flex flex-col p-4 border-r border-white/10 rounded-none backdrop-blur-xl bg-[#0A0F1F]/90">
            {/* Header */}
            <div className="mb-4 space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white tracking-wide">Fleet Monitor</h2>
                    <span className="text-xs font-mono text-cyan-400 bg-cyan-400/10 px-2 py-1 rounded">{vessels.length} ACTIVE</span>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input
                        type="text"
                        placeholder="Search vessel or IMO..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-slate-900/50 border border-white/10 rounded-lg py-2 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors placeholder:text-slate-600"
                    />
                </div>

                {/* Filters */}
                <div className="flex gap-2 text-xs overflow-x-auto pb-1 no-scrollbar">
                    {["All", "In Transit", "Delayed"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f as any)}
                            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors ${filter === f ? 'bg-blue-600 text-white' : 'bg-slate-800/50 text-slate-400 hover:text-white'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {filteredVessels.map((v) => (
                    <div
                        key={v.id}
                        onClick={() => onSelect(v.id)}
                        className={`p-3 rounded-xl cursor-pointer border transition-all duration-200 group
                            ${selectedId === v.id
                                ? 'bg-blue-600/20 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                                : 'bg-slate-900/30 border-white/5 hover:bg-slate-800/50 hover:border-white/10'
                            }
                        `}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${selectedId === v.id ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-white'}`}>
                                    <Ship size={16} />
                                </div>
                                <div>
                                    <h3 className={`font-bold text-sm ${selectedId === v.id ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>{v.name}</h3>
                                    <p className="text-[10px] font-mono text-slate-500">{v.id}</p>
                                </div>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getStatusColor(v.status)}`}>
                                {v.status.toUpperCase()}
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-2">
                            <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                                <span>Progress</span>
                                <span>{v.progress}%</span>
                            </div>
                            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${v.status === 'Delayed' ? 'bg-red-500' : 'bg-blue-500'}`}
                                    style={{ width: `${v.progress}%` }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </GlassCard>
    );
}
