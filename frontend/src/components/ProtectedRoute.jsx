import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import NLLoadingState from '@/components/NLLoadingState';

export function ProtectedRoute({ children, role, permission }) {
    const { user, loading, roleAtLeast, has } = useAuth();
    const location = useLocation();
    if (loading) return <NLLoadingState />;
    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }
    if (role && !roleAtLeast(role) && user.role !== 'owner') {
        return <Navigate to="/" replace />;
    }
    if (permission && !has(permission)) {
        return <Navigate to="/" replace />;
    }
    return children;
}

export default ProtectedRoute;
