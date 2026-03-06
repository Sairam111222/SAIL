import { AreaTrend, BarMetric } from "../components/Charts";
import { GlassCard } from "../components/GlassCard";
import { Download, Calendar } from "lucide-react";

export function AnalyticsView() {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Performance Analytics</h2>
                    <p className="text-slate-500 dark:text-white/40 text-sm">Deep dive into operational metrics</p>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-700 dark:text-white hover:bg-white dark:hover:bg-white/10 transition-colors">
                        <Calendar size={16} /> Last 7 Days
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 dark:bg-neon-blue text-white dark:text-black font-bold rounded-lg text-sm hover:opacity-90 transition-opacity">
                        <Download size={16} /> Export Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AreaTrend title="Weekly Throughput" />
                <BarMetric title="Terminal Efficiency" />
                <AreaTrend title="Energy Consumption" />
                <BarMetric title="Vessel Turnaround Time" />
            </div>

            <GlassCard className="p-6 border-slate-200 dark:border-white/10">
                <h3 className="font-semibold text-slate-700 dark:text-white/80 mb-4">Detailed Metrics</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/40">
                                <th className="pb-3 pl-2">Metric</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3">Change</th>
                                <th className="pb-3 text-right pr-2">Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                            {[1, 2, 3, 4, 5].map(i => (
                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5">
                                    <td className="py-3 pl-2 text-slate-700 dark:text-white">Throughput Terminal {String.fromCharCode(64 + i)}</td>
                                    <td className="py-3"><span className="px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 text-xs font-bold">OPTIMAL</span></td>
                                    <td className="py-3 text-green-600 dark:text-green-400">+2.4%</td>
                                    <td className="py-3 text-right pr-2 font-mono text-slate-600 dark:text-white/70">1,24{i} TEU</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
}
