import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Mail, Lock, ArrowRight, Chrome } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/AuthContext';
import { AUTH } from '@/constants/testIds';

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error('Please fill in all fields');
            return;
        }
        setSubmitting(true);
        try {
            const u = await login(email, password);
            toast.success(`Welcome back, ${u.username}`);
            const dest = location.state?.from || '/';
            navigate(dest, { replace: true });
        } catch (err) {
            toast.error(err?.response?.data?.detail || 'Login failed');
        } finally {
            setSubmitting(false);
        }
    };

    const googleSignin = () => {
        // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
        const redirectUrl = window.location.origin + '/auth/callback';
        window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    };

    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 relative">
            <div className="pointer-events-none absolute inset-0 nl-hero-glow" />
            <div className="w-full max-w-md nl-surface-2 rounded-2xl p-7 sm:p-9 relative">
                <div className="flex items-center gap-2 mb-2">
                    <span className="h-2 w-2 rounded-full bg-[#b026ff] shadow-[0_0_18px_rgba(176,38,255,0.7)]" />
                    <span className="text-xs uppercase tracking-widest text-white/55">Login</span>
                </div>
                <h1 className="font-[Space_Grotesk] text-3xl font-semibold text-white">Welcome Back</h1>
                <p className="text-sm text-white/55 mt-1">Sign in to continue your NECROLINK journey.</p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Email</Label>
                        <div className="relative mt-1.5">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                            <Input
                                type="email"
                                data-testid={AUTH.loginEmail}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@necrolink.com"
                                className="pl-9 bg-black/40 border-white/10 text-white"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Password</Label>
                        <div className="relative mt-1.5">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                            <Input
                                type="password"
                                data-testid={AUTH.loginPassword}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="pl-9 bg-black/40 border-white/10 text-white"
                                required
                            />
                        </div>
                    </div>
                    <Button
                        type="submit"
                        data-testid={AUTH.loginSubmit}
                        disabled={submitting}
                        className="w-full bg-[#00d4ff] text-black hover:bg-[#2a7bff] hover:shadow-[0_0_28px_rgba(0,212,255,0.35)] font-semibold"
                    >
                        {submitting ? 'Signing in...' : 'Sign in'} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-[11px] uppercase tracking-widest text-white/40">or</span>
                    <div className="flex-1 h-px bg-white/10" />
                </div>

                <Button
                    type="button"
                    onClick={googleSignin}
                    data-testid={AUTH.googleSignin}
                    variant="outline"
                    className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10"
                >
                    <Chrome className="h-4 w-4 mr-2" /> Continue with Google
                </Button>

                <p className="text-center text-sm text-white/55 mt-6">
                    Don’t have an account?{' '}
                    <Link to="/register" className="text-[#00d4ff] hover:underline">Sign up</Link>
                </p>
            </div>
        </div>
    );
}
