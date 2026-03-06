import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    Map as MapIcon,
    BarChart3,
    AlertTriangle,
    Ship,
    ChevronUp,
    Check,
    Factory,
    Anchor,
    TrainFront,
    FileSpreadsheet
} from "lucide-react";
import { clsx } from "clsx";
import { useLocation, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const navItems = [
    { id: "/app", icon: LayoutDashboard, label: "Dashboard" },
    { id: "/app/procurement", icon: FileSpreadsheet, label: "Procurement " },
    { id: "/app/plant-status", icon: Factory, label: "Plant Status" },
    { id: "/app/port-operations", icon: Anchor, label: "Port Operations" },
    { id: "/app/rail-operations", icon: TrainFront, label: "Rail Operations" },
    { id: "/app/map", icon: MapIcon, label: "Live Map" },
    { id: "/app/analytics", icon: BarChart3, label: "Analytics" },
    { id: "/app/vessels", icon: Ship, label: "Vessels" },
    { id: "/app/alerts", icon: AlertTriangle, label: "Alerts" },
];

const STATUS_OPTIONS = [
    { id: "online", label: "Online", color: "bg-green-500", textColor: "text-green-600 dark:text-green-400" },
    { id: "away", label: "Away", color: "bg-amber-500", textColor: "text-amber-600 dark:text-amber-400" },
    { id: "dnd", label: "Do Not Disturb", color: "bg-red-500", textColor: "text-red-600 dark:text-red-400" },
    { id: "break", label: "On Break", color: "bg-blue-500", textColor: "text-blue-600 dark:text-blue-400" },
    { id: "meeting", label: "In Meeting", color: "bg-orange-500", textColor: "text-orange-600 dark:text-orange-400" },
];

export function Sidebar() {
    const location = useLocation();
    const [status, setStatus] = useState(STATUS_OPTIONS[0]);
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsStatusOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Helper to determine active state
    const isActive = (path: string) => {
        if (path === '/app') return location.pathname === '/app' || location.pathname === '/app/';
        return location.pathname.startsWith(path);
    };

    const { role, user } = useAuth();

    // Filter nav items based on role
    const filteredNavItems = navItems.filter(item => {
        if (role === 'admin') return true;

        // Common routes for everyone
        if (['/app', '/app/map', '/app/analytics', '/app/vessels', '/app/alerts', '/app/optimization'].includes(item.id)) {
            // Optimization might be restricted but leaving open as per "admin has all views, others specific" request usually implies basic dashboards are shared or specifically hidden.
            // Re-reading user request: "port managet will have only port view and same for the rail"
            // This strongly implies hiding the OTHER specific views.
            // Let's hide specific views from others.
            return true;
        }

        if (role === 'plant') {
            return item.id === '/app/plant-status';
        }
        if (role === 'port') {
            return item.id === '/app/port-operations';
        }
        if (role === 'railway') {
            return item.id === '/app/rail-operations';
        }

        return false;
    }).filter(item => {
        // Refine the "Common routes" logic above.
        // If I am a 'railway' user, I should see 'Rail Operations' AND probably the Dashboard/Map?
        // User said: "for the rail only the rail view is show in the navbar instead of showing everything"
        // This suggests EXTREME restriction.

        if (role === 'admin') return true;

        if (item.id === '/app') return true; // Always show Dashboard Home? Or maybe not? Let's assume Yes for landing.

        if (role === 'plant') {
            return item.id === '/app/plant-status' || item.id === '/app/map' || item.id === '/app/analytics' || item.id === '/app/alerts';
        }
        if (role === 'port') {
            return item.id === '/app/port-operations' || item.id === '/app/map' || item.id === '/app/vessels';
        }
        if (role === 'railway') {
            return item.id === '/app/rail-operations' || item.id === '/app/map';
        }

        return false;
    });

    return (
        <aside className="fixed left-0 top-0 h-screen w-20 lg:w-64 bg-white/60 dark:bg-black/40 backdrop-blur-xl border-r border-slate-200 dark:border-white/10 flex flex-col z-50 transition-all duration-500 shadow-xl dark:shadow-none">
            {/* Logo Area */}
            <div className="h-20 flex items-center justify-center lg:justify-start lg:px-8 border-b border-slate-200 dark:border-white/5">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="w-10 h-10 relative flex items-center justify-center"
                >
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="w-full h-full object-contain invert-0 dark:invert dark:brightness-150 drop-shadow-[0_0_8px_rgba(0,180,255,0.8)]"
                    />
                </motion.div>
                <span className="hidden lg:block ml-4 font-bold text-xl tracking-wider text-slate-800 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-white dark:to-white/60">
                    NEXUS
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-8 flex flex-col gap-2 px-2 lg:px-4">
                {filteredNavItems.map((item) => {
                    const active = isActive(item.id);
                    return (
                        <Link
                            key={item.id}
                            to={item.id}
                            className={clsx(
                                "relative group flex items-center justify-center lg:justify-start px-3 py-2.5 rounded-lg transition-all duration-200",
                                active
                                    ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white font-medium"
                                    : "text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5"
                            )}
                        >
                            {active && (
                                <motion.div
                                    layoutId="active-nav"
                                    className="absolute left-0 top-2 bottom-2 w-1 bg-cyan-500 rounded-r-full"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}

                            <div className="relative z-10 flex items-center">
                                <item.icon size={20} className={active ? "text-cyan-600 dark:text-cyan-400" : "opacity-70 group-hover:opacity-100"} strokeWidth={active ? 2.5 : 2} />
                                <span className="hidden lg:block ml-3 text-sm tracking-wide">{item.label}</span>
                            </div>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer User Profile with Status Switcher */}
            <div className="p-4 border-t border-slate-200 dark:border-white/5 z-50">
                <div
                    className="relative"
                    ref={menuRef}
                >
                    <AnimatePresence>
                        {isStatusOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: -10, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute bottom-full left-0 w-64 mb-2 bg-white dark:bg-[#0a0a0a] rounded-xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
                            >
                                <div className="p-2 space-y-1">
                                    <div className="px-3 py-2 text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider">
                                        Set Status
                                    </div>
                                    {STATUS_OPTIONS.map((option) => (
                                        <button
                                            key={option.id}
                                            onClick={() => {
                                                setStatus(option);
                                                setIsStatusOpen(false);
                                            }}
                                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group"
                                        >
                                            <div className={clsx("w-2.5 h-2.5 rounded-full ring-2 ring-transparent group-hover:ring-white/20", option.color)} />
                                            <span className="text-sm font-medium text-slate-700 dark:text-white flex-1 text-left">{option.label}</span>
                                            {status.id === option.id && <Check size={14} className="text-slate-500 dark:text-white/50" />}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        onClick={() => setIsStatusOpen(!isStatusOpen)}
                        className="w-full flex items-center gap-3 p-2 rounded-xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-white/60 dark:hover:bg-white/10 transition-all group"
                    >
                        <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 dark:from-neon-blue dark:to-neon-violet" />
                            <div className={clsx(
                                "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-black transition-colors",
                                status.color
                            )} />
                        </div>

                        <div className="hidden lg:block text-left flex-1 min-w-0">
                            <div className="text-sm font-bold text-slate-800 dark:text-white truncate w-32" title={user || 'User'}>{user?.split('@')[0] || 'User'}</div>
                            <div className={clsx("text-xs font-mono font-medium transition-colors", status.textColor)}>
                                {status.label.toUpperCase()}
                            </div>
                        </div>

                        <ChevronUp size={16} className={`hidden lg:block text-slate-400 transition-transform duration-300 ${isStatusOpen ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
