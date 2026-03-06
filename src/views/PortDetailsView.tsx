import { useParams, useNavigate } from "react-router-dom";
import { BerthGrid } from "../components/BerthGrid";
import { ArrowLeft } from "lucide-react";

export function PortDetailsView() {
    const { portId } = useParams();
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:text-white/60 dark:hover:text-white transition-colors"
            >
                <ArrowLeft size={20} />
                <span>Back to Ports</span>
            </button>

            <header className="mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Port Details</h2>
                <p className="text-slate-500 dark:text-white/60">Real-time berth status for this port.</p>
            </header>

            {portId && <BerthGrid portId={portId} isEditable={false} />}
        </div>
    );
}
