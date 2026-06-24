import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import NLLoadingState from '@/components/NLLoadingState';
import { toast } from 'sonner';

export default function AuthCallback() {
    const navigate = useNavigate();
    const location = useLocation();
    const { completeGoogleAuth } = useAuth();
    const processed = useRef(false);

    useEffect(() => {
        if (processed.current) return;
        processed.current = true;
        const hash = location.hash || window.location.hash || '';
        const match = hash.match(/session_id=([^&]+)/);
        if (!match) {
            navigate('/login');
            return;
        }
        const sessionId = match[1];
        (async () => {
            try {
                const user = await completeGoogleAuth(sessionId);
                toast.success(`Welcome ${user?.username || ''}!`);
                navigate('/profile', { replace: true, state: { user } });
            } catch (e) {
                toast.error('Google sign-in failed. Please try again.');
                navigate('/login', { replace: true });
            }
        })();
    }, [completeGoogleAuth, location.hash, navigate]);

    return <NLLoadingState label="Signing you in..." />;
}
