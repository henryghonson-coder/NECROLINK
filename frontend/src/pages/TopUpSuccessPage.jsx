import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function TopUpSuccessPage() {
    const [sp] = useSearchParams();
    const navigate = useNavigate();
    const sessionId = sp.get('session_id');
    const [status, setStatus] = useState({ phase: 'polling', data: null });
    const attempts = useRef(0);

    useEffect(() => {
        if (!sessionId) { setStatus({ phase: 'error', data: 'No session ID' }); return; }
        let cancelled = false;
        const poll = async () => {
            try {
                const { data } = await api.get(`/payments/status/${sessionId}`);
                if (cancelled) return;
                if (data.payment_status === 'paid') {
                    setStatus({ phase: 'paid', data });
                    return;
                }
                if (data.status === 'expired' || data.payment_status === 'expired') {
                    setStatus({ phase: 'expired', data });
                    return;
                }
                attempts.current += 1;
                if (attempts.current >= 8) {
                    setStatus({ phase: 'timeout', data });
                    return;
                }
                setTimeout(poll, 2000);
            } catch (e) {
                attempts.current += 1;
                if (attempts.current >= 8) { setStatus({ phase: 'error', data: e?.message || 'Failed' }); return; }
                setTimeout(poll, 2500);
            }
        };
        poll();
        return () => { cancelled = true; };
    }, [sessionId]);

    return (
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
            <div className="nl-surface-2 rounded-2xl p-10">
                {status.phase === 'polling' && (
                    <>
                        <Loader2 className="h-10 w-10 animate-spin text-[#00d4ff] mx-auto" />
                        <h1 className="font-[Space_Grotesk] text-2xl font-semibold text-white mt-4">Confirming your payment...</h1>
                        <p className="text-white/55 mt-2">Please don’t close this window.</p>
                    </>
                )}
                {status.phase === 'paid' && (
                    <>
                        <CheckCircle2 className="h-12 w-12 text-[#2dffb7] mx-auto" />
                        <h1 className="font-[Space_Grotesk] text-2xl font-semibold text-white mt-4">Payment Successful</h1>
                        <p className="text-white/65 mt-2">Your top-up will be delivered to your MLBB account shortly.</p>
                        <Button data-testid="success-continue-button" onClick={() => navigate('/profile')} className="mt-6 bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">View My Profile</Button>
                    </>
                )}
                {(status.phase === 'expired' || status.phase === 'timeout' || status.phase === 'error') && (
                    <>
                        <XCircle className="h-12 w-12 text-[#ff3b6b] mx-auto" />
                        <h1 className="font-[Space_Grotesk] text-2xl font-semibold text-white mt-4">Payment not completed</h1>
                        <p className="text-white/65 mt-2">Your payment session expired or could not be confirmed. Please try again.</p>
                        <Button onClick={() => navigate('/topup')} className="mt-6 bg-[#b026ff] hover:bg-[#7c3aed] text-black font-semibold">Back to Top-Up</Button>
                    </>
                )}
            </div>
        </div>
    );
}
