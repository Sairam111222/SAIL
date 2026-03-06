import { clsx } from "clsx";

export type StatusType = "operational" | "congested" | "critical" | "maintenance";

interface StatusBadgeProps {
    status: StatusType;
    label?: string;
    className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
    const styles = {
        operational: "bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.2)]",
        congested: "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]",
        critical: "bg-neon-magenta/10 text-neon-magenta border-neon-magenta/20 shadow-[0_0_10px_rgba(236,72,153,0.2)]",
        maintenance: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.2)]"
    };

    return (
        <div className={clsx(
            "inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-mono font-bold uppercase tracking-wider backdrop-blur-md",
            styles[status],
            className
        )}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            {label || status}
        </div>
    );
}
