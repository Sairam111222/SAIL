import { GlassCard } from "./GlassCard";
import { Ship, Navigation, Wind, MapPin, Anchor, Thermometer, ShieldCheck, AlertTriangle, X } from "lucide-react";

interface VesselDetailsProps {
    vessel: any; // Using any for rapid prototyping
    onClose: () => void;
}

export function VesselDetails({ vessel, onClose }: VesselDetailsProps) {
    if (!vessel) return (
        <GlassCard className="h-full flex items-center justify-center p-6 border-l border-white/10 rounded-none backdrop-blur-xl bg-[#0A0F1F]/90 text-slate-500">
            <div className="text-center">
                <Ship size={48} className="mx-auto mb-4 opacity-20" />
                <p>Select a vessel to view telemetry</p>
            </div>
        </GlassCard>
    );

    return (
        <GlassCard className="h-full flex flex-col p-0 border-l border-white/10 rounded-none backdrop-blur-xl bg-[#0A0F1F]/95 relative">
            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 text-white hover:bg-white/20 transition-colors"
            >
                <X size={16} />
            </button>

            {/* Header Image Placeholder */}
            <div className="h-48 bg-gradient-to-b from-slate-800 to-[#0A0F1F] relative">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1541963463532-d68292c34b19?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay" />
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#0A0F1F] via-[#0A0F1F]/80 to-transparent">
                    <div className="flex justify-between items-end">
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-1">{vessel.name}</h2>
                            <div className="flex gap-2">
                                <span className="text-xs font-mono text-cyan-400 bg-cyan-950/50 border border-cyan-500/30 px-2 py-0.5 rounded">IMO: {vessel.id.replace('VSL-', '908')}</span>
                                <span className="text-xs font-mono text-slate-300 bg-slate-800/50 border border-white/10 px-2 py-0.5 rounded">Flag: IN</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {/* Key Telemetry */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-900/50 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2 text-slate-400 mb-1 text-xs uppercase tracking-wider">
                            <Navigation size={12} /> Speed
                        </div>
                        <div className="text-xl font-bold text-white">14.2 <span className="text-sm font-normal text-slate-500">kn</span></div>
                    </div>
                    <div className="p-3 bg-slate-900/50 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2 text-slate-400 mb-1 text-xs uppercase tracking-wider">
                            <Wind size={12} /> Course
                        </div>
                        <div className="text-xl font-bold text-white">285° <span className="text-sm font-normal text-slate-500">NW</span></div>
                    </div>
                </div>

                {/* Voyage Status */}
                <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                        <MapPin size={14} className="text-blue-500" /> Voyage Timeline
                    </h3>
                    <div className="relative pl-4 border-l border-white/10 space-y-6">
                        {/* Origin */}
                        <div className="relative">
                            <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-slate-600 border-2 border-[#0A0F1F]" />
                            <div className="text-xs text-slate-500">Departed</div>
                            <div className="font-semibold text-slate-300">Port of Gladstone, AU</div>
                            <div className="text-xs font-mono text-slate-500">Oct 24, 08:00</div>
                        </div>

                        {/* Current Status */}
                        <div className="relative">
                            <div className="absolute -left-[23px] top-0 w-4 h-4 rounded-full bg-blue-500 border-2 border-[#0A0F1F] shadow-[0_0_10px_#3b82f6]" />
                            <div className="text-xs text-blue-400 font-bold mb-1">Current Position</div>
                            <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                <div className="text-xs text-blue-200">En Route to Destination</div>
                                <div className="mt-2 flex justify-between items-center text-xs">
                                    <span className="text-blue-300">Dist. Reamiaining</span>
                                    <span className="font-mono text-white">450 NM</span>
                                </div>
                            </div>
                        </div>

                        {/* Destination */}
                        <div className="relative">
                            <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-slate-700 border-2 border-[#0A0F1F]" />
                            <div className="text-xs text-slate-500">Destination</div>
                            <div className="font-semibold text-white">{vessel.destination}</div>
                            <div className={`text-xs font-mono mt-1 ${vessel.eta.includes('Delayed') ? 'text-red-400' : 'text-green-400'}`}>
                                ETA: {vessel.eta}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Cargo Info */}
                <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                        <Anchor size={14} className="text-amber-500" /> Cargo Manifest
                    </h3>
                    <div className="p-4 bg-slate-900/50 rounded-xl border border-white/5 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">Commodity</span>
                            <span className="text-sm font-medium text-white">Coking Coal (Grade A)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">Quantity</span>
                            <span className="text-sm font-medium text-white">75,000 MT</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">Hazmat Class</span>
                            <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded">None</span>
                        </div>
                    </div>
                </div>

                {/* Environmental */}
                <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                        <AlertTriangle size={14} className="text-purple-500" /> Environmental
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-2 bg-slate-900/50 rounded-lg border border-white/5 text-center">
                            <Thermometer size={16} className="mx-auto text-slate-500 mb-1" />
                            <div className="text-xs text-slate-400">Sea Temp</div>
                            <div className="text-sm font-bold text-white">28°C</div>
                        </div>
                        <div className="p-2 bg-slate-900/50 rounded-lg border border-white/5 text-center">
                            <ShieldCheck size={16} className="mx-auto text-green-500 mb-1" />
                            <div className="text-xs text-slate-400">Safety</div>
                            <div className="text-sm font-bold text-green-400">Secure</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-white/10 bg-[#0A0F1F]">
                <button className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg transition-colors shadow-lg shadow-blue-900/20">
                    Full Report
                </button>
            </div>
        </GlassCard>
    );
}
