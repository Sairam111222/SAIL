import { Sidebar } from "../components/Sidebar";
import { Bell, Search, Sun, Moon, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export function DashboardLayout() {
    const { logout } = useAuth();
    const [theme, setTheme] = useState<"dark" | "light">(() => {
        if (typeof window !== "undefined") {
            return localStorage.getItem("theme") as "dark" | "light" || "dark";
        }
        return "dark";
    });

    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove("light", "dark");
        root.classList.add(theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

    const getPageTitle = () => {
        const path = location.pathname;
        const title = path.split('/').pop() || 'Dashboard';
        return title.charAt(0).toUpperCase() + title.slice(1);
    };

    return (
        <div className={`min-h-screen bg-slate-50 dark:bg-black text-slate-800 dark:text-white transition-colors duration-500`}>
            {/* Background Overlays - Adapts to Theme */}
            <div className={`fixed inset-0 z-0 transition-opacity duration-700 ${theme === 'dark' ? 'opacity-100' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-[#020408]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px]" />
            </div>

            <div className={`fixed inset-0 z-0 transition-opacity duration-700 ${theme === 'light' ? 'opacity-100' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-slate-50/50" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000005_1px,transparent_1px),linear-gradient(to_bottom,#00000005_1px,transparent_1px)] bg-[size:24px_24px]" />
            </div>

            <div className="relative z-10 flex min-h-screen">
                <Sidebar />

                <main className="flex-1 ml-20 lg:ml-64 p-6 lg:p-10 transition-all duration-300">
                    <header className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-1">
                                {getPageTitle()}
                            </h1>
                            <p className="text-slate-500 dark:text-white/40 text-sm font-mono tracking-wide">SYSTEM: ONLINE | <span className="text-cyan-600 dark:text-cyan-400">V.2.0.4</span></p>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative hidden md:block group">
                                <Search className="absolute left-3 top-2.5 text-slate-400 dark:text-white/30 group-hover:text-cyan-500 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="bg-transparent border border-slate-200 dark:border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:border-cyan-500/50 dark:focus:border-cyan-500/50 w-64 transition-all hover:bg-white/40 dark:hover:bg-white/5"
                                />
                            </div>

                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-full border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-all"
                            >
                                {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                                    className={`relative p-2 rounded-full border transition-all ${isNotificationsOpen ? 'bg-cyan-50 dark:bg-white/10 border-cyan-200 dark:border-white/20 text-cyan-600 dark:text-white' : 'border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white'}`}
                                >
                                    <Bell size={20} />
                                    <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                                </button>

                                {isNotificationsOpen && (
                                    <div className="absolute right-0 top-full mt-4 w-80 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="p-3 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-slate-50 dark:bg-white/5">
                                            <span className="font-bold text-sm text-slate-800 dark:text-white">Notifications</span>
                                            <span className="text-xs text-blue-600 dark:text-neon-blue cursor-pointer">Mark all read</span>
                                        </div>
                                        <div className="max-h-[300px] overflow-y-auto">
                                            {[
                                                { id: 1, title: "Collision Warning", time: "2m ago", type: "critical" },
                                                { id: 2, title: "High Engine Temp", time: "15m ago", type: "warning" },
                                                { id: 3, title: "Docking Complete", time: "1h ago", type: "info" }
                                            ].map((n) => (
                                                <div key={n.id} className="p-3 border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer flex gap-3">
                                                    <div className={`mt-1 w-2 h-2 rounded-full ${n.type === 'critical' ? 'bg-red-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-800 dark:text-white">{n.title}</p>
                                                        <p className="text-xs text-slate-500 dark:text-white/50">{n.time}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="p-2 bg-slate-50 dark:bg-white/5 border-t border-slate-200 dark:border-white/10">
                                            <button
                                                onClick={() => {
                                                    navigate('/app/alerts');
                                                    setIsNotificationsOpen(false);
                                                }}
                                                className="w-full py-2 rounded-lg bg-blue-600 dark:bg-neon-blue text-white dark:text-black font-bold text-xs hover:opacity-90 transition-opacity"
                                            >
                                                View All Alerts
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={logout}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all text-sm font-medium"
                            >
                                <LogOut size={16} />
                                <span className="hidden sm:inline">Sign Out</span>
                            </button>
                        </div>
                    </header>

                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Outlet />
                    </div>

                </main>
            </div>
        </div>
    );
}
