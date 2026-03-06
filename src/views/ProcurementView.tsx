import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Upload, FileSpreadsheet, CheckCircle2, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function ProcurementView() {
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'success'>('idle');
    const [fileName, setFileName] = useState<string>("");
    const [optimizationResult, setOptimizationResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setFileName(file.name);
        setUploadStatus('uploading');
        setError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Step 1: Upload and Analyze
            setUploadStatus('processing');
            const response = await fetch('http://localhost:5000/api/optimize-procurement', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || "Optimization failed");
            }

            const data = await response.json();
            setOptimizationResult(data);
            setUploadStatus('success');

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to process file");
            setUploadStatus('idle');
        }
    };

    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Procurement Management</h2>
                <p className="text-slate-500 dark:text-white/60">Upload STEM data for AI-driven procurement planning and ETA prediction.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Upload Zone */}
                <GlassCard className="lg:col-span-1 p-6 border-slate-200 dark:border-white/10 h-fit">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Ingest Data</h3>

                    <div className="relative">
                        <input
                            type="file"
                            accept=".xlsx, .xls, .csv"
                            onChange={handleUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            disabled={uploadStatus === 'processing'}
                        />
                        <div
                            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer
                                ${uploadStatus === 'idle' ? 'border-slate-300 dark:border-white/20 hover:border-blue-500 dark:hover:border-blue-400 bg-slate-50 dark:bg-white/5' : ''}
                                ${uploadStatus === 'success' ? 'border-green-500/50 bg-green-500/5' : ''}
                            `}
                        >
                            <AnimatePresence mode="wait">
                                {uploadStatus === 'idle' && (
                                    <motion.div
                                        key="idle"
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        className="flex flex-col items-center"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 mb-4">
                                            <Upload size={24} />
                                        </div>
                                        <p className="font-medium text-slate-700 dark:text-white mb-1">Click to Upload STEM Data</p>
                                        <p className="text-xs text-slate-400">Supported: .xlsx, .csv</p>
                                        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                                    </motion.div>
                                )}

                                {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
                                    <motion.div
                                        key="processing"
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        className="flex flex-col items-center"
                                    >
                                        <div className="w-12 h-12 mb-4 relative">
                                            <RefreshCw size={48} className="text-blue-500 animate-spin opacity-20 absolute" />
                                            <div className="absolute inset-0 flex items-center justify-center font-bold text-xs text-blue-500">AI</div>
                                        </div>
                                        <p className="font-medium text-slate-700 dark:text-white mb-1">
                                            {uploadStatus === 'uploading' ? 'Uploading File...' : 'Running Optimizer...'}
                                        </p>
                                        <p className="text-xs text-slate-400">Please wait</p>
                                    </motion.div>
                                )}

                                {uploadStatus === 'success' && (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        className="flex flex-col items-center"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 mb-4">
                                            <CheckCircle2 size={24} />
                                        </div>
                                        <p className="font-medium text-slate-700 dark:text-white mb-1">Optimization Complete</p>
                                        <p className="text-xs text-slate-400">{fileName}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {uploadStatus === 'success' && optimizationResult && (
                        <div className="mt-6 space-y-3">
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                                <FileSpreadsheet size={18} className="text-green-500" />
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-slate-700 dark:text-white truncate">{fileName}</div>
                                    <div className="text-xs text-slate-400">{optimizationResult.vessel} - {optimizationResult.quantity} MT</div>
                                </div>
                            </div>
                            <button onClick={() => window.print()} className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors">
                                Export Logistics Plan
                            </button>
                        </div>
                    )}
                </GlassCard>

                {/* Data Preview / AI Insights */}
                <div className="lg:col-span-2 space-y-6">
                    {!optimizationResult ? (
                        <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-slate-50/50 dark:bg-white/5">
                            <FileSpreadsheet size={48} className="mb-4 opacity-20" />
                            <p>Upload STEM data to run Logistics Optimizer</p>
                            {error && <p className="text-red-500 mt-2">{error}</p>}
                        </div>
                    ) : (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            <GlassCard className="p-6 border-slate-200 dark:border-white/10 mb-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-slate-800 dark:text-white">Optimization Results</h3>
                                    <span className="text-xs font-mono text-green-500 bg-green-500/10 px-2 py-1 rounded">Optimal Solution Found</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5">
                                        <div className="text-sm text-slate-500 dark:text-white/40 mb-1">Total Logistics Cost</div>
                                        <div className="text-lg font-bold text-slate-800 dark:text-white">
                                            ₹{(optimizationResult.total_cost / 10000000).toFixed(2)} Cr
                                        </div>
                                    </div>
                                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5">
                                        <div className="text-sm text-slate-500 dark:text-white/40 mb-1">Vessel</div>
                                        <div className="text-lg font-bold text-blue-500 truncate" title={optimizationResult.vessel}>{optimizationResult.vessel}</div>
                                    </div>
                                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5">
                                        <div className="text-sm text-slate-500 dark:text-white/40 mb-1">Quantity</div>
                                        <div className="text-lg font-bold text-green-500">{optimizationResult.quantity.toLocaleString()} MT</div>
                                    </div>
                                </div>

                                <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-white/5">
                                    <div className="text-sm text-slate-500 dark:text-white/40 mb-2">Cost Breakdown</div>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        {Object.entries(optimizationResult.breakdown || {}).map(([key, val]: [string, any]) => (
                                            key !== 'total' && (
                                                <div key={key} className="flex justify-between">
                                                    <span className="text-slate-600 dark:text-slate-400 capitalize">{key.replace(/_/g, ' ')}</span>
                                                    <span className="font-mono">₹{Math.round(val / 100000).toLocaleString()} L</span>
                                                </div>
                                            )
                                        ))}
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-0 overflow-hidden border-slate-200 dark:border-white/10">
                                <div className="p-4 border-b border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-white/5">
                                    <h3 className="font-semibold text-slate-700 dark:text-white">Dispatch Plan (Port → Plant)</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600 dark:text-white/70">
                                        <thead className="text-xs uppercase bg-slate-50 dark:bg-black/20 text-slate-500 dark:text-white/40">
                                            <tr>
                                                <th className="px-6 py-3">Unload Port</th>
                                                <th className="px-6 py-3">Destination Plant</th>
                                                <th className="px-6 py-3">Quantity (MT)</th>
                                                <th className="px-6 py-3">Mode</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                            {optimizationResult.allocations.map((alloc: any, i: number) => (
                                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5">
                                                    <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">{alloc.port}</td>
                                                    <td className="px-6 py-3">{alloc.plant}</td>
                                                    <td className="px-6 py-3 font-mono">{alloc.quantity.toLocaleString()}</td>
                                                    <td className="px-6 py-3">
                                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-500">
                                                            RAIL
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </GlassCard>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
}
