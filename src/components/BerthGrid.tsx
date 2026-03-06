import { useState, useEffect } from "react";
import { GlassCard } from "./GlassCard";
import { supabase } from "../lib/supabase";
import { Anchor, Ship, Zap, Ruler, Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Berth {
    id: string;
    port_name: string;
    name: string;
    cargo_types_supported: string[];
    max_draft: number | null;
    max_loa: number | null;
    tph: number;
    status: string;
    vessel_name?: string;
}



interface BerthGridProps {
    portId?: string; // Optional: If provided, filtering by ID, else maybe filter by name or all
    portName?: string; // Alternative filtering
    isEditable: boolean;
}

export function BerthGrid({ portId, portName, isEditable }: BerthGridProps) {
    const [berths, setBerths] = useState<Berth[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBerths();
    }, [portId, portName, isEditable]);

    const fetchBerths = async () => {
        try {
            let query = supabase.from('berths').select('*').order('name', { ascending: true });

            if (portId) {
                query = query.eq('port_id', portId);
            } else if (portName && portName !== "All") {
                query = query.eq('port_name', portName);
            }

            const { data, error } = await query;
            if (error) throw error;
            setBerths(data || []);
        } catch (error) {
            console.error('Error fetching berths:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddVessel = async (berthId: string) => {
        if (!isEditable) return;
        const vesselName = prompt("Enter Vessel Name:");
        if (vesselName) {
            try {
                const { error } = await supabase
                    .from('berths')
                    .update({
                        status: 'Occupied',
                        vessel_name: vesselName,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', berthId);

                if (error) throw error;
                fetchBerths(); // Refresh grid
            } catch (error: any) {
                console.error("Error assigning vessel:", error);
                alert("Failed to assign vessel: " + (error.message || error.error_description || "Unknown error"));
            }
        }
    };

    const handleRemoveVessel = async (berthId: string) => {
        if (!isEditable) return;
        if (confirm("Are you sure you want to depart this vessel?")) {
            try {
                const { error } = await supabase
                    .from('berths')
                    .update({
                        status: 'Available',
                        vessel_name: null,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', berthId);

                if (error) throw error;
                fetchBerths(); // Refresh grid
            } catch (error: any) {
                console.error("Error departing vessel:", error);
                alert("Failed to depart vessel: " + (error.message || error.error_description || "Unknown error"));
            }
        }
    };

    if (loading) return <div className="p-10 text-center text-white">Loading Berths...</div>;

    if (berths.length === 0) return <div className="p-10 text-center text-slate-400">No berths found for this port.</div>;

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {berths.map((berth) => {
                const isOccupied = berth.status === 'Occupied';
                // Use DB vessel name if available, fallback or empty
                const vesselName = (berth as any).vessel_name || "Unknown Vessel";


                return (
                    <GlassCard key={berth.id} className="p-0 overflow-hidden group border-slate-200 dark:border-white/10">
                        {/* Header */}
                        <div className="p-5 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5 flex justify-between items-start">
                            <div>
                                <div className="text-xs font-mono text-blue-500 dark:text-blue-400 mb-1 uppercase tracking-wider">{berth.port_name}</div>
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">{berth.name}</h3>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${isOccupied ? 'bg-amber-500/10 text-amber-500' : 'bg-green-500/10 text-green-500'}`}>
                                {isOccupied ? 'Occupied' : 'Vacant'}
                            </div>
                        </div>

                        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Berth Specs */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                                            <Ship size={18} />
                                        </div>
                                        <div>
                                            <div className="text-xs text-slate-400">Cargo Types</div>
                                            <div className="text-sm font-semibold text-slate-700 dark:text-white/90">
                                                {berth.cargo_types_supported.map((t) => t.replace(/^\w/, (c) => c.toUpperCase())).join(', ')}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-white/5">
                                        <div className="flex items-center gap-2 mb-2 text-slate-400">
                                            <Ruler size={14} /> <span className="text-xs">Max Draft</span>
                                        </div>
                                        <div className="text-lg font-bold text-slate-700 dark:text-white">{berth.max_draft ? `${berth.max_draft}m` : 'N/A'}</div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-white/5">
                                        <div className="flex items-center gap-2 mb-2 text-slate-400">
                                            <Ruler size={14} /> <span className="text-xs">Max LOA</span>
                                        </div>
                                        <div className="text-lg font-bold text-slate-700 dark:text-white">{berth.max_loa ? `${berth.max_loa}m` : 'N/A'}</div>
                                    </div>
                                </div>

                                <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-white/5 flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Zap size={16} /> <span className="text-xs">Crane Capacity (TPH)</span>
                                    </div>
                                    <div className="text-xl font-bold text-emerald-500">{berth.tph}</div>
                                </div>
                            </div>

                            {/* Vessel Management */}
                            <div className={`relative rounded-xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center p-4 min-h-[200px] ${isOccupied ? 'border-amber-500/30 bg-amber-500/5' : 'border-slate-200 dark:border-white/10'}`}>
                                <AnimatePresence mode="wait">
                                    {isOccupied ? (
                                        <motion.div
                                            key="vessel"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            className="w-full text-center"
                                        >
                                            <Ship size={48} className="mx-auto text-amber-500 mb-3" />
                                            <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{vesselName}</h4>
                                            <p className="text-xs text-slate-500 dark:text-white/60 mb-4">Cargo Vessel</p>

                                            {isEditable && (
                                                <button
                                                    onClick={() => handleRemoveVessel(berth.id)}
                                                    className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 mx-auto"
                                                >
                                                    <Trash2 size={14} /> Depart Vessel
                                                </button>
                                            )}
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="empty"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="text-center"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center mx-auto mb-3 text-slate-400">
                                                <Anchor size={24} />
                                            </div>
                                            <p className="text-sm text-slate-500 dark:text-white/40 mb-4">Berth available for docking</p>
                                            {isEditable && (
                                                <button
                                                    onClick={() => handleAddVessel(berth.id)}
                                                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 mx-auto shadow-lg shadow-blue-500/20"
                                                >
                                                    <Plus size={14} /> Assign Vessel
                                                </button>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </GlassCard>
                );
            })}
        </div>
    );
}
