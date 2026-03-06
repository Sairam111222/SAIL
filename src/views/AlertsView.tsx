import { GlassCard } from "../components/GlassCard";
import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from "lucide-react";
import { useState } from "react";

const INITIAL_ALERTS = [
    { id: 1, type: "critical", title: "Collision Warning", message: "Proximity alert in Sector 4. Vessels V-101 and V-105 on convergent paths.", time: "2m ago", area: "Sector 4" },
    { id: 2, type: "warning", title: "High Engine Temp", message: "V-102 reporting sustained engine temp above 95°C.", time: "15m ago", area: "V-102" },
    { id: 3, type: "info", title: "Docking Complete", message: "V-106 successfully docked at Terminal A.", time: "1h ago", area: "Terminal A" },
    { id: 4, type: "info", title: "Weather Update", message: "Visibility reducing to <500m due to incoming fog status.", time: "3h ago", area: "Port Wide" },
    { id: 5, type: "warning", title: "Power Fluctuation", message: "Unstable voltage detected at Crane Array B.", time: "4h ago", area: "Terminal B" },
];

export function AlertsView() {
    const [alerts, setAlerts] = useState(INITIAL_ALERTS);

    const removeAlert = (id: number) => {
        setAlerts(alerts.filter(a => a.id !== id));
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">System Alerts</h2>
                    <p className="text-slate-500 dark:text-white/40 text-sm">Live incident reporting and resolution center</p>
                </div>
                <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 py-1 bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg text-sm font-bold border border-red-200 dark:border-red-500/20">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        {alerts.filter(a => a.type === 'critical').length} Critical
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg text-sm font-bold border border-amber-200 dark:border-amber-500/20">
                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                        {alerts.filter(a => a.type === 'warning').length} Warning
                    </div>
                </div>
            </div>

            <GlassCard className="border-slate-200 dark:border-white/10">
                <div className="p-2 border-b border-slate-200 dark:border-white/10 grid grid-cols-12 text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider">
                    <div className="col-span-1 pl-4">Type</div>
                    <div className="col-span-4">Alert Details</div>
                    <div className="col-span-2">Area / Source</div>
                    <div className="col-span-2">Time</div>
                    <div className="col-span-3 text-right pr-4">Actions</div>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-white/5">
                    {alerts.map(alert => (
                        <div key={alert.id} className="grid grid-cols-12 items-center p-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group animate-in slide-in-from-left-4 duration-300">
                            <div className="col-span-1">
                                {alert.type === 'critical' && <AlertTriangle className="text-red-500" size={20} />}
                                {alert.type === 'warning' && <AlertCircle className="text-amber-500" size={20} />}
                                {alert.type === 'info' && <Info className="text-blue-500" size={20} />}
                            </div>
                            <div className="col-span-4 pr-4">
                                <h4 className="text-sm font-bold text-slate-800 dark:text-white">{alert.title}</h4>
                                <p className="text-xs text-slate-500 dark:text-white/60 line-clamp-1">{alert.message}</p>
                            </div>
                            <div className="col-span-2">
                                <span className="text-xs font-mono py-1 px-2 rounded bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-white/70">
                                    {alert.area}
                                </span>
                            </div>
                            <div className="col-span-2 text-sm text-slate-500 dark:text-white/50">
                                {alert.time}
                            </div>
                            <div className="col-span-3 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => removeAlert(alert.id)}
                                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400 text-xs font-bold hover:bg-green-200 dark:hover:bg-green-500/20 transition-colors"
                                >
                                    <CheckCircle2 size={14} /> Resolve
                                </button>
                            </div>
                        </div>
                    ))}

                    {alerts.length === 0 && (
                        <div className="p-12 text-center text-slate-400 dark:text-white/30">
                            <CheckCircle2 size={48} className="mx-auto mb-4 opacity-50" />
                            <p>All active alerts resolved.</p>
                        </div>
                    )}
                </div>
            </GlassCard>
        </div>
    );
}
