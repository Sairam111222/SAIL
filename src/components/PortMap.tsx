import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Icon } from "leaflet";
import { Layers } from "lucide-react";

// Fix for default Leaflet markers in React
import iconMarker2x from "leaflet/dist/images/marker-icon-2x.png";
import iconMarker from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

// --- Custom Icons ---
const vesselIcon = (color: string) => new Icon({
    iconUrl: `https://unpkg.com/lucide-static@latest/icons/ship.svg`,
    iconSize: [28, 28],
    className: `filter drop-shadow-[0_0_8px_${color}] brightness-150 invert`
});

const weatherIcon = new Icon({
    iconUrl: "https://unpkg.com/lucide-static@latest/icons/cloud-rain.svg",
    iconSize: [20, 20],
    className: "filter brightness-200 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] opacity-70"
});

// --- Constants ---
// 2-3 Day ETA Boundary (Tripwire) - Approx 600-800NM from coast
const tripwireCoords: [number, number][] = [
    // Eastern Side (Bay of Bengal)
    [19.5, 92.5],  // Myanmar Border
    [13.0, 93.0],  // Andamans
    [5.0, 88.0],   // SE Approach
    [3.0, 84.0],   // Deep South (Sri Lanka)

    // Western Side Extension (Arabian Sea)
    [3.0, 78.0],   // SW Approach
    [7.0, 72.0],   // Maldives/Lakshadweep
    [14.0, 68.0],  // West Approach (Mumbai)
    [21.0, 66.0]   // NW Border (Gujarat/Pak)
];

const easternPorts = [
    { name: "Haldia", lat: 22.02, lng: 88.06 },
    { name: "Paradip", lat: 20.26, lng: 86.67 },
    { name: "Visakhapatnam", lat: 17.68, lng: 83.21 },
    { name: "Chennai", lat: 13.08, lng: 80.29 },
    { name: "Tuticorin", lat: 8.76, lng: 78.13 }
];

const weatherZones = [
    { id: "WZ-1", lat: 8.0, lng: 76.0, type: "Heavy Rain" },
    { id: "WZ-2", lat: 18.0, lng: 84.0, type: "High Wind" }
];

// --- Sub-components ---
function MapController({ selectedVessel }: { selectedVessel: any }) {
    const map = useMap();
    useEffect(() => {
        if (selectedVessel) {
            map.flyTo([selectedVessel.lat, selectedVessel.lng], 7, { duration: 1.5 });
        }
    }, [selectedVessel, map]);
    return null;
}

interface PortMapProps {
    vessels: any[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    plants?: Array<{ name: string; lat: number; lng: number }>;
    railRoutes?: Array<{ from: string; to: string; path: number[][] }>;
}

export function PortMap({ vessels, selectedId, onSelect, plants = [], railRoutes = [] }: PortMapProps) {
    const [showWeather, setShowWeather] = useState(true);
    const selectedVessel = vessels.find(v => v.id === selectedId);

    useEffect(() => {
        // @ts-ignore
        delete Icon.Default.prototype._getIconUrl;
        Icon.Default.mergeOptions({ iconRetinaUrl: iconMarker2x, iconUrl: iconMarker, shadowUrl: iconShadow });
    }, []);

    return (
        <div className="h-full w-full relative bg-[#0A0F1F]">
            {/* Overlay Controls */}
            <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
                <button
                    onClick={() => setShowWeather(!showWeather)}
                    className={`p-2 rounded-lg backdrop-blur-md border transition-all ${showWeather ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-400' : 'bg-black/40 border-white/5 text-slate-500'}`}
                >
                    <Layers size={20} />
                </button>
            </div>

            <MapContainer
                center={[15, 88]}
                zoom={5}
                minZoom={3}
                scrollWheelZoom={true}
                className="h-full w-full bg-[#0A0F1F]"
                zoomControl={false}
            >
                {/* Dark Matter Tiles */}
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; CARTO'
                />

                <MapController selectedVessel={selectedVessel} />

                {/* Eastern Ports - Cyan */}
                {easternPorts.map(port => (
                    <Circle
                        key={port.name}
                        center={[port.lat, port.lng]}
                        pathOptions={{ color: '#06b6d4', fillColor: '#06b6d4', fillOpacity: 0.6 }} // Cyan-500
                        radius={20000}
                    >
                        <Popup className="glass-popup">{port.name} (Port)</Popup>
                    </Circle>
                ))}

                {/* Steel Plants - Green */}
                {plants.map(plant => (
                    <Circle
                        key={plant.name}
                        center={[plant.lat, plant.lng]}
                        pathOptions={{ color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.6 }} // Green-500
                        radius={15000}
                    >
                        <Popup className="glass-popup">{plant.name} (Plant)</Popup>
                    </Circle>
                ))}

                {/* Rail Routes - Dashed Green */}
                {railRoutes.map((route, i) => (
                    <Polyline
                        key={i}
                        positions={route.path as [number, number][]}
                        pathOptions={{
                            color: '#22c55e',
                            weight: 2,
                            dashArray: '5, 10',
                            opacity: 0.6
                        }}
                    >
                        <Popup className="glass-popup">Rail: {route.from} → {route.to}</Popup>
                    </Polyline>
                ))}

                {/* Tripwire Arc - Orange */}
                <Polyline
                    positions={tripwireCoords}
                    pathOptions={{
                        color: "#f97316", // Orange-500
                        weight: 3,
                        dashArray: '10, 10',
                        opacity: 0.9,
                        lineCap: 'round'
                    }}
                >
                    <Popup className="glass-popup">2-3 Day ETA Boundary (Tripwire)</Popup>
                </Polyline>

                {showWeather && weatherZones.map(z => (
                    <Marker key={z.id} position={[z.lat, z.lng]} icon={weatherIcon} opacity={0.6}>
                        <Popup className="glass-popup">{z.type}</Popup>
                    </Marker>
                ))}

                {vessels.map((v) => (
                    <div key={v.id}>
                        {/* Route Line */}
                        <Polyline
                            positions={v.path || []}
                            pathOptions={{
                                color: v.id === selectedId ? '#f97316' : '#22d3ee', // Orange if selected, else Cyan-400
                                weight: v.id === selectedId ? 3 : 1,
                                opacity: v.id === selectedId ? 1 : 0.4,
                                dashArray: '4, 4'
                            }}
                        />

                        {/* Vessel Marker */}
                        <Marker
                            position={[v.lat, v.lng]}
                            icon={vesselIcon(v.id === selectedId ? '#f97316' : '#22d3ee')}
                            eventHandlers={{ click: () => onSelect(v.id) }}
                        >
                            {/* Pulse Effect for Selected */}
                            {v.id === selectedId && (
                                <Circle
                                    center={[v.lat, v.lng]}
                                    radius={50000}
                                    pathOptions={{ color: '#f97316', fillColor: '#f97316', fillOpacity: 0.2, weight: 1 }}
                                />
                            )}
                        </Marker>
                    </div>
                ))}
            </MapContainer>

            {/* Vignette & Grain Overlay */}
            <div className="absolute inset-0 pointer-events-none z-[399] bg-[radial-gradient(circle_at_center,transparent_0%,#0A0F1F_100%)] opacity-60" />
            <div className="absolute inset-0 pointer-events-none z-[399] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 mix-blend-overlay" />
        </div>
    );
}
