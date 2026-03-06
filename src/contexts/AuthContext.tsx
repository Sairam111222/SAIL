import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
    user: string | null;
    role: string | null;
    login: (email: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<string | null>(localStorage.getItem('user_email'));
    const [role, setRole] = useState<string | null>(localStorage.getItem('user_role'));
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Optional: Validate session on mount if needed, 
        // but we are relying on simple localStorage for this "mock" auth flow 
        // backed by real DB role lookup.
    }, []);

    const login = async (email: string) => {
        setIsLoading(true);
        try {
            // Query the 'profiles' table for the role
            const { data, error } = await supabase
                .from('profiles')
                .select('role')
                .eq('username', email) // Assuming 'username' column stores the email based on user image
                .single();

            if (error) throw error;

            if (data) {
                setUser(email);
                setRole(data.role);
                localStorage.setItem('user_email', email);
                localStorage.setItem('user_role', data.role);
                return { success: true };
            } else {
                return { success: false, error: 'User not found' };
            }
        } catch (err: any) {
            console.error('Login error:', err);
            return { success: false, error: err.message || 'Login failed' };
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        setRole(null);
        localStorage.removeItem('user_email');
        localStorage.removeItem('user_role');
        navigate('/login');
    };

    return (
        <AuthContext.Provider value={{ user, role, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
