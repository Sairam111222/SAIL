import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Globe, Zap } from "lucide-react";
import { GlassCard } from "../components/GlassCard";

export function LandingView() {
    return (
        <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/80 to-black" />

            {/* Navbar */}
            <nav className="relative z-10 px-8 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain brightness-200" />
                    <span className="font-bold text-xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">NEXUS</span>
                </div>
                <div className="flex gap-6">
                    <button className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Features</button>
                    <button className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Enterprise</button>
                    <button className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Contact</button>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="flex-1 relative z-10 flex flex-col items-center justify-center text-center px-4 max-w-5xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                        System V.2.0.4 Online
                    </div>
                </motion.div>

                <motion.h1
                    className="text-5xl md:text-7xl font-bold tracking-tight mb-8"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    <span className="block text-slate-300">Next Gen</span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-300">Maritime Intelligence</span>
                </motion.h1>

                <motion.p
                    className="text-lg md:text-xl text-slate-400 max-w-2xl mb-12 leading-relaxed"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                >
                    Orchestrate your fleet with military-grade precision. Real-time telemetry, AI-driven route optimization, and predictive analytics in one unified glass interface.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="flex flex-col sm:flex-row gap-4"
                >
                    <Link to="/app">
                        <button className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-500/25 group">
                            Enter Dashboard <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </Link>
                    <button className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-bold text-lg transition-all backdrop-blur-md">
                        View Documentation
                    </button>
                </motion.div>

                {/* Features Grid */}
                <motion.div
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 w-full text-left"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                >
                    <GlassCard className="p-6 border-white/10 bg-black/20">
                        <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
                            <Globe size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Global Tracking</h3>
                        <p className="text-sm text-slate-400">Satellite-linked real-time positioning with sub-second latency.</p>
                    </GlassCard>
                    <GlassCard className="p-6 border-white/10 bg-black/20">
                        <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
                            <Zap size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">AI Optimization</h3>
                        <p className="text-sm text-slate-400">Reduce cargo lag by up to 24% with our neural routing engine.</p>
                    </GlassCard>
                    <GlassCard className="p-6 border-white/10 bg-black/20">
                        <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 mb-4">
                            <ShieldCheck size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Secure Comms</h3>
                        <p className="text-sm text-slate-400">End-to-end encrypted fleet communication channels.</p>
                    </GlassCard>
                </motion.div>
            </main>
        </div>
    );
}
