import { motion } from "framer-motion";

export function LoadingScreen({ onComplete }: { onComplete?: () => void }) {
    return (
        <div className="fixed inset-0 z-[9999] bg-[#050b14] flex flex-col items-center justify-center cursor-pointer" onClick={onComplete}>
            <div className="relative">
                {/* Pulse Effect */}
                <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full animate-pulse" />

                {/* Logo Animation */}
                <motion.img
                    src="/logo.png"
                    alt="Loading..."
                    className="w-32 h-32 relative z-10 object-contain drop-shadow-[0_0_15px_rgba(0,243,255,0.5)]"
                    animate={{
                        scale: [1, 1.1, 1],
                        opacity: [0.8, 1, 0.8]
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />
            </div>

            <div className="mt-8 flex flex-col items-center gap-2">
                <div className="h-1 w-48 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-blue-500 dark:bg-neon-blue"
                        animate={{ x: [-192, 192] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    />
                </div>
                <p className="text-blue-500/60 font-mono text-xs tracking-widest uppercase">Initializing System</p>
            </div>
        </div>
    );
}
