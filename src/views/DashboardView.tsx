import { GlassCard } from "../components/GlassCard";
import { StatCard } from "../components/StatCard";
import { AreaTrend, BarMetric } from "../components/Charts";
import { PortMap } from "../components/PortMap";
import { StatusBadge } from "../components/StatusBadge";

export function DashboardView() {
    return (
        <>
            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                <StatCard
                    label="Bokaro Steel Plant"
                    value="₹12.4 Cr"
                    trend={12}
                    color="blue"
                />
                <StatCard
                    label="IISCO Burnpur"
                    value="₹8.2 Cr"
                    trend={-5}
                    color="magenta"
                />
                <StatCard
                    label="Durgapur Steel"
                    value="₹10.5 Cr"
                    trend={8}
                    color="teal"
                />
                <StatCard
                    label="Rourkela Steel"
                    value="₹15.1 Cr"
                    trend={15}
                    color="violet"
                />
                <StatCard
                    label="Bhilai Steel Plant"
                    value="₹18.6 Cr"
                    trend={3}
                    color="blue"
                />
            </div>

            {/* Middle Section: Map & Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="lg:col-span-2">
                    <GlassCard className="p-1 pb-0 overflow-hidden h-full rounded-2xl flex flex-col border-slate-200 dark:border-white/10">
                        <div className="px-5 py-4 flex justify-between items-center border-b border-slate-200 dark:border-white/5">
                            <h3 className="font-semibold text-slate-700 dark:text-white/80">Live Traffic Map</h3>
                            <button className="pb-1 text-xs text-blue-600 dark:text-neon-blue border-b border-blue-500/30 dark:border-neon-blue/30 hover:border-blue-500 dark:hover:border-neon-blue transition-all">EXPAND VIEW</button>
                        </div>
                        <div className="flex-1 bg-slate-100 dark:bg-black/50 min-h-[400px] relative">
                            <PortMap vessels={[]} selectedId={null} onSelect={() => { }} />
                            {/* Overlay Text for Dashboard */}
                            <div className="absolute top-4 left-4 z-[400]">
                                <StatusBadge status="operational" label="Live Map" />
                            </div>
                        </div>
                    </GlassCard>
                </div>

                <div className="space-y-6">
                    <AreaTrend title="Throughput Trends" />
                    <BarMetric title="Dock Efficiency" />
                </div>
            </div>

            {/* Bottom Feed */}
            <GlassCard className="p-6 border-slate-200 dark:border-white/10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-slate-700 dark:text-white">Recent System Activity</h3>
                    <button className="text-xs font-medium text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-white transition-colors uppercase tracking-wider">View Full Logs</button>
                </div>
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group cursor-default">
                            <div className="w-2 h-2 rounded-full bg-blue-500/50 dark:bg-blue-500 group-hover:shadow-[0_0_8px_rgba(59,130,246,0.5)] transition-all" />
                            <div className="text-sm font-medium text-slate-400 dark:text-white/40 min-w-[80px]">10:4{i} AM</div>
                            <div className="text-sm text-slate-600 dark:text-white/80">Vessel <span className="font-medium text-slate-900 dark:text-blue-400">VSL-00{i}</span> requested docking clearance at Terminal B.</div>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </>
    );
}
