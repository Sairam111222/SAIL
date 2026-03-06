import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function UnauthorizedView() {
    const { logout } = useAuth();
    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-6 animate-pulse">
                <AlertTriangle size={32} />
            </div>
            <h1 className="text-3xl font-bold mb-2">Access Denied</h1>
            <p className="text-slate-400 mb-8 max-w-md text-center">
                Your clearance level does not permit access to this sector. Please contact your system administrator.
            </p>
            <div className="flex gap-4">
                <Link to="/app">
                    <button className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg font-medium flex items-center gap-2 transition-colors">
                        <ArrowLeft size={18} />
                        Return to Dashboard
                    </button>
                </Link>
                <button
                    onClick={logout}
                    className="px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-500 rounded-lg font-medium flex items-center gap-2 transition-colors"
                >
                    <LogOut size={18} />
                    Sign Out
                </button>
            </div>
        </div>
    );
}
