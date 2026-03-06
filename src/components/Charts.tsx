import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { GlassCard } from "./GlassCard";

const defaultTrendData = [
    { time: "00:00", value: 30 },
    { time: "04:00", value: 45 },
    { time: "08:00", value: 35 },
    { time: "12:00", value: 60 },
    { time: "16:00", value: 50 },
    { time: "20:00", value: 75 },
    { time: "24:00", value: 65 },
];

const defaultBarData = [
    { category: "Dock A", value: 85 },
    { category: "Dock B", value: 45 },
    { category: "Dock C", value: 92 },
    { category: "Dock D", value: 30 },
];

interface ChartProps {
    title: string;
    data?: any[];
    color?: string;
    dataKey?: string;
}

export function AreaTrend({ title, data = defaultTrendData, color = "#00f3ff", dataKey = "value" }: ChartProps) {
    return (
        <GlassCard className="p-6 h-[300px] flex flex-col border-slate-200 dark:border-white/10">
            <h3 className="text-slate-600 dark:text-white/60 text-sm font-medium mb-4 uppercase tracking-wider">{title}</h3>
            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="time" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: '12px', color: '#fff' }}
                            itemStyle={{ color: color }}
                        />
                        <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fillOpacity={1} fill={`url(#gradient-${title})`} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </GlassCard>
    );
}

export function BarMetric({ title, data = defaultBarData, color = "#8b5cf6", dataKey = "value" }: ChartProps) {
    return (
        <GlassCard className="p-6 h-[300px] flex flex-col border-slate-200 dark:border-white/10">
            <h3 className="text-slate-600 dark:text-white/60 text-sm font-medium mb-4 uppercase tracking-wider">{title}</h3>
            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <XAxis dataKey="category" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: '12px', color: '#fff' }}
                        />
                        <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </GlassCard>
    );
}
