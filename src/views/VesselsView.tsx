import { GlassCard } from "../components/GlassCard";
import { Search, Ship, Anchor, Battery, Signal, MoreVertical, Calendar, ArrowLeft, Clock, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";
import { useState } from "react";

const FLEET = [
    { id: "V-101", name: "Neo-Vessel 1", type: "Container", status: "In Transit", health: 98, battery: 85, signal: "Strong" },
    { id: "V-102", name: "Ocean Giant 04", type: "Bulk Carrier", status: "Docked", health: 100, battery: 100, signal: "Strong" },
    { id: "V-103", name: "Pacific Voyager", type: "LNG Tanker", status: "Anchored", health: 92, battery: 60, signal: "Weak" },
    { id: "V-104", name: "Arctic Runner", type: "Supply", status: "Maintenance", health: 75, battery: 0, signal: "Offline" },
    { id: "V-105", name: "Star Lifter", type: "Heavy Lift", status: "In Transit", health: 99, battery: 92, signal: "Strong" },
    { id: "V-106", name: "Coastal Spirit", type: "Ferry", status: "In Transit", health: 88, battery: 45, signal: "Medium" },
];

const VESSEL_LOGS = [
    { id: 1, date: "2023-10-25 14:30", type: "status", message: "Docking procedure initiated at Terminal A." },
    { id: 2, date: "2023-10-25 09:15", type: "alert", message: "Minor engine vibration warning cleared." },
    { id: 3, date: "2023-10-24 22:00", type: "maintenance", message: "Scheduled hull inspection completed. Score: 98%." },
    { id: 4, date: "2023-10-24 18:45", type: "system", message: "Firmware update v2.4.1 applied successfully." },
];

export function VesselsView() {
    const [viewMode, setViewMode] = useState<"list" | "details" | "logs">("list");
    const [selectedVesselId, setSelectedVesselId] = useState<string | null>(null);

    const selectedVessel = FLEET.find(v => v.id === selectedVesselId);

    const handleSelectVessel = (id: string, mode: "details" | "logs") => {
        setSelectedVesselId(id);
        setViewMode(mode);
    };

    const goBack = () => {
        setViewMode("list");
        setSelectedVesselId(null);
    };

    if (viewMode === "list" || !selectedVessel) {
        return (
            <div className="flex flex-col gap-6 animate-in fade-in duration-300">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Fleet Management</h2>
                        <p className="text-slate-500 dark:text-white/40 text-sm">Real-time telemetry and schedule management</p>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 dark:bg-neon-blue text-white dark:text-black font-bold rounded-lg text-sm hover:opacity-90 transition-opacity">
                        <Ship size={16} /> Register Vehicle
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Stats Row */}
                    <GlassCard className="p-4 flex items-center gap-4 border-slate-200 dark:border-white/10">
                        <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
                            <Ship size={24} />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-slate-800 dark:text-white">24</div>
                            <div className="text-xs text-slate-500 dark:text-white/50">Active Vessels</div>
                        </div>
                    </GlassCard>
                    <GlassCard className="p-4 flex items-center gap-4 border-slate-200 dark:border-white/10">
                        <div className="p-3 rounded-full bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400">
                            <Anchor size={24} />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-slate-800 dark:text-white">8</div>
                            <div className="text-xs text-slate-500 dark:text-white/50">Currently Docked</div>
                        </div>
                    </GlassCard>
                    <GlassCard className="p-4 flex items-center gap-4 border-slate-200 dark:border-white/10">
                        <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <Calendar size={24} />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-slate-800 dark:text-white">3</div>
                            <div className="text-xs text-slate-500 dark:text-white/50">Scheduled Maintenance</div>
                        </div>
                    </GlassCard>
                </div>

                {/* Filter Bar */}
                <GlassCard className="p-2 flex items-center border-slate-200 dark:border-white/10">
                    <Search className="ml-3 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search fleet by name, ID or type..."
                        className="bg-transparent border-none focus:ring-0 text-slate-800 dark:text-white placeholder-slate-400 w-full ml-2 text-sm"
                    />
                </GlassCard>

                {/* Fleet Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {FLEET.map(v => (
                        <GlassCard key={v.id} className="p-0 overflow-hidden group border-slate-200 dark:border-white/10">
                            <div className="p-6 border-b border-slate-200 dark:border-white/5 flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-white">
                                        <Ship size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-neon-blue transition-colors">{v.name}</h3>
                                        <p className="text-xs font-mono text-slate-500 dark:text-white/40">{v.id}</p>
                                    </div>
                                </div>
                                <button className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                                    <MoreVertical size={16} />
                                </button>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500 dark:text-white/50">Status</span>
                                    <span className={clsx("px-2 py-0.5 rounded-full text-xs font-bold",
                                        v.status === "In Transit" ? "bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                                            v.status === "Maintenance" ? "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400" :
                                                "bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400"
                                    )}>{v.status}</span>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs text-slate-500 dark:text-white/50">
                                        <span>System Health</span>
                                        <span className="text-slate-800 dark:text-white">{v.health}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-green-500 rounded-full" style={{ width: `${v.health}%` }} />
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-2">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-white/70">
                                        <Battery size={14} className={v.battery < 20 ? "text-red-500" : "text-slate-400"} />
                                        {v.battery}%
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-white/70">
                                        <Signal size={14} className={v.signal === "Offline" ? "text-red-500" : "text-green-500"} />
                                        {v.signal}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-white/5 p-3 flex gap-2">
                                <button
                                    onClick={() => handleSelectVessel(v.id, "details")}
                                    className="flex-1 py-1.5 text-xs font-semibold rounded hover:bg-white dark:hover:bg-white/10 text-slate-600 dark:text-white border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-all"
                                >
                                    Details
                                </button>
                                <button
                                    onClick={() => handleSelectVessel(v.id, "logs")}
                                    className="flex-1 py-1.5 text-xs font-semibold rounded hover:bg-white dark:hover:bg-white/10 text-slate-600 dark:text-white border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-all"
                                >
                                    Logs
                                </button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        );
    }

    // --- DETAIL & LOGS VIEWS ---

    return (
        <div className="flex flex-col gap-6 animate-in slide-in-from-right-8 duration-300">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button onClick={goBack} className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 transition-colors">
                        <ArrowLeft size={20} className="text-slate-700 dark:text-white" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{selectedVessel.name}</h2>
                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-white/40 font-mono">
                            <span>{selectedVessel.id}</span>
                            <span>•</span>
                            <span>{selectedVessel.type}</span>
                        </div>
                    </div>
                </div>

                <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-lg">
                    <button
                        onClick={() => setViewMode("details")}
                        className={clsx("px-4 py-1.5 rounded-md text-sm font-medium transition-all", viewMode === 'details' ? "bg-white dark:bg-white/10 text-slate-800 dark:text-white shadow-sm" : "text-slate-500 dark:text-white/50 hover:text-slate-700 dark:hover:text-white")}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setViewMode("logs")}
                        className={clsx("px-4 py-1.5 rounded-md text-sm font-medium transition-all", viewMode === 'logs' ? "bg-white dark:bg-white/10 text-slate-800 dark:text-white shadow-sm" : "text-slate-500 dark:text-white/50 hover:text-slate-700 dark:hover:text-white")}
                    >
                        System Logs
                    </button>
                </div>
            </div>

            {viewMode === "details" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <GlassCard className="p-6 border-slate-200 dark:border-white/10">
                        <h3 className="font-semibold text-slate-700 dark:text-white mb-4 flex items-center gap-2">
                            <Ship size={18} className="text-blue-500" /> Vessel Status
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-white/5">
                                <span className="text-slate-500 dark:text-white/50 text-sm">Operation Mode</span>
                                <span className="text-slate-800 dark:text-white font-medium text-sm">Autonomous Navigation</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-white/5">
                                <span className="text-slate-500 dark:text-white/50 text-sm">Current Speed</span>
                                <span className="text-slate-800 dark:text-white font-medium text-sm">14.2 knots</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-white/5">
                                <span className="text-slate-500 dark:text-white/50 text-sm">Next Waypoint</span>
                                <span className="text-slate-800 dark:text-white font-medium text-sm">WP-Alpha-4</span>
                            </div>
                            <div className="flex justify-between py-2">
                                <span className="text-slate-500 dark:text-white/50 text-sm">Captain on Duty</span>
                                <span className="text-slate-800 dark:text-white font-medium text-sm">AI Core v4.2 (Backup: Capt. Ray)</span>
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-6 border-slate-200 dark:border-white/10">
                        <h3 className="font-semibold text-slate-700 dark:text-white mb-4 flex items-center gap-2">
                            <Battery size={18} className="text-green-500" /> Power Systems
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-500 dark:text-white/50">Main Battery Array</span>
                                    <span className="text-slate-800 dark:text-white font-mono">{selectedVessel.battery}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-green-500 rounded-full w-4/5" />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-500 dark:text-white/50">Solar Intake</span>
                                    <span className="text-slate-800 dark:text-white font-mono">1.2 MW</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-amber-500 rounded-full w-3/5" />
                                </div>
                            </div>
                            <div className="pt-2 flex gap-2">
                                <div className="flex-1 p-3 bg-slate-50 dark:bg-white/5 rounded-lg text-center">
                                    <div className="text-xs text-slate-500 dark:text-white/40 mb-1">Est. Range</div>
                                    <div className="text-lg font-bold text-slate-800 dark:text-white">450 NM</div>
                                </div>
                                <div className="flex-1 p-3 bg-slate-50 dark:bg-white/5 rounded-lg text-center">
                                    <div className="text-xs text-slate-500 dark:text-white/40 mb-1">Charge Rate</div>
                                    <div className="text-lg font-bold text-slate-800 dark:text-white">+45 kW</div>
                                </div>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            ) : (
                <GlassCard className="border-slate-200 dark:border-white/10">
                    <div className="p-4 border-b border-slate-200 dark:border-white/5 flex gap-4 text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider">
                        <div className="w-48">Timestamp</div>
                        <div className="w-24">Type</div>
                        <div className="flex-1">Message</div>
                        <div className="w-24 text-right">Status</div>
                    </div>
                    <div className="divide-y divide-slate-200 dark:divide-white/5">
                        {VESSEL_LOGS.map(log => (
                            <div key={log.id} className="p-4 flex gap-4 text-sm animate-in slide-in-from-left-2 duration-300">
                                <div className="w-48 font-mono text-slate-500 dark:text-white/50 flex items-center gap-2">
                                    <Clock size={14} /> {log.date}
                                </div>
                                <div className="w-24">
                                    <span className={clsx("px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                                        log.type === 'alert' ? "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400" :
                                            log.type === 'maintenance' ? "bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400" :
                                                "bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                    )}>
                                        {log.type}
                                    </span>
                                </div>
                                <div className="flex-1 text-slate-800 dark:text-white">
                                    {log.message}
                                </div>
                                <div className="w-24 text-right text-green-600 dark:text-green-400">
                                    <CheckCircle2 size={16} className="ml-auto" />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-4 border-t border-slate-200 dark:border-white/5 text-center">
                        <button className="text-xs text-blue-600 dark:text-neon-blue font-semibold hover:underline">
                            Load Older Logs
                        </button>
                    </div>
                </GlassCard>
            )}
        </div>
    );
}
