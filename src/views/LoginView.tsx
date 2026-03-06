import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { motion } from 'framer-motion';

export function LoginView() {
    const [email, setEmail] = useState('');
    // Password field is visual only as per current logic (role lookup only), 
    // but good for UX. The user only mentioned role table.
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, isLoading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Simple basic validation
        if (!email) {
            setError('Email is required');
            return;
        }

        const { success, error: loginError } = await login(email);
        if (success) {
            // Get role directly from storage since state update might be async
            const role = localStorage.getItem('user_role');
            if (role === 'plant') {
                navigate('/app/plant-status');
            } else if (role === 'port') {
                navigate('/app/port-operations');
            } else if (role === 'railway') {
                navigate('/app/rail-operations');
            } else {
                navigate('/app');
            }
        } else {
            setError(loginError || 'Failed to login');
        }
    };

    return (
        <div className="min-h-screen bg-black text-white relative flex items-center justify-center overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/80 to-black" />

            <div className="relative z-10 w-full max-w-md px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="flex justify-center mb-8">
                        <img src="/logo.png" alt="Logo" className="w-16 h-16 object-contain" />
                    </div>

                    <GlassCard className="p-8 border-white/10 backdrop-blur-xl">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">Welcome Back</h2>
                            <p className="text-slate-400 text-sm mt-2">Enter your credentials to access the command center</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-4">
                                <div className="group">
                                    <label className="block text-xs font-medium text-slate-400 mb-1 ml-1 uppercase tracking-wider">Email ID</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-400 transition-colors">
                                            <User size={18} />
                                        </div>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="block w-full pl-10 pr-3 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 text-white placeholder-slate-500 transition-all outline-none"
                                            placeholder="admin@sail.com"
                                        />
                                    </div>
                                </div>

                                <div className="group">
                                    <label className="block text-xs font-medium text-slate-400 mb-1 ml-1 uppercase tracking-wider">Password</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-400 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="block w-full pl-10 pr-3 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 text-white placeholder-slate-500 transition-all outline-none"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                            >
                                {isLoading ? 'Authenticating...' : (
                                    <>
                                        Access System <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-slate-500">
                            <ShieldCheck size={14} />
                            <span>Secured by SAIL Enterprise Security</span>
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </div>
    );
}
