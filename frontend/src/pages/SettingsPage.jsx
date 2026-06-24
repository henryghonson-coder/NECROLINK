import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Mail, Lock, KeyRound, Save } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function SettingsPage() {
    const { user, refresh } = useAuth();
    const [usernameForm, setUsernameForm] = useState(user?.username || '');
    const [emailForm, setEmailForm] = useState({ new_email: '', password: '' });
    const [pwForm, setPwForm] = useState({ current_password: '', new_password: '' });

    const username = useMutation({
        mutationFn: async () => (await api.put('/users/me', { username: usernameForm })).data,
        onSuccess: async () => { await refresh(); toast.success('Username updated'); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const email = useMutation({
        mutationFn: async () => (await api.put('/users/me/email', emailForm)).data,
        onSuccess: async () => { await refresh(); setEmailForm({ new_email: '', password: '' }); toast.success('Email updated'); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const password = useMutation({
        mutationFn: async () => (await api.put('/users/me/password', pwForm)).data,
        onSuccess: () => { setPwForm({ current_password: '', new_password: '' }); toast.success('Password updated'); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-[Space_Grotesk] text-3xl font-bold text-white">Account Settings</h1>
            <p className="text-white/60 mt-1">Manage your email, username, and password.</p>

            <Tabs defaultValue="username" className="mt-8">
                <TabsList className="bg-white/5 border border-white/10">
                    <TabsTrigger value="username" data-testid="settings-tab-username">Username</TabsTrigger>
                    <TabsTrigger value="email" data-testid="settings-tab-email">Email</TabsTrigger>
                    <TabsTrigger value="password" data-testid="settings-tab-password">Password</TabsTrigger>
                </TabsList>

                <TabsContent value="username" className="mt-4">
                    <div className="nl-surface rounded-xl p-6 space-y-4">
                        <Label className="text-white/70 text-xs uppercase tracking-widest">New Username</Label>
                        <Input data-testid="settings-username-input" value={usernameForm} onChange={(e) => setUsernameForm(e.target.value)} className="bg-black/40 border-white/10 text-white" />
                        <Button data-testid="settings-username-save" disabled={username.isPending} onClick={() => username.mutate()} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold"><Save className="h-4 w-4 mr-2" /> Save</Button>
                    </div>
                </TabsContent>

                <TabsContent value="email" className="mt-4">
                    <div className="nl-surface rounded-xl p-6 space-y-4">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">New Email</Label>
                            <Input data-testid="settings-email-input" type="email" value={emailForm.new_email} onChange={(e) => setEmailForm({ ...emailForm, new_email: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Current Password</Label>
                            <Input data-testid="settings-email-password" type="password" value={emailForm.password} onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        <Button data-testid="settings-email-save" disabled={email.isPending} onClick={() => email.mutate()} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold"><Mail className="h-4 w-4 mr-2" /> Update Email</Button>
                    </div>
                </TabsContent>

                <TabsContent value="password" className="mt-4">
                    <div className="nl-surface rounded-xl p-6 space-y-4">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Current Password</Label>
                            <Input data-testid="settings-current-password" type="password" value={pwForm.current_password} onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="Leave empty if Google-only login" />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">New Password</Label>
                            <Input data-testid="settings-new-password" type="password" value={pwForm.new_password} onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" minLength={8} />
                        </div>
                        <Button data-testid="settings-password-save" disabled={password.isPending} onClick={() => password.mutate()} className="bg-[#b026ff] hover:bg-[#7c3aed] text-black font-semibold"><KeyRound className="h-4 w-4 mr-2" /> Change Password</Button>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
