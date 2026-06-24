import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { User, Trophy, Calendar, Edit3, Crown, Save } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { RoleBadge, StatusBadge } from '@/components/NLBadges';
import NLLoadingState from '@/components/NLLoadingState';
import { formatDate, formatRelative } from '@/lib/format';

const MLBB_ROLES = ['Tank', 'Fighter', 'Assassin', 'Mage', 'Marksman', 'Support'];
const MLBB_RANKS = [
    'Warrior', 'Elite', 'Master', 'Grandmaster', 'Epic',
    'Legend', 'Mythic', 'Mythical Honor', 'Mythical Glory', 'Mythical Immortal',
];

export default function ProfilePage() {
    const { user, refresh } = useAuth();
    const qc = useQueryClient();
    const navigate = useNavigate();
    const [edit, setEdit] = useState(false);
    const [form, setForm] = useState({
        bio: user?.bio || '',
        mlbb_id: user?.mlbb_id || '',
        main_role: user?.main_role || '',
        favorite_heroes: (user?.favorite_heroes || []).join(', '),
        rank: user?.rank || '',
        avatar_url: user?.avatar_url || '',
    });

    const { data: myRegs } = useQuery({
        queryKey: ['my-registrations'],
        queryFn: async () => (await api.get('/me/registrations')).data,
        enabled: !!user,
    });

    const save = useMutation({
        mutationFn: async () => (await api.put('/users/me', {
            ...form,
            favorite_heroes: form.favorite_heroes.split(',').map((s) => s.trim()).filter(Boolean),
        })).data,
        onSuccess: async () => {
            await refresh();
            toast.success('Profile updated');
            setEdit(false);
        },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Update failed'),
    });

    if (!user) return <NLLoadingState />;

    const handleFile = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (f.size > 1.5 * 1024 * 1024) {
            toast.error('Image must be under 1.5 MB');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => setForm((p) => ({ ...p, avatar_url: reader.result }));
        reader.readAsDataURL(f);
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="nl-surface rounded-2xl overflow-hidden">
                <div className="h-40 nl-hero-glow relative">
                    <div className="absolute inset-0 nl-grid-bg opacity-30" />
                </div>
                <div className="px-6 sm:px-8 pb-8 -mt-12 relative">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                        <Avatar className="h-24 w-24 ring-4 ring-black/60 border border-white/10">
                            <AvatarImage src={user.avatar_url || ''} alt={user.username} />
                            <AvatarFallback className="bg-[#0f0f14] text-2xl font-semibold">{user.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="font-[Space_Grotesk] text-2xl font-semibold text-white">{user.username}</h1>
                                <RoleBadge role={user.role} />
                                {user.rank && <Badge variant="outline" className="text-[10px] border-[#00d4ff]/40 text-[#00d4ff]">{user.rank}</Badge>}
                            </div>
                            <div className="text-sm text-white/55 mt-1">{user.email}</div>
                        </div>
                        <Dialog open={edit} onOpenChange={setEdit}>
                            <DialogTrigger asChild>
                                <Button data-testid="profile-edit-button" className="bg-white/10 text-white hover:bg-white/15 border border-white/10">
                                    <Edit3 className="h-4 w-4 mr-2" /> Edit Profile
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-[#0a0a10] border-white/10 text-white max-w-lg">
                                <DialogHeader>
                                    <DialogTitle>Edit Profile</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <Label className="text-white/70 text-xs uppercase tracking-widest">Avatar</Label>
                                        <div className="flex items-center gap-3 mt-1.5">
                                            <Avatar className="h-14 w-14"><AvatarImage src={form.avatar_url} /><AvatarFallback>NL</AvatarFallback></Avatar>
                                            <Input type="file" accept="image/*" onChange={handleFile} className="bg-black/40 border-white/10 text-white file:text-white" data-testid="profile-avatar-input" />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-white/70 text-xs uppercase tracking-widest">MLBB ID</Label>
                                        <Input data-testid="profile-mlbbid-input" value={form.mlbb_id} onChange={(e) => setForm({ ...form, mlbb_id: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="123456789(1234)" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <Label className="text-white/70 text-xs uppercase tracking-widest">Main Role</Label>
                                            <Select value={form.main_role || ''} onValueChange={(v) => setForm({ ...form, main_role: v })}>
                                                <SelectTrigger data-testid="profile-mainrole-select" className="bg-black/40 border-white/10 text-white mt-1.5"><SelectValue placeholder="Pick a role" /></SelectTrigger>
                                                <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                                    {MLBB_ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label className="text-white/70 text-xs uppercase tracking-widest">Rank</Label>
                                            <Select value={form.rank || ''} onValueChange={(v) => setForm({ ...form, rank: v })}>
                                                <SelectTrigger data-testid="profile-rank-select" className="bg-black/40 border-white/10 text-white mt-1.5"><SelectValue placeholder="Pick a rank" /></SelectTrigger>
                                                <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                                    {MLBB_RANKS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-white/70 text-xs uppercase tracking-widest">Favorite Heroes</Label>
                                        <Input data-testid="profile-heroes-input" value={form.favorite_heroes} onChange={(e) => setForm({ ...form, favorite_heroes: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="Tigreal, Granger, Lancelot" />
                                    </div>
                                    <div>
                                        <Label className="text-white/70 text-xs uppercase tracking-widest">Bio</Label>
                                        <Textarea data-testid="profile-bio-input" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="Mid-laner main since season 4..." rows={3} maxLength={500} />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setEdit(false)} className="border-white/15 text-white hover:bg-white/5">Cancel</Button>
                                    <Button data-testid="profile-save-button" disabled={save.isPending} onClick={() => save.mutate()} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">
                                        <Save className="h-4 w-4 mr-2" /> {save.isPending ? 'Saving...' : 'Save'}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <Stat label="MLBB ID" value={user.mlbb_id || '—'} />
                        <Stat label="Main Role" value={user.main_role || '—'} />
                        <Stat label="Rank" value={user.rank || '—'} />
                        <Stat label="Joined" value={formatDate(user.joined_at) || '—'} />
                    </div>

                    {user.bio && <p className="text-white/70 leading-relaxed mt-5">{user.bio}</p>}

                    {user.favorite_heroes?.length > 0 && (
                        <div className="mt-5">
                            <div className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Favorite Heroes</div>
                            <div className="flex flex-wrap gap-2">
                                {user.favorite_heroes.map((h) => (
                                    <Badge key={h} variant="outline" className="border-[#b026ff]/30 text-[#b026ff]/90">{h}</Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Tabs defaultValue="events" className="mt-8">
                <TabsList className="bg-white/5 border border-white/10">
                    <TabsTrigger value="events" data-testid="profile-tab-events">My Events</TabsTrigger>
                    <TabsTrigger value="tournaments" data-testid="profile-tab-tournaments">My Tournaments</TabsTrigger>
                    <TabsTrigger value="orders" data-testid="profile-tab-orders">My Orders</TabsTrigger>
                    <TabsTrigger value="achievements" data-testid="profile-tab-achievements">Achievements</TabsTrigger>
                </TabsList>
                <TabsContent value="events" className="mt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {(myRegs?.items || []).map((r) => (
                            <div key={r.id} className="nl-surface rounded-xl p-4 flex items-center justify-between">
                                <div>
                                    <div className="font-[Space_Grotesk] font-semibold text-white">{r.event?.title || 'Event'}</div>
                                    <div className="text-xs text-white/55 mt-1">{formatRelative(r.registered_at)}</div>
                                </div>
                                <StatusBadge status={r.status} />
                            </div>
                        ))}
                        {(myRegs?.items || []).length === 0 && (
                            <div className="col-span-full text-center text-white/55 nl-surface rounded-xl p-8">No event registrations yet.</div>
                        )}
                    </div>
                </TabsContent>
                <TabsContent value="tournaments" className="mt-4">
                    <ProfileTournamentsList />
                </TabsContent>
                <TabsContent value="orders" className="mt-4">
                    <ProfileOrdersList />
                </TabsContent>
                <TabsContent value="achievements" className="mt-4">
                    <ProfileAchievementsList />
                </TabsContent>
            </Tabs>
        </div>
    );
}

function ProfileTournamentsList() {
    const { data } = useQuery({
        queryKey: ['my-tournaments'],
        queryFn: async () => (await api.get('/me/tournaments')).data,
    });
    const items = data?.items || [];
    if (!items.length) {
        return <div className="text-center text-white/55 nl-surface rounded-xl p-8">No tournament participation yet.</div>;
    }
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((tm) => (
                <div key={tm.id} className="nl-surface rounded-xl p-4">
                    <div className="font-[Space_Grotesk] font-semibold text-white">{tm.team_name}</div>
                    <div className="text-xs text-white/55 mt-1">{tm.tournament?.title || 'Tournament'}</div>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                        <span className="text-[#2dffb7]">{tm.wins}W</span>
                        <span className="text-[#ff3b6b]">{tm.losses}L</span>
                    </div>
                </div>
            ))}
        </div>
    );
}

function ProfileOrdersList() {
    const { data } = useQuery({
        queryKey: ['my-orders'],
        queryFn: async () => (await api.get('/me/orders')).data,
    });
    const items = data?.items || [];
    if (!items.length) {
        return <div className="text-center text-white/55 nl-surface rounded-xl p-8">No purchases yet.</div>;
    }
    return (
        <div className="nl-surface rounded-xl divide-y divide-white/5">
            {items.map((o) => (
                <div key={o.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                        <div className="text-white font-medium">{o.product_name}</div>
                        <div className="text-[11px] text-white/45">{formatRelative(o.created_at)}</div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span data-mono className="font-mono text-sm text-white/80">${o.amount?.toFixed?.(2) || o.amount}</span>
                        <Badge variant="outline" className={`text-[10px] uppercase tracking-wider ${o.payment_status === 'paid' ? 'border-[#2dffb7]/40 text-[#2dffb7]' : 'border-[#ffd166]/40 text-[#ffd166]'}`}>
                            {o.payment_status}
                        </Badge>
                    </div>
                </div>
            ))}
        </div>
    );
}

function ProfileAchievementsList() {
    const { data } = useQuery({
        queryKey: ['my-achievements'],
        queryFn: async () => (await api.get('/me/achievements')).data,
    });
    const items = data?.items || [];
    if (!items.length) {
        return (
            <div className="nl-surface rounded-xl p-8 text-center">
                <Trophy className="h-8 w-8 text-[#ffd166] mx-auto mb-2" />
                <p className="text-white/70">Achievements unlock as you participate in events and tournaments.</p>
            </div>
        );
    }
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((a) => (
                <div key={a.id} className="nl-surface rounded-xl p-5 flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-[#ffd166]/15 border border-[#ffd166]/30 flex items-center justify-center shrink-0">
                        <Trophy className="h-5 w-5 text-[#ffd166]" />
                    </div>
                    <div>
                        <div className="font-[Space_Grotesk] font-semibold text-white">{a.title}</div>
                        <div className="text-xs text-white/60 mt-1">{a.description}</div>
                        <div className="text-[10px] text-white/40 mt-2">{formatRelative(a.awarded_at)}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Stat({ label, value }) {
    return (
        <div className="nl-surface rounded-lg p-3">
            <div className="text-[10px] uppercase tracking-widest text-white/50">{label}</div>
            <div className="text-sm text-white mt-0.5 truncate" data-mono={label === 'MLBB ID' ? 'true' : undefined}>{value}</div>
        </div>
    );
}
