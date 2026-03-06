import { GlassCard } from "./GlassCard";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
    label: string;
    value: string;
    trend?: number;
    color?: "blue" | "violet" | "teal" | "magenta";
}

export function StatCard({ label, value, trend, color = "blue" }: Omit<StatCardProps, "icon">) {
    const isPositive = trend && trend > 0;

    const colors = {
        blue: "border-blue-500 shadow-blue-500/10",
        violet: "border-violet-500 shadow-violet-500/10",
        teal: "border-teal-500 shadow-teal-500/10",
        magenta: "border-pink-500 shadow-pink-500/10"
    };

    const textColors = {
        blue: "text-blue-500 dark:text-blue-400",
        violet: "text-violet-500 dark:text-violet-400",
        teal: "text-teal-500 dark:text-teal-400",
        magenta: "text-pink-500 dark:text-pink-400"
    };

    return (
        <GlassCard variant="default" className={`p-6 relative overflow-hidden group border-slate-200 dark:border-white/5 border-t-2 ${colors[color]} hover:shadow-lg transition-all`}>
            {/* Background Glow */}
            <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full opacity-0 dark:opacity-5 blur-3xl transition-opacity group-hover:opacity-10 dark:group-hover:opacity-20 bg-${color}-500`} />

            <div className="flex justify-between items-start mb-6">
                <h3 className="text-slate-500 dark:text-white/60 text-xs font-semibold uppercase tracking-widest">{label}</h3>
                {trend && (
                    <div className={`flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded-md ${isPositive ? "text-green-600 dark:text-green-400 bg-green-100/50 dark:bg-green-500/10" : "text-red-600 dark:text-red-400 bg-red-100/50 dark:bg-red-500/10"}`}>
                        {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>

            <div>
                <div className="text-4xl font-bold tracking-tight text-slate-800 dark:text-white mb-1">
                    {value}
                </div>
                {/* Decorative Micro-bar */}
                <div className="w-full h-1 bg-slate-100 dark:bg-white/5 rounded-full mt-4 overflow-hidden">
                    <div className={`h-full w-2/3 rounded-full opacity-50 ${textColors[color].replace('text', 'bg')}`} />
                </div>
            </div>
        </GlassCard>
    );
}
