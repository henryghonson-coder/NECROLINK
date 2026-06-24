import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setAuthToken } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        try {
            const { data } = await api.get('/auth/me');
            setUser(data.user || null);
            return data.user;
        } catch (e) {
            setUser(null);
            return null;
        }
    }, []);

    useEffect(() => {
        // If returning from Google OAuth callback, AuthCallback handles it.
        if (typeof window !== 'undefined' && window.location.hash?.includes('session_id=')) {
            setLoading(false);
            return;
        }
        refresh().finally(() => setLoading(false));
    }, [refresh]);

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
    };

    const register = async (email, username, password) => {
        const { data } = await api.post('/auth/register', { email, username, password });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (_) {}
        setAuthToken(null);
        setUser(null);
    };

    const completeGoogleAuth = async (sessionId) => {
        const { data } = await api.post('/auth/google', { session_id: sessionId });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
    };

    const has = (perm) => {
        if (!user) return false;
        if (user.role === 'owner') return true;
        return (user.permissions || []).includes(perm);
    };

    const roleAtLeast = (target) => {
        const order = ['recruit', 'member', 'moderator', 'admin', 'leader', 'owner'];
        return user && order.indexOf(user.role) >= order.indexOf(target);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        refresh,
        completeGoogleAuth,
        setUser,
        has,
        roleAtLeast,
    };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
    return ctx;
}
