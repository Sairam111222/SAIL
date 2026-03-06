import { useState, useEffect } from "react";
import { PortMap } from "../components/PortMap";
import { VesselList } from "../components/VesselList";
import { VesselDetails } from "../components/VesselDetails";
import { motion, AnimatePresence } from "framer-motion";

// Mock Data
const INITIAL_VESSELS = [
    {
        id: "VSL-001",
        name: "Nebula Voyager",
        type: "Tanker",
        lat: 12.9716,
        lng: 77.5946,
        status: "In Transit",
        progress: 45,
        color: "#00f3ff",
        destination: "Chennai",
        eta: "2 Days",
        path: [[1.0, 70.0], [12.9716, 77.5946]] as [number, number][]
    },
    {
        id: "VSL-002",
        name: "Cyber Tide",
        type: "Cargo",
        lat: 13.0827,
        lng: 80.2707,
        status: "Docked",
        progress: 100,
        color: "#ff0099",
        destination: "Ennore",
        eta: "Arrived",
        path: [[5.0, 85.0], [13.0827, 80.2707]] as [number, number][]
    },
    {
        id: "VSL-003",
        name: "Neon Horizon",
        type: "Container",
        lat: 19.0760,
        lng: 72.8777,
        status: "Delayed",
        progress: 78,
        color: "#ffaa00",
        destination: "Mumbai",
        eta: "Delayed (+1D)",
        path: [[10.0, 65.0], [19.0760, 72.8777]] as [number, number][]
    },
    {
        id: "VSL-004",
        name: "Stellar Wind",
        type: "Bulk",
        lat: 15.0,
        lng: 82.0,
        status: "In Transit",
        progress: 30,
        color: "#3b82f6",
        destination: "Visakhapatnam",
        eta: "4 Days",
        path: [[6.0, 88.0], [15.0, 82.0]] as [number, number][]
    },
    {
        id: "VSL-005",
        name: "Solar Flare",
        type: "LNG",
        lat: 10.0,
        lng: 74.0,
        status: "Anchored",
        progress: 92,
        color: "#10b981",
        destination: "Kochi",
        eta: "12 Hours",
        path: [[0.0, 72.0], [10.0, 74.0]] as [number, number][]
    },
];

const PLANTS = [
    { name: "Bhilai", lat: 21.1938, lng: 81.3509 },
    { name: "Bokaro", lat: 23.6693, lng: 86.1511 },
    { name: "Durgapur", lat: 23.5204, lng: 87.3119 },
    { name: "Rourkela", lat: 22.2604, lng: 84.8536 },
    { name: "IISCO", lat: 23.7957, lng: 86.9537 }
];

const RAIL_ROUTES = [
    { from: "Visakhapatnam", to: "Bhilai", path: [[17.68, 83.21], [21.1938, 81.3509]] },
    { from: "Paradip", to: "Rourkela", path: [[20.26, 86.67], [22.2604, 84.8536]] },
    { from: "Haldia", to: "Durgapur", path: [[22.02, 88.06], [23.5204, 87.3119]] }
];

export function LiveMapView() {
    const [vessels, setVessels] = useState(INITIAL_VESSELS);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selectedVessel = vessels.find(v => v.id === selectedId);

    // Simulated WebSocket - Update positions
    useEffect(() => {
        const interval = setInterval(() => {
            setVessels(prev => prev.map(v => {
                if (v.status !== "In Transit") return v;
                // Simple jitter movement simulation
                return {
                    ...v,
                    lat: v.lat + (Math.random() - 0.5) * 0.05,
                    lng: v.lng + (Math.random() - 0.5) * 0.05,
                    progress: Math.min(100, v.progress + 0.1)
                };
            }));
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-[calc(100vh-100px)] w-full flex overflow-hidden rounded-2xl border border-white/10 bg-[#0A0F1F] shadow-2xl shadow-blue-900/20">
            {/* Left Panel - Fleet List */}
            <div className="w-80 flex-shrink-0 z-10 transition-all duration-300">
                <VesselList
                    vessels={vessels as any}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                />
            </div>

            {/* Center Panel - Map Engine */}
            <div className="flex-1 relative z-0">
                <PortMap
                    vessels={vessels}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    plants={PLANTS}
                    railRoutes={RAIL_ROUTES}
                />
            </div>

            {/* Right Panel - Details */}
            <AnimatePresence>
                {selectedVessel && (
                    <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 320, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="flex-shrink-0 z-10 border-l border-white/10 overflow-hidden"
                    >
                        <VesselDetails
                            vessel={selectedVessel}
                            onClose={() => setSelectedId(null)}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
