import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { GlassCard } from "../components/GlassCard";
import { supabase } from "../lib/supabase";
import { Anchor, MapPin, ArrowRight } from "lucide-react";

interface Port {
    id: string;
    name: string;
    location: string;
}

export function PortOperationsView() {
    const [ports, setPorts] = useState<Port[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPorts();
    }, []);

    const fetchPorts = async () => {
        try {
            const { data, error } = await supabase.from('ports').select('*');
            if (error) throw error;
            setPorts(data || []);
        } catch (error) {
            console.error('Error fetching ports:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-white">Loading Ports...</div>;

    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Port Operations</h2>
                <p className="text-slate-500 dark:text-white/60">Select a port to view berth status and operations.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ports.map((port) => (
                    <Link key={port.id} to={`/app/port-operations/${port.id}`}>
                        <GlassCard className="p-6 h-full border-slate-200 dark:border-white/10 hover:border-blue-500 dark:hover:border-blue-500/50 transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                    <Anchor size={24} />
                                </div>
                                <ArrowRight size={20} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                            </div>

                            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{port.name}</h3>
                            <div className="flex items-center gap-2 text-slate-500 dark:text-white/60 text-sm">
                                <MapPin size={16} />
                                <span>{port.location}</span>
                            </div>
                        </GlassCard>
                    </Link>
                ))}
            </div>
        </div>
    );
}
