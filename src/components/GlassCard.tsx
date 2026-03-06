import React from "react";
import { twMerge } from "tailwind-merge";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "neon" | "minimal" | "high-blur";
}

export function GlassCard({
    children,
    className,
    variant = "default",
    ...props
}: GlassCardProps) {
    const baseStyles = "rounded-2xl transition-all duration-300 backdrop-blur-md border";

    const variants = {
        default: "bg-white/80 border-slate-200/50 shadow-sm dark:bg-[#0a0a0a]/80 dark:border-white/[0.05] dark:shadow-xl backdrop-blur-xl hover:bg-white/90 dark:hover:bg-[#0a0a0a]/90 transition-all",
        neon: "bg-white/90 border-cyan-500/20 dark:bg-cyan-950/10 dark:border-cyan-500/20 shadow-lg dark:shadow-cyan-500/5 hover:shadow-cyan-500/10 hover:border-cyan-500/30",
        minimal: "bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors",
        "high-blur": "bg-white/90 backdrop-blur-3xl border-slate-200/60 dark:bg-[#121212]/90 dark:border-white/5 shadow-lg",
    };

    return (
        <div
            className={twMerge(baseStyles, variants[variant], className)}
            {...props}
        >
            {children}
        </div>
    );
}
