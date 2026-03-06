import { useState } from "react";
import { BerthGrid } from "../components/BerthGrid";
import { Anchor, Filter } from "lucide-react";

export function PortManagerView() {
    const [selectedPort, setSelectedPort] = useState<string>("All");

    const PORTS = ["All", "Visakhapatnam Port", "Gopalpur Port", "Haldia Dock Complex", "Gangavaram Port", "Paradip Port"];

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                        <Anchor className="text-blue-500" /> Port Command Center
                    </h2>
                    <p className="text-slate-500 dark:text-white/60">
                        Manage berths, cranes, and vessel assignments across all terminal points.
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white/5 p-1 rounded-xl border border-white/10">
                    <Filter size={16} className="text-slate-400 ml-2" />
                    <select
                        value={selectedPort}
                        onChange={(e) => setSelectedPort(e.target.value)}
                        className="bg-transparent border-none focus:ring-0 text-sm text-slate-800 dark:text-white font-medium outline-none cursor-pointer p-2"
                    >
                        {PORTS.map(port => (
                            <option key={port} value={port} className="text-black bg-white">{port}</option>
                        ))}
                    </select>
                </div>
            </header>

            <BerthGrid portName={selectedPort} isEditable={true} />
        </div>
    );
}
