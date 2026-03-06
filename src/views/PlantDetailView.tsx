import { useParams, Link } from "react-router-dom";
import { GlassCard } from "../components/GlassCard";
import { ArrowLeft, Calendar, Download, TrendingUp, AlertTriangle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";

interface PredictionResult {
    plant: string;
    material: string;
    total_15_day: number;
    daily_predictions: { date: string; value: number }[];
    current_stock?: number;
    days_of_cover?: number;
    total_capacity?: number;
}

export function PlantDetailView() {
    const { plantId } = useParams();
    const [loading, setLoading] = useState(true);
    const [predictions, setPredictions] = useState<PredictionResult[]>([]);
    const [selectedMaterial, setSelectedMaterial] = useState<string>("Coking Coal Mid-Vol");
    const [error, setError] = useState<string | null>(null);

    // Capitalize first letter
    const plantName = plantId ? plantId.charAt(0).toUpperCase() + plantId.slice(1) : "Unknown Plant";

    useEffect(() => {
        const fetchPredictions = async () => {
            if (!plantId) return;

            try {
                setLoading(true);
                // Assuming the python backend is running on port 5000
                const response = await fetch(`http://localhost:5000/predict/${plantId}`);

                if (!response.ok) {
                    throw new Error("Failed to fetch predictions");
                }

                const data = await response.json();
                if (data.predictions) {
                    setPredictions(data.predictions);
                    // Set default material if available
                    if (data.predictions.length > 0) {
                        setSelectedMaterial(data.predictions[0].material);
                    }
                }
            } catch (err) {
                console.error(err);
                setError("Unable to load demand forecasts. Ensure the prediction service is running.");
            } finally {
                setLoading(false);
            }
        };

        fetchPredictions();
    }, [plantId]);

    const activePrediction = predictions.find(p => p.material === selectedMaterial);

    const [sendingAlert, setSendingAlert] = useState(false);

    const handleSimulateAlert = async () => {
        try {
            setSendingAlert(true);
            const response = await fetch('http://localhost:5000/test-email-alert', {
                method: 'POST'
            });
            const data = await response.json();

            if (response.ok) {
                alert("Validation Email Sent Successfully! Please check your inbox.");
            } else {
                alert("Failed to send validation email: " + (data.error || "Unknown error"));
            }
        } catch (e) {
            alert("Error connecting to server.");
        } finally {
            setSendingAlert(false);
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <Link to="/app/plant-status" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:text-white/60 dark:hover:text-white transition-colors mb-4">
                        <ArrowLeft size={20} />
                        Back to Overview
                    </Link>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{plantName} Steel Plant</h2>
                    <p className="text-slate-500 dark:text-white/60">AI-Powered Demand Forecasting & Analysis</p>
                </div>

                <div className="flex gap-4">
                    <GlassCard className="px-4 py-2 flex items-center gap-3">
                        <Calendar size={18} className="text-blue-500" />
                        <span className="text-slate-700 dark:text-white font-medium">Next 15 Days Forecast</span>
                    </GlassCard>

                    <button
                        onClick={handleSimulateAlert}
                        disabled={sendingAlert}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                        {sendingAlert ? <Loader2 size={18} className="animate-spin" /> : <AlertTriangle size={18} />}
                        {sendingAlert ? "Sending..." : "Simulate Alert"}
                    </button>

                    <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2">
                        <Download size={18} />
                        Export Report
                    </button>
                </div>
            </header>

            {loading ? (
                <div className="h-64 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                    <span className="ml-3 text-slate-500">Running prediction models...</span>
                </div>
            ) : error ? (
                <GlassCard className="p-8 border-red-500/20 bg-red-500/5">
                    <div className="flex items-center gap-3 text-red-500 mb-2">
                        <AlertTriangle size={24} />
                        <h3 className="text-lg font-bold">Prediction Error</h3>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{error}</p>
                </GlassCard>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Chart Section */}
                    <GlassCard className="col-span-2 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Demand Forecast</h3>

                            {/* Material Selector */}
                            <div className="flex bg-slate-100 dark:bg-white/5 rounded-lg p-1">
                                {predictions.map((p) => (
                                    <button
                                        key={p.material}
                                        onClick={() => setSelectedMaterial(p.material)}
                                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${selectedMaterial === p.material
                                            ? "bg-white dark:bg-white/10 shadow-sm text-slate-900 dark:text-white"
                                            : "text-slate-500 hover:text-slate-700 dark:text-white/40 dark:hover:text-white/80"
                                            }`}
                                    >
                                        {p.material.replace("Coking Coal ", "")}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {activePrediction ? (
                            <div
                                className="bg-[#09090b] dark:bg-black rounded-xl border border-zinc-800"
                                style={{ width: '100%', height: 350 }}
                            >
                                <ResponsiveContainer width="100%" height="100%" debounce={50} minWidth={0}>
                                    <LineChart
                                        data={activePrediction.daily_predictions}
                                        margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} opacity={0.5} />
                                        <XAxis
                                            dataKey="date"
                                            tickFormatter={(val) => val.slice(8)}
                                            stroke="#71717a"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            dy={10}
                                        />
                                        <YAxis
                                            stroke="#71717a"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            domain={['auto', 'auto']}
                                            width={40}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#18181b',
                                                borderRadius: '8px',
                                                border: '1px solid #27272a',
                                                color: '#fff'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: '#a1a1aa', marginBottom: '0.25rem' }}
                                            cursor={{ stroke: '#3f3f46', strokeWidth: 1 }}
                                        />
                                        <ReferenceLine
                                            y={activePrediction.total_15_day / 15}
                                            stroke="#fbbf24"
                                            strokeDasharray="4 4"
                                            label={{ position: 'insideTopRight', value: 'Avg', fill: '#fbbf24', fontSize: 10, offset: 10 }}
                                            strokeOpacity={0.5}
                                        />
                                        <Line
                                            type="stepAfter"
                                            dataKey="value"
                                            name="Predicted"
                                            stroke="#ef4444"
                                            strokeWidth={2}
                                            dot={false}
                                            activeDot={{ r: 4, fill: '#ef4444', stroke: '#fff', strokeWidth: 2 }}
                                            animationDuration={1000}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[350px] flex items-center justify-center text-slate-400">
                                Select a material to view forecast
                            </div>
                        )}
                    </GlassCard>

                    {/* Metrics Sidebar */}
                    <div className="space-y-6">
                        <GlassCard className="p-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                                <TrendingUp className="text-blue-500" size={20} />
                                15-Day Outlook
                            </h3>
                            <div className="space-y-6">
                                <div>
                                    <div className="text-sm text-slate-500 dark:text-white/40 mb-1">Total Predicted Demand</div>
                                    <div className="text-3xl font-bold text-slate-800 dark:text-white">
                                        {(activePrediction?.total_15_day || 0).toLocaleString()} <span className="text-lg text-slate-400 font-normal">kT</span>
                                    </div>
                                    <div className="text-xs text-slate-400 mt-1">For {selectedMaterial}</div>
                                </div>

                                <div className="h-px bg-slate-200 dark:bg-white/10" />

                                <div>
                                    <div className="text-sm text-slate-500 dark:text-white/40 mb-1">Daily Average</div>
                                    <div className="text-2xl font-bold text-slate-800 dark:text-white">
                                        {activePrediction ? Math.round(activePrediction.total_15_day / 15).toLocaleString() : 0} <span className="text-sm text-slate-400 font-normal">kT/day</span>
                                    </div>
                                </div>

                                <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-lg border border-amber-100 dark:border-amber-500/20">
                                    <div className="flex items-start gap-2">
                                        <AlertTriangle size={16} className="text-amber-600 dark:text-amber-500 mt-0.5 shrink-0" />
                                        <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                                            Predicted demand spike detected on <strong>{activePrediction && activePrediction.daily_predictions.length > 0 ? activePrediction.daily_predictions.reduce((a, b) => a.value > b.value ? a : b).date : "N/A"}</strong>. Ensure stock levels are sufficient.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </GlassCard>

                        <GlassCard className="p-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Stock Status (Total Capacity)</h3>
                            <div className="space-y-4">
                                {predictions.map((p) => (
                                    <div key={p.material} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-white/10 last:border-0">
                                        <span className="text-slate-600 dark:text-white/80 font-medium">{p.material}</span>
                                        <span className="font-bold text-slate-800 dark:text-white">
                                            {p.total_capacity ? p.total_capacity.toLocaleString() : "N/A"} <span className="text-xs text-slate-400 font-normal">MT</span>
                                        </span>
                                    </div>
                                ))}
                                {predictions.length === 0 && (
                                    <div className="text-slate-400 text-center text-sm">No material data available</div>
                                )}
                            </div>
                        </GlassCard>
                    </div>
                </div>
            )}
        </div>
    );
}
