import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Mail, Lock, UserPlus, Chrome, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/AuthContext';
import { AUTH } from '@/constants/testIds';

export default function RegisterPage() {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [form, setForm] = useState({ email: '', username: '', password: '' });
    const [submitting, setSubmitting] = useState(false);

    const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.username || !form.password) {
            toast.error('Please fill in all fields');
            return;
        }
        if (form.password.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }
        setSubmitting(true);
        try {
            const u = await register(form.email, form.username, form.password);
            toast.success(`Welcome to NECROLINK, ${u.username}!`);
            navigate('/profile', { replace: true });
        } catch (err) {
            toast.error(err?.response?.data?.detail || 'Registration failed');
        } finally {
            setSubmitting(false);
        }
    };

    const googleSignup = () => {
        // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
        const redirectUrl = window.location.origin + '/auth/callback';
        window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    };

    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 relative">
            <div className="pointer-events-none absolute inset-0 nl-hero-glow" />
            <div className="w-full max-w-md nl-surface-2 rounded-2xl p-7 sm:p-9 relative">
                <div className="flex items-center gap-2 mb-2">
                    <span className="h-2 w-2 rounded-full bg-[#00d4ff] shadow-[0_0_18px_rgba(0,212,255,0.7)]" />
                    <span className="text-xs uppercase tracking-widest text-white/55">Create Account</span>
                </div>
                <h1 className="font-[Space_Grotesk] text-3xl font-semibold text-white">Join NECROLINK</h1>
                <p className="text-sm text-white/55 mt-1">Compete, climb, and connect with the MLBB elite.</p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Email</Label>
                        <div className="relative mt-1.5">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                            <Input type="email" data-testid={AUTH.registerEmail} value={form.email} onChange={upd('email')} placeholder="you@necrolink.com" className="pl-9 bg-black/40 border-white/10 text-white" required />
                        </div>
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Username</Label>
                        <div className="relative mt-1.5">
                            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                            <Input type="text" data-testid={AUTH.registerUsername} value={form.username} onChange={upd('username')} placeholder="YourGamerTag" className="pl-9 bg-black/40 border-white/10 text-white" required minLength={3} maxLength={24} />
                        </div>
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Password</Label>
                        <div className="relative mt-1.5">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                            <Input type="password" data-testid={AUTH.registerPassword} value={form.password} onChange={upd('password')} placeholder="At least 8 characters" className="pl-9 bg-black/40 border-white/10 text-white" required minLength={8} />
                        </div>
                    </div>
                    <Button type="submit" data-testid={AUTH.registerSubmit} disabled={submitting} className="w-full bg-[#b026ff] text-black hover:bg-[#7c3aed] hover:shadow-[0_0_28px_rgba(176,38,255,0.35)] font-semibold">
                        {submitting ? 'Creating account...' : 'Create Account'} <UserPlus className="ml-2 h-4 w-4" />
                    </Button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-[11px] uppercase tracking-widest text-white/40">or</span>
                    <div className="flex-1 h-px bg-white/10" />
                </div>

                <Button type="button" onClick={googleSignup} variant="outline" className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10">
                    <Chrome className="h-4 w-4 mr-2" /> Sign up with Google
                </Button>

                <p className="text-center text-sm text-white/55 mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="text-[#00d4ff] hover:underline">Log in</Link>
                </p>
            </div>
        </div>
    );
}
