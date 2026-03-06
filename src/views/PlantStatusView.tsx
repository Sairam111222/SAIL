import React from 'react';
import { GlassCard } from "../components/GlassCard";
import { AreaTrend, BarMetric } from "../components/Charts";
import { Link } from "react-router-dom";
import { Factory, TrendingUp, AlertTriangle } from "lucide-react";

const PLANT_DATA = [
    {
        id: "bokaro",
        name: "Bokaro Steel Plant",
        location: "Jharkhand",
        status: "Operational",
        efficiency: 92,
        output: "42.5 kT",
        color: "blue",
        trendData: [
            { time: "Mon", value: 30 }, { time: "Tue", value: 45 }, { time: "Wed", value: 35 },
            { time: "Thu", value: 60 }, { time: "Fri", value: 50 }, { time: "Sat", value: 75 }, { time: "Sun", value: 90 }
        ]
    },
    {
        id: "iisco",
        name: "IISCO Burnpur",
        location: "West Bengal",
        status: "Operational",
        efficiency: 78,
        output: "28.3 kT",
        color: "magenta",
        trendData: [
            { time: "Mon", value: 50 }, { time: "Tue", value: 55 }, { time: "Wed", value: 45 },
            { time: "Thu", value: 40 }, { time: "Fri", value: 35 }, { time: "Sat", value: 45 }, { time: "Sun", value: 48 }
        ]
    },
    {
        id: "durgapur",
        name: "Durgapur Steel Plant",
        location: "West Bengal",
        status: "Operational",
        efficiency: 88,
        output: "35.1 kT",
        color: "teal",
        trendData: [
            { time: "Mon", value: 60 }, { time: "Tue", value: 65 }, { time: "Wed", value: 70 },
            { time: "Thu", value: 68 }, { time: "Fri", value: 72 }, { time: "Sat", value: 80 }, { time: "Sun", value: 85 }
        ]
    },
    {
        id: "rourkela",
        name: "Rourkela Steel Plant",
        location: "Odisha",
        status: "Operational",
        efficiency: 95,
        output: "51.2 kT",
        color: "violet",
        trendData: [
            { time: "Mon", value: 80 }, { time: "Tue", value: 82 }, { time: "Wed", value: 85 },
            { time: "Thu", value: 90 }, { time: "Fri", value: 88 }, { time: "Sat", value: 92 }, { time: "Sun", value: 95 }
        ]
    },
    {
        id: "bhilai",
        name: "Bhilai Steel Plant",
        location: "Chhattisgarh",
        status: "Operational",
        efficiency: 91,
        output: "64.8 kT",
        color: "blue",
        trendData: [
            { time: "Mon", value: 70 }, { time: "Tue", value: 75 }, { time: "Wed", value: 72 },
            { time: "Thu", value: 78 }, { time: "Fri", value: 85 }, { time: "Sat", value: 82 }, { time: "Sun", value: 88 }
        ]
    }
];

export function PlantStatusView() {
    const [plants, setPlants] = React.useState(PLANT_DATA);

    React.useEffect(() => {
        const fetchPredictions = async () => {
            const updatedPlants = await Promise.all(plants.map(async (plant) => {
                try {
                    const response = await fetch(`http://localhost:5000/predict/${plant.id}`);
                    if (!response.ok) return plant;

                    const data = await response.json();
                    if (!data.predictions || !Array.isArray(data.predictions)) return plant;

                    // Aggregate predictions by date across all materials
                    const dailyTotals: Record<string, number> = {};

                    data.predictions.forEach((materialPred: any) => {
                        materialPred.daily_predictions.forEach((day: any) => {
                            dailyTotals[day.date] = (dailyTotals[day.date] || 0) + day.value;
                        });
                    });

                    // Format for Chart (Sort by date and take first 7 days for trend)
                    const trendData = Object.entries(dailyTotals)
                        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
                        .slice(0, 7)
                        .map(([dateStr, value]) => {
                            const date = new Date(dateStr);
                            return {
                                time: date.toLocaleDateString('en-US', { weekday: 'short' }),
                                value: Math.round(value)
                            };
                        });

                    if (trendData.length > 0) {
                        return { ...plant, trendData };
                    }
                    return plant;
                } catch (error) {
                    console.error(`Error fetching prediction for ${plant.name}:`, error);
                    return plant;
                }
            }));

            setPlants(updatedPlants);
        };

        fetchPredictions();
    }, []);

    return (
        <div className="space-y-8">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Plant Status Overview</h2>
                <p className="text-slate-500 dark:text-white/60">Real-time performance metrics across all 5 integrated steel plants.</p>
            </header>

            <div className="grid grid-cols-1 gap-8">
                {plants.map((plant) => (
                    <Link key={plant.id} to={`/app/plant/${plant.id}`}>
                        <GlassCard className="p-6 border-slate-200 dark:border-white/10 hover:border-blue-500/50 transition-colors cursor-pointer group">
                            <div className="flex flex-col lg:flex-row gap-8">
                                {/* Plant Header Info */}
                                <div className="lg:w-1/3 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className={`p-2 rounded-lg bg-${plant.color}-500/10 text-${plant.color}-500 group-hover:bg-${plant.color}-500/20 transition-colors`}>
                                                <Factory size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-800 dark:text-white group-hover:text-blue-400 transition-colors">{plant.name}</h3>
                                                <p className="text-sm text-slate-500 dark:text-white/40">{plant.location}</p>
                                            </div>
                                        </div>

                                        <div className="mt-6 space-y-4">
                                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                                                <div className="text-sm text-slate-500 dark:text-white/40 mb-1">Current Output</div>
                                                <div className="text-2xl font-bold text-slate-800 dark:text-white">{plant.output}</div>
                                            </div>
                                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                                                <div className="text-sm text-slate-500 dark:text-white/40 mb-1">Efficiency</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-2xl font-bold text-slate-800 dark:text-white">{plant.efficiency}%</div>
                                                    <TrendingUp size={16} className="text-green-500" />
                                                </div>
                                                {/* Progress Bar */}
                                                <div className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full mt-3 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full bg-${plant.color}-500`}
                                                        style={{ width: `${plant.efficiency}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex items-center gap-2 text-sm font-medium">
                                        <span className={`px-3 py-1 rounded-full border ${plant.status === 'Operational' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                                            {plant.status}
                                        </span>
                                        {plant.status !== 'Operational' && (
                                            <span className="flex items-center gap-1 text-amber-500">
                                                <AlertTriangle size={14} /> Maintenance
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Charts Section */}
                                <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <AreaTrend title="Production Trend (Predicted Demand)" data={plant.trendData} color={plant.color === 'magenta' ? '#d946ef' : plant.color === 'teal' ? '#14b8a6' : plant.color === 'violet' ? '#8b5cf6' : '#3b82f6'} />
                                    <BarMetric title="Resource Usage" />
                                </div>
                            </div>
                        </GlassCard>
                    </Link>
                ))}
            </div>
        </div>
    );
}
