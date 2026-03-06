import { GlassCard } from "../components/GlassCard";
import { AreaTrend, BarMetric } from "../components/Charts";
import { TrainFront, Clock, ArrowRight } from "lucide-react";

const RAIL_METRICS = [
    { label: "Active Rakes", value: "48", trend: "+4", color: "blue", icon: TrainFront },
    { label: "Freight Moved", value: "850 kT", trend: "+12%", color: "teal", icon: ArrowRight },
    { label: "Network Velocity", value: "42 km/h", trend: "+2.5", color: "violet", icon: Clock },
];

export function RailOperationsView() {
    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Rail Operations</h2>
                <p className="text-slate-500 dark:text-white/60">Logistics tracking for locomotive fleet, rake movements, and freight scheduling.</p>
            </header>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {RAIL_METRICS.map((metric, idx) => (
                    <GlassCard key={idx} className="p-6 border-slate-200 dark:border-white/10">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl bg-${metric.color}-500/10 text-${metric.color}-500`}>
                                <metric.icon size={24} />
                            </div>
                            <span className="text-xs font-mono font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-md">{metric.trend}</span>
                        </div>
                        <div>
                            <h3 className="text-slate-500 dark:text-white/60 text-sm font-medium mb-1">{metric.label}</h3>
                            <div className="text-3xl font-bold text-slate-800 dark:text-white">{metric.value}</div>
                        </div>
                    </GlassCard>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AreaTrend title="Freight Volume Trend" color="#8b5cf6" />
                <BarMetric title="Rake Turnaround Time" color="#d946ef" />
            </div>

            {/* Live Rake Tracking */}
            <GlassCard className="p-6 border-slate-200 dark:border-white/10">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Live Rake Status</h3>
                <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all">
                            <div className="flex items-center gap-4 mb-3 sm:mb-0">
                                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                    <TrainFront size={20} />
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800 dark:text-white">Rake #100{i}</div>
                                    <div className="text-xs text-slate-500 dark:text-white/40">Coal • 58 Wagons</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-6 w-full sm:w-auto">
                                <div className="flex flex-col items-center">
                                    <span className="text-xs text-slate-400">Origin</span>
                                    <span className="font-medium text-slate-700 dark:text-white/80">Mines {String.fromCharCode(65 + i)}</span>
                                </div>
                                <div className="flex-1 h-[2px] bg-slate-200 dark:bg-white/10 relative min-w-[50px]">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-xs text-slate-400">Dest</span>
                                    <span className="font-medium text-slate-700 dark:text-white/80">Plant {i}</span>
                                </div>
                            </div>

                            <div className="mt-2 sm:mt-0 text-right">
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-500">In Transit</span>
                            </div>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </div>
    );
}
