import { GlassCard } from "../components/GlassCard";
import { Zap, TrendingUp, Cpu, Server, Loader2, CheckCircle } from "lucide-react";
import { useState } from "react";
import { optimizeVessel, type OptimizationResponse } from "../lib/api";

export function OptimizationView() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<OptimizationResponse | null>(null);

    const handleOptimize = async () => {
        setIsLoading(true);
        try {
            const res = await optimizeVessel({
                vessel_name: "MV Steel Warrior",
                quantity: 75000,
                cargo_type: "COAL"
            });
            setResult(res);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">System Optimization</h2>
                    <p className="text-slate-500 dark:text-white/40 text-sm">AI-driven resource allocation and efficiency tuning</p>
                </div>
                <button
                    onClick={handleOptimize}
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 dark:bg-neon-blue text-white dark:text-black font-bold rounded-lg text-sm hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50"
                >
                    {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                    {isLoading ? "Optimizing..." : "Run Auto-Optimize"}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <GlassCard className="p-6 border-slate-200 dark:border-white/10 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-500/10 flex items-center justify-center mb-4">
                        <TrendingUp className="text-green-600 dark:text-green-400" size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Total Cost</h3>
                    <div className="text-3xl font-mono font-bold text-green-600 dark:text-green-400 mb-2">
                        {result?.dispatch_plan ? `₹${(result.dispatch_plan.total_cost / 10000000).toFixed(2)} Cr` : "₹0.00"}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-white/50">
                        {result ? "Optimal dispatch plan calculated." : "Run optimization to see costs."}
                    </p>
                </GlassCard>

                <GlassCard className="p-6 border-slate-200 dark:border-white/10 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-neon-blue/10 flex items-center justify-center mb-4">
                        <Cpu className="text-blue-600 dark:text-neon-blue" size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Compute Load</h3>
                    <div className="text-3xl font-mono font-bold text-blue-600 dark:text-neon-blue mb-2">42%</div>
                    <p className="text-xs text-slate-500 dark:text-white/50">System resources are balanced. No bottlenecks detected.</p>
                </GlassCard>

                <GlassCard className="p-6 border-slate-200 dark:border-white/10 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center mb-4">
                        <Server className="text-amber-600 dark:text-amber-500" size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Storage Health</h3>
                    <div className="text-3xl font-mono font-bold text-amber-600 dark:text-amber-500 mb-2">1.2 PB</div>
                    <p className="text-xs text-slate-500 dark:text-white/50">Data retention policies are optimal. 85% capacity remaining.</p>
                </GlassCard>
            </div>

            <GlassCard className="p-6 border-slate-200 dark:border-white/10">
                <h3 className="font-semibold text-slate-700 dark:text-white/80 mb-4">Optimization Recommendations</h3>
                <div className="space-y-3">
                    {result?.dispatch_plan ? (
                        result.dispatch_plan.port_allocations.map((alloc, i) => (
                            <div key={i} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 animate-in slide-in-from-left-2">
                                <div>
                                    <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                                        Dispatch {alloc.quantity.toLocaleString()} MT to {alloc.plant}
                                    </h4>
                                    <p className="text-sm text-slate-600 dark:text-white/60">
                                        Route via {alloc.port} Port.
                                    </p>
                                </div>
                                <div className="px-3 py-1 rounded-full text-xs font-bold border w-fit bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-500/20 flex items-center gap-1">
                                    <CheckCircle size={12} /> Optimal
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-slate-500 dark:text-white/40">
                            Click "Run Auto-Optimize" to generate recommendations.
                        </div>
                    )}
                </div>
            </GlassCard>
        </div>
    );
}
