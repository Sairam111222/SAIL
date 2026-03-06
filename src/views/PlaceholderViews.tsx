import { GlassCard } from "../components/GlassCard";
import { Ship, AlertTriangle, Cog } from "lucide-react";

export function VesselsView() {
    return (
        <GlassCard className="p-12 flex flex-col items-center justify-center min-h-[500px] border-slate-200 dark:border-white/10">
            <div className="p-6 rounded-full bg-blue-500/10 dark:bg-neon-blue/10 mb-6">
                <Ship size={64} className="text-blue-600 dark:text-neon-blue" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Vessel Management</h2>
            <p className="text-slate-500 dark:text-white/50 text-center max-w-md">Detailed registry and schedule management module coming soon.</p>
        </GlassCard>
    );
}

export function AlertsView() {
    return (
        <GlassCard className="p-12 flex flex-col items-center justify-center min-h-[500px] border-slate-200 dark:border-white/10">
            <div className="p-6 rounded-full bg-amber-500/10 mb-6">
                <AlertTriangle size={64} className="text-amber-600 dark:text-amber-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">System Alerts</h2>
            <p className="text-slate-500 dark:text-white/50 text-center max-w-md">Centralized notification center and incident log.</p>
        </GlassCard>
    );
}

export function SettingsView() {
    return (
        <GlassCard className="p-12 flex flex-col items-center justify-center min-h-[500px] border-slate-200 dark:border-white/10">
            <div className="p-6 rounded-full bg-slate-200 dark:bg-white/10 mb-6">
                <Cog size={64} className="text-slate-600 dark:text-white/70" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">System Configuration</h2>
            <p className="text-slate-500 dark:text-white/50 text-center max-w-md">Global preferences, user roles, and system parameters.</p>
        </GlassCard>
    );
}
