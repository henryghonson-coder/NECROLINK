import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
    LayoutDashboard,
    Users,
    Newspaper,
    Calendar,
    Shield,
    Download,
    Activity,
    Plus,
    Pencil,
    Trash2,
    Pin,
    Star,
    Ban,
    Crown,
    Check,
    X,
    Search as SearchIcon,
    BadgeCheck,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RoleBadge, CategoryBadge, StatusBadge } from '@/components/NLBadges';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';
import { formatDate, formatRelative } from '@/lib/format';
import { ADMIN } from '@/constants/testIds';

const CATEGORIES = [
    'Patch Notes', 'Hero Releases', 'Hero Revamps', 'New Skins',
    'Events', 'Collaborations', 'Esports', 'Community News', 'NECROLINK News',
];

const PERMISSION_GROUPS = {
    Events: ['events.create', 'events.edit', 'events.delete', 'events.manage_registrations', 'events.feature'],
    News: ['news.create', 'news.edit', 'news.delete', 'news.pin', 'news.schedule', 'news.feature', 'news.scrape'],
    Tournaments: ['tournaments.create', 'tournaments.edit', 'tournaments.delete', 'tournaments.manage_brackets', 'tournaments.manage_registrations'],
    Store: ['store.create_product', 'store.edit_product', 'store.delete_product', 'store.manage_orders'],
    Community: ['users.view', 'users.edit', 'users.suspend', 'users.ban', 'users.promote', 'users.assign_permissions', 'applications.review', 'content.moderate'],
    Gallery: ['gallery.create', 'gallery.edit', 'gallery.delete'],
    Announcements: ['announcements.create', 'announcements.broadcast'],
    Statistics: ['stats.view'],
};

const ROLES = ['recruit', 'member', 'moderator', 'admin', 'leader', 'owner'];

function StatCard({ icon: Icon, label, value, accent = '#00d4ff' }) {
    return (
        <div className="nl-surface rounded-xl p-5">
            <div className="flex items-center justify-between">
                <div className="text-[11px] uppercase tracking-widest text-white/55">{label}</div>
                <Icon className="h-4 w-4" style={{ color: accent }} />
            </div>
            <div className="mt-2 font-[Space_Grotesk] text-2xl text-white font-semibold">{value}</div>
        </div>
    );
}

function OverviewTab() {
    const { data, isLoading } = useQuery({
        queryKey: ['admin-stats'],
        queryFn: async () => (await api.get('/stats/overview')).data,
    });
    if (isLoading) return <NLLoadingState />;
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={Users} label="Members" value={data?.total_users || 0} accent="#00d4ff" />
            <StatCard icon={Shield} label="Admins" value={data?.admins || 0} accent="#b026ff" />
            <StatCard icon={Newspaper} label="News" value={data?.total_news || 0} accent="#ffd166" />
            <StatCard icon={Calendar} label="Events" value={data?.total_events || 0} accent="#2dffb7" />
            <StatCard icon={Activity} label="Upcoming" value={data?.upcoming_events || 0} accent="#00d4ff" />
            <StatCard icon={BadgeCheck} label="Registrations" value={data?.total_registrations || 0} accent="#2a7bff" />
            <StatCard icon={Activity} label="Pending Regs" value={data?.pending_registrations || 0} accent="#ffd166" />
            <StatCard icon={Ban} label="Banned Users" value={data?.banned_users || 0} accent="#ff3b6b" />
        </div>
    );
}

function UsersTab() {
    const qc = useQueryClient();
    const [q, setQ] = useState('');
    const { user: me } = useAuth();
    const { data, isLoading } = useQuery({
        queryKey: ['admin-users', q],
        queryFn: async () => (await api.get('/users', { params: { q, limit: 80 } })).data,
    });

    const setRole = useMutation({
        mutationFn: async ({ uid, role }) => (await api.put(`/admin/users/${uid}/role`, { role })).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('Role updated'); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const moderate = useMutation({
        mutationFn: async ({ uid, action }) => (await api.put(`/admin/users/${uid}/moderate`, { action })).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('Action applied'); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });

    if (isLoading) return <NLLoadingState />;
    const items = data?.items || [];

    return (
        <div>
            <div className="nl-surface rounded-xl p-4 flex items-center gap-3 mb-4">
                <SearchIcon className="h-4 w-4 text-white/40" />
                <Input data-testid="admin-users-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by username or MLBB ID..." className="bg-transparent border-0 text-white focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-white/35" />
            </div>
            <div className="nl-surface rounded-xl overflow-hidden">
                <div className="divide-y divide-white/5">
                    {items.map((u) => (
                        <div key={u.user_id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                <Avatar className="h-10 w-10"><AvatarImage src={u.avatar_url || ''} /><AvatarFallback className="bg-[#0f0f14] text-xs">{u.username?.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                                <div className="min-w-0">
                                    <div className="text-white font-medium truncate">{u.username}</div>
                                    <div className="text-[11px] text-white/50 truncate">{u.email}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <RoleBadge role={u.role} />
                                {u.is_banned && <Badge variant="outline" className="text-[10px] border-[#ff3b6b]/40 text-[#ff3b6b]">BANNED</Badge>}
                                {u.is_suspended && <Badge variant="outline" className="text-[10px] border-[#ffd166]/40 text-[#ffd166]">SUSPENDED</Badge>}
                            </div>
                            {me?.role === 'owner' && u.role !== 'owner' && (
                                <div className="flex items-center gap-2">
                                    <Select value={u.role} onValueChange={(v) => setRole.mutate({ uid: u.user_id, role: v })}>
                                        <SelectTrigger data-testid={`admin-role-select-${u.user_id}`} className="h-9 w-36 bg-black/40 border-white/10 text-white text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                            {ROLES.filter((r) => r !== 'owner').map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        data-testid={`admin-ban-button-${u.user_id}`}
                                        size="sm"
                                        variant="outline"
                                        className={`border-white/10 text-xs ${u.is_banned ? 'text-[#2dffb7]' : 'text-[#ff3b6b]'}`}
                                        onClick={() => moderate.mutate({ uid: u.user_id, action: u.is_banned ? 'unban' : 'ban' })}
                                    >
                                        {u.is_banned ? 'Unban' : 'Ban'}
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                    {items.length === 0 && <div className="p-8 text-center text-white/55 text-sm">No users found</div>}
                </div>
            </div>
        </div>
    );
}

function PermissionsTab() {
    const qc = useQueryClient();
    const { user: me } = useAuth();
    const { data, isLoading } = useQuery({
        queryKey: ['admin-permission-targets'],
        queryFn: async () => (await api.get('/users', { params: { limit: 100 } })).data,
    });

    const update = useMutation({
        mutationFn: async ({ uid, permissions }) => (await api.put(`/admin/users/${uid}/permissions`, { permissions })).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-permission-targets'] }); toast.success('Permissions updated'); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });

    if (isLoading) return <NLLoadingState />;
    if (me?.role !== 'owner') {
        return <NLEmptyState icon={Shield} title="Owner only" hint="Only the Owner can manage admin permissions." />;
    }
    const admins = (data?.items || []).filter((u) => ['admin', 'leader'].includes(u.role));

    if (admins.length === 0) return <NLEmptyState icon={Shield} title="No admins yet" hint="Promote a member to Admin or Leader first." />;

    return (
        <div className="space-y-6">
            {admins.map((u) => (
                <PermissionsRow key={u.user_id} user={u} onSave={(perms) => update.mutate({ uid: u.user_id, permissions: perms })} />
            ))}
        </div>
    );
}

function PermissionsRow({ user, onSave }) {
    const [perms, setPerms] = useState(new Set(user.permissions || []));
    const [dirty, setDirty] = useState(false);
    const toggle = (p) => {
        const next = new Set(perms);
        if (next.has(p)) next.delete(p); else next.add(p);
        setPerms(next);
        setDirty(true);
    };
    return (
        <div data-testid={`admin-perm-row-${user.user_id}`} className="nl-surface rounded-xl p-5">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10"><AvatarImage src={user.avatar_url || ''} /><AvatarFallback className="bg-[#0f0f14]">{user.username?.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                    <div>
                        <div className="text-white font-medium">{user.username}</div>
                        <RoleBadge role={user.role} />
                    </div>
                </div>
                {dirty && (
                    <Button data-testid={`admin-save-perms-${user.user_id}`} size="sm" onClick={() => { onSave(Array.from(perms)); setDirty(false); }} className="bg-[#00d4ff] text-black hover:bg-[#2a7bff] font-semibold">
                        Save
                    </Button>
                )}
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(PERMISSION_GROUPS).map(([group, perms_list]) => (
                    <div key={group} className="bg-black/30 rounded-lg p-3 border border-white/5">
                        <div className="text-[10px] uppercase tracking-widest text-white/50 mb-2">{group}</div>
                        <div className="space-y-2">
                            {perms_list.map((p) => (
                                <label key={p} className="flex items-center justify-between gap-2 cursor-pointer group">
                                    <span className="text-xs text-white/75 group-hover:text-white">{p.split('.').slice(1).join('.')}</span>
                                    <Switch
                                        data-testid={`admin-permission-switch-${user.user_id}-${p}`}
                                        checked={perms.has(p)}
                                        onCheckedChange={() => toggle(p)}
                                        className="data-[state=checked]:bg-[#00d4ff]"
                                    />
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function NewsTab() {
    const qc = useQueryClient();
    const { has } = useAuth();
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-news'],
        queryFn: async () => (await api.get('/news', { params: { limit: 100 } })).data,
    });

    const create = useMutation({
        mutationFn: async (payload) => (await api.post('/news', payload)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-news'] }); toast.success('Article created'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const update = useMutation({
        mutationFn: async ({ id, payload }) => (await api.put(`/news/${id}`, payload)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-news'] }); toast.success('Article saved'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const del = useMutation({
        mutationFn: async (id) => (await api.delete(`/news/${id}`)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-news'] }); toast.success('Article deleted'); },
    });
    const pinM = useMutation({
        mutationFn: async ({ id, val }) => (await api.post(`/news/${id}/pin?pinned=${val}`)).data,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-news'] }),
    });
    const featureM = useMutation({
        mutationFn: async ({ id, val }) => (await api.post(`/news/${id}/feature?featured=${val}`)).data,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-news'] }),
    });
    const scrapeMoonton = useMutation({
        mutationFn: async () => (await api.post('/news/scrape/moonton?use_llm=true')).data,
        onSuccess: (d) => { qc.invalidateQueries({ queryKey: ['admin-news'] }); toast.success(`Moonton: +${d.new} new, ${d.skipped} skipped`); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Scrape failed'),
    });
    const scrapeYT = useMutation({
        mutationFn: async () => (await api.post('/news/scrape/youtube')).data,
        onSuccess: (d) => { qc.invalidateQueries({ queryKey: ['admin-news'] }); toast.success(`YouTube: +${d.new} new, ${d.skipped} skipped`); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Scrape failed'),
    });

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2 flex-wrap">
                    {has('news.scrape') && (
                        <>
                            <Button data-testid={ADMIN.scrapeMoonton} disabled={scrapeMoonton.isPending} onClick={() => scrapeMoonton.mutate()} variant="outline" className="border-[#00d4ff]/40 bg-white/5 text-[#00d4ff] hover:bg-[#00d4ff]/10">
                                <Download className="h-4 w-4 mr-2" /> {scrapeMoonton.isPending ? 'Fetching...' : 'Fetch Moonton News'}
                            </Button>
                            <Button data-testid={ADMIN.scrapeYouTube} disabled={scrapeYT.isPending} onClick={() => scrapeYT.mutate()} variant="outline" className="border-[#ff3b6b]/40 bg-white/5 text-[#ff3b6b] hover:bg-[#ff3b6b]/10">
                                <Download className="h-4 w-4 mr-2" /> {scrapeYT.isPending ? 'Fetching...' : 'Fetch YouTube'}
                            </Button>
                        </>
                    )}
                </div>
                {has('news.create') && (
                    <Button data-testid={ADMIN.createNewsBtn} onClick={() => { setEditing(null); setOpen(true); }} className="bg-[#b026ff] text-black hover:bg-[#7c3aed] font-semibold">
                        <Plus className="h-4 w-4 mr-2" /> New Article
                    </Button>
                )}
            </div>

            {isLoading ? <NLLoadingState /> : (
                <div className="nl-surface rounded-xl overflow-hidden">
                    <div className="divide-y divide-white/5">
                        {(data?.items || []).map((n) => (
                            <div key={n.id} className="p-4 flex flex-col lg:flex-row lg:items-center gap-3">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="h-14 w-20 rounded-md bg-black/40 overflow-hidden shrink-0">
                                        {n.image_url && <img src={n.image_url} alt="" className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <CategoryBadge category={n.category} />
                                            {n.source_type !== 'custom' && <Badge variant="outline" className="text-[10px] border-white/15 text-white/65">{n.source}</Badge>}
                                        </div>
                                        <div className="text-white font-medium mt-1 line-clamp-1">{n.title}</div>
                                        <div className="text-[11px] text-white/45 mt-0.5">{formatRelative(n.published_at)}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {has('news.pin') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-news-pin-${n.id}`} title="Pin" className={`hover:bg-white/5 ${n.pinned ? 'text-[#ffd166]' : 'text-white/55'}`} onClick={() => pinM.mutate({ id: n.id, val: !n.pinned })}>
                                            <Pin className="h-4 w-4" />
                                        </Button>
                                    )}
                                    {has('news.feature') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-news-feature-${n.id}`} title="Feature" className={`hover:bg-white/5 ${n.featured ? 'text-[#00d4ff]' : 'text-white/55'}`} onClick={() => featureM.mutate({ id: n.id, val: !n.featured })}>
                                            <Star className="h-4 w-4" />
                                        </Button>
                                    )}
                                    {has('news.edit') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-news-edit-${n.id}`} className="hover:bg-white/5 text-white/55 hover:text-white" onClick={() => { setEditing(n); setOpen(true); }}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                    )}
                                    {has('news.delete') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-news-delete-${n.id}`} className="hover:bg-white/5 text-[#ff3b6b]" onClick={() => { if (window.confirm('Delete this article?')) del.mutate(n.id); }}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <NewsEditorDialog
                open={open}
                onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}
                editing={editing}
                onCreate={(payload) => create.mutate(payload)}
                onUpdate={(payload) => update.mutate({ id: editing.id, payload })}
            />
        </div>
    );
}

function NewsEditorDialog({ open, onOpenChange, editing, onCreate, onUpdate }) {
    const [form, setForm] = useState({ title: '', excerpt: '', content: '', category: 'NECROLINK News', image_url: '', video_url: '', tags: '', pinned: false, featured: false });
    React.useEffect(() => {
        if (editing) {
            setForm({
                title: editing.title || '', excerpt: editing.excerpt || '', content: editing.content || '',
                category: editing.category || 'NECROLINK News', image_url: editing.image_url || '',
                video_url: editing.video_url || '', tags: (editing.tags || []).join(', '),
                pinned: !!editing.pinned, featured: !!editing.featured,
            });
        } else {
            setForm({ title: '', excerpt: '', content: '', category: 'NECROLINK News', image_url: '', video_url: '', tags: '', pinned: false, featured: false });
        }
    }, [editing, open]);

    const submit = () => {
        const payload = {
            ...form,
            tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
        };
        if (editing) onUpdate(payload); else onCreate(payload);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-[#0a0a10] border-white/10 text-white max-w-2xl max-h-[88vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{editing ? 'Edit Article' : 'New Article'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Title</Label>
                        <Input data-testid="admin-news-title-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Category</Label>
                        <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                            <SelectTrigger data-testid="admin-news-category-select" className="bg-black/40 border-white/10 text-white mt-1.5"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Excerpt</Label>
                        <Textarea data-testid="admin-news-excerpt-input" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} rows={2} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Content</Label>
                        <Textarea data-testid="admin-news-content-input" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={6} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Image URL</Label>
                            <Input data-testid="admin-news-image-input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="https://..." />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Video URL</Label>
                            <Input data-testid="admin-news-video-input" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="https://youtube.com/..." />
                        </div>
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Tags (comma-separated)</Label>
                        <Input data-testid="admin-news-tags-input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="patch, hero, esports" />
                    </div>
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <Switch data-testid="admin-news-pinned-switch" checked={form.pinned} onCheckedChange={(v) => setForm({ ...form, pinned: v })} className="data-[state=checked]:bg-[#ffd166]" />
                            <span className="text-sm text-white/75">Pinned</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <Switch data-testid="admin-news-featured-switch" checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} className="data-[state=checked]:bg-[#00d4ff]" />
                            <span className="text-sm text-white/75">Featured on Home</span>
                        </label>
                    </div>
                </div>
                <DialogFooter>
                    <Button data-testid="admin-news-save-button" onClick={submit} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">{editing ? 'Save' : 'Create'}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function EventsTab() {
    const qc = useQueryClient();
    const { has } = useAuth();
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-events'],
        queryFn: async () => (await api.get('/events', { params: { limit: 100 } })).data,
    });

    const create = useMutation({
        mutationFn: async (payload) => (await api.post('/events', payload)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-events'] }); toast.success('Event created'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const update = useMutation({
        mutationFn: async ({ id, payload }) => (await api.put(`/events/${id}`, payload)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-events'] }); toast.success('Event saved'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const del = useMutation({
        mutationFn: async (id) => (await api.delete(`/events/${id}`)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-events'] }); toast.success('Event deleted'); },
    });

    return (
        <div>
            <div className="flex items-center justify-end mb-4">
                {has('events.create') && (
                    <Button data-testid={ADMIN.createEventBtn} onClick={() => { setEditing(null); setOpen(true); }} className="bg-[#b026ff] text-black hover:bg-[#7c3aed] font-semibold">
                        <Plus className="h-4 w-4 mr-2" /> New Event
                    </Button>
                )}
            </div>
            {isLoading ? <NLLoadingState /> : (
                <div className="nl-surface rounded-xl overflow-hidden">
                    <div className="divide-y divide-white/5">
                        {(data?.items || []).map((e) => (
                            <div key={e.id} className="p-4 flex flex-col lg:flex-row lg:items-center gap-3">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="h-14 w-20 rounded-md bg-black/40 overflow-hidden shrink-0">
                                        {e.banner_url && <img src={e.banner_url} alt="" className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <StatusBadge status={e.status} />
                                            {e.category && <CategoryBadge category={e.category} />}
                                            {e.featured && <Badge variant="outline" className="text-[10px] border-[#00d4ff]/40 text-[#00d4ff]">FEATURED</Badge>}
                                        </div>
                                        <div className="text-white font-medium mt-1 line-clamp-1">{e.title}</div>
                                        <div className="text-[11px] text-white/45 mt-0.5">Starts {formatDate(e.starts_at, 'MMM d, yyyy HH:mm')}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {has('events.edit') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-event-edit-${e.id}`} className="hover:bg-white/5 text-white/55 hover:text-white" onClick={() => { setEditing(e); setOpen(true); }}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                    )}
                                    {has('events.delete') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-event-delete-${e.id}`} className="hover:bg-white/5 text-[#ff3b6b]" onClick={() => { if (window.confirm('Delete this event?')) del.mutate(e.id); }}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <EventEditorDialog
                open={open}
                onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}
                editing={editing}
                onCreate={(p) => create.mutate(p)}
                onUpdate={(p) => update.mutate({ id: editing.id, payload: p })}
            />
        </div>
    );
}

function EventEditorDialog({ open, onOpenChange, editing, onCreate, onUpdate }) {
    const tomorrow = new Date(Date.now() + 86400_000).toISOString().slice(0, 16);
    const [form, setForm] = useState({ title: '', description: '', banner_url: '', starts_at: tomorrow, ends_at: '', location: 'Online', max_participants: '', requires_approval: false, featured: false, category: 'Community', status: 'upcoming' });
    React.useEffect(() => {
        if (editing) {
            setForm({
                title: editing.title || '',
                description: editing.description || '',
                banner_url: editing.banner_url || '',
                starts_at: editing.starts_at ? editing.starts_at.slice(0, 16) : tomorrow,
                ends_at: editing.ends_at ? editing.ends_at.slice(0, 16) : '',
                location: editing.location || 'Online',
                max_participants: editing.max_participants || '',
                requires_approval: !!editing.requires_approval,
                featured: !!editing.featured,
                category: editing.category || 'Community',
                status: editing.status || 'upcoming',
            });
        }
    }, [editing, open, tomorrow]);

    const submit = () => {
        const payload = {
            ...form,
            max_participants: form.max_participants ? Number(form.max_participants) : null,
            starts_at: new Date(form.starts_at).toISOString(),
            ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        };
        if (!editing) {
            delete payload.status;
            onCreate(payload);
        } else {
            onUpdate(payload);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-[#0a0a10] border-white/10 text-white max-w-2xl max-h-[88vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{editing ? 'Edit Event' : 'New Event'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Title</Label>
                        <Input data-testid="admin-event-title-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Description</Label>
                        <Textarea data-testid="admin-event-description-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Banner URL</Label>
                        <Input data-testid="admin-event-banner-input" value={form.banner_url} onChange={(e) => setForm({ ...form, banner_url: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="https://..." />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Starts</Label>
                            <Input data-testid="admin-event-starts-input" type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Ends (optional)</Label>
                            <Input data-testid="admin-event-ends-input" type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Location</Label>
                            <Input data-testid="admin-event-location-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Max Participants</Label>
                            <Input data-testid="admin-event-max-input" type="number" value={form.max_participants} onChange={(e) => setForm({ ...form, max_participants: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Category</Label>
                            <Input data-testid="admin-event-category-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        {editing && (
                            <div>
                                <Label className="text-white/70 text-xs uppercase tracking-widest">Status</Label>
                                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                                    <SelectTrigger className="bg-black/40 border-white/10 text-white mt-1.5"><SelectValue /></SelectTrigger>
                                    <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                        {['upcoming', 'ongoing', 'completed', 'cancelled'].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <Switch data-testid="admin-event-approval-switch" checked={form.requires_approval} onCheckedChange={(v) => setForm({ ...form, requires_approval: v })} className="data-[state=checked]:bg-[#ffd166]" />
                            <span className="text-sm text-white/75">Requires approval</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <Switch data-testid="admin-event-featured-switch" checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} className="data-[state=checked]:bg-[#00d4ff]" />
                            <span className="text-sm text-white/75">Featured</span>
                        </label>
                    </div>
                </div>
                <DialogFooter>
                    <Button data-testid="admin-event-save-button" onClick={submit} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">{editing ? 'Save' : 'Create'}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function TournamentsTab() {
    const qc = useQueryClient();
    const { has } = useAuth();
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-tournaments'],
        queryFn: async () => (await api.get('/tournaments', { params: { limit: 100 } })).data,
    });

    const create = useMutation({
        mutationFn: async (payload) => (await api.post('/tournaments', payload)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-tournaments'] }); toast.success('Tournament created'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const update = useMutation({
        mutationFn: async ({ id, payload }) => (await api.put(`/tournaments/${id}`, payload)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-tournaments'] }); toast.success('Saved'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const del = useMutation({
        mutationFn: async (id) => (await api.delete(`/tournaments/${id}`)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-tournaments'] }); toast.success('Deleted'); },
    });

    return (
        <div>
            <div className="flex items-center justify-end mb-4">
                {has('tournaments.create') && (
                    <Button data-testid="admin-create-tournament-button" onClick={() => { setEditing(null); setOpen(true); }} className="bg-[#b026ff] text-black hover:bg-[#7c3aed] font-semibold">
                        <Plus className="h-4 w-4 mr-2" /> New Tournament
                    </Button>
                )}
            </div>
            {isLoading ? <NLLoadingState /> : (
                <div className="nl-surface rounded-xl overflow-hidden">
                    <div className="divide-y divide-white/5">
                        {(data?.items || []).map((t) => (
                            <div key={t.id} className="p-4 flex flex-col lg:flex-row lg:items-center gap-3">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="h-14 w-20 rounded-md bg-black/40 overflow-hidden shrink-0">
                                        {t.banner_url && <img src={t.banner_url} alt="" className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="min-w-0">
                                        <Badge variant="outline" className="text-[10px] uppercase border-white/15 text-white/65">{t.status.replace('_', ' ')}</Badge>
                                        <div className="text-white font-medium mt-1 line-clamp-1">{t.title}</div>
                                        <div className="text-[11px] text-white/45 mt-0.5">{t.team_count || 0} / {t.max_teams} teams \u00b7 {t.region}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {has('tournaments.edit') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-tournament-edit-${t.id}`} className="hover:bg-white/5 text-white/55 hover:text-white" onClick={() => { setEditing(t); setOpen(true); }}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                    )}
                                    {has('tournaments.delete') && (
                                        <Button size="icon" variant="ghost" data-testid={`admin-tournament-delete-${t.id}`} className="hover:bg-white/5 text-[#ff3b6b]" onClick={() => { if (window.confirm('Delete this tournament?')) del.mutate(t.id); }}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {(data?.items || []).length === 0 && <div className="p-8 text-center text-white/55 text-sm">No tournaments yet</div>}
                    </div>
                </div>
            )}
            <TournamentEditorDialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }} editing={editing} onCreate={(p) => create.mutate(p)} onUpdate={(p) => update.mutate({ id: editing.id, payload: p })} />
        </div>
    );
}

function TournamentEditorDialog({ open, onOpenChange, editing, onCreate, onUpdate }) {
    const future = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 16);
    const [form, setForm] = useState({ title: '', description: '', banner_url: '', format: 'single_elimination', region: 'Global', prize_pool: '', max_teams: 8, starts_at: future, ends_at: '', rules: '', stream_url: '', featured: false, status: 'registration_open' });
    React.useEffect(() => {
        if (editing) {
            setForm({
                title: editing.title || '', description: editing.description || '', banner_url: editing.banner_url || '',
                format: editing.format || 'single_elimination', region: editing.region || 'Global', prize_pool: editing.prize_pool || '',
                max_teams: editing.max_teams || 8, starts_at: editing.starts_at ? editing.starts_at.slice(0, 16) : future,
                ends_at: editing.ends_at ? editing.ends_at.slice(0, 16) : '', rules: editing.rules || '',
                stream_url: editing.stream_url || '', featured: !!editing.featured, status: editing.status || 'registration_open',
            });
        }
    }, [editing, open, future]);

    const submit = () => {
        const payload = {
            ...form,
            max_teams: Number(form.max_teams),
            starts_at: new Date(form.starts_at).toISOString(),
            ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        };
        if (!editing) { delete payload.status; onCreate(payload); } else { onUpdate(payload); }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-[#0a0a10] border-white/10 text-white max-w-2xl max-h-[88vh] overflow-y-auto">
                <DialogHeader><DialogTitle>{editing ? 'Edit Tournament' : 'New Tournament'}</DialogTitle></DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Title</Label>
                        <Input data-testid="admin-tournament-title-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Description</Label>
                        <Textarea data-testid="admin-tournament-desc-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Banner URL</Label>
                        <Input data-testid="admin-tournament-banner-input" value={form.banner_url} onChange={(e) => setForm({ ...form, banner_url: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="https://..." />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Format</Label>
                            <Select value={form.format} onValueChange={(v) => setForm({ ...form, format: v })}>
                                <SelectTrigger className="bg-black/40 border-white/10 text-white mt-1.5"><SelectValue /></SelectTrigger>
                                <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                    <SelectItem value="single_elimination">Single elimination</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Max Teams</Label>
                            <Input data-testid="admin-tournament-max-input" type="number" value={form.max_teams} onChange={(e) => setForm({ ...form, max_teams: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Region</Label>
                            <Input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Prize Pool</Label>
                            <Input value={form.prize_pool} onChange={(e) => setForm({ ...form, prize_pool: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="$1,000" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Starts</Label>
                            <Input data-testid="admin-tournament-starts-input" type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Ends (optional)</Label>
                            <Input type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Rules</Label>
                        <Textarea value={form.rules} onChange={(e) => setForm({ ...form, rules: e.target.value })} rows={3} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <Switch checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} className="data-[state=checked]:bg-[#00d4ff]" />
                            <span className="text-sm text-white/75">Featured</span>
                        </label>
                        {editing && (
                            <div className="ml-auto">
                                <Label className="text-white/70 text-xs uppercase tracking-widest mr-2">Status</Label>
                                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                                    <SelectTrigger className="bg-black/40 border-white/10 text-white inline-flex w-44"><SelectValue /></SelectTrigger>
                                    <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                        {['registration_open', 'upcoming', 'live', 'completed', 'cancelled'].map((s) => <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </div>
                <DialogFooter>
                    <Button data-testid="admin-tournament-save-button" onClick={submit} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">{editing ? 'Save' : 'Create'}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ProductsTab() {
    const qc = useQueryClient();
    const { has } = useAuth();
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const { data, isLoading } = useQuery({
        queryKey: ['admin-products'],
        queryFn: async () => (await api.get('/products', { params: { active_only: false } })).data,
    });
    const create = useMutation({
        mutationFn: async (p) => (await api.post('/products', p)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Product created'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const update = useMutation({
        mutationFn: async ({ id, payload }) => (await api.put(`/products/${id}`, payload)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Saved'); setOpen(false); setEditing(null); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const del = useMutation({
        mutationFn: async (id) => (await api.delete(`/products/${id}`)).data,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Deleted'); },
    });
    return (
        <div>
            <div className="flex items-center justify-end mb-4">
                {has('store.create_product') && (
                    <Button data-testid="admin-create-product-button" onClick={() => { setEditing(null); setOpen(true); }} className="bg-[#b026ff] text-black hover:bg-[#7c3aed] font-semibold">
                        <Plus className="h-4 w-4 mr-2" /> New Product
                    </Button>
                )}
            </div>
            {isLoading ? <NLLoadingState /> : (
                <div className="nl-surface rounded-xl overflow-hidden divide-y divide-white/5">
                    {(data?.items || []).map((p) => (
                        <div key={p.id} className="p-4 flex flex-col lg:flex-row lg:items-center gap-3">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <div className="h-14 w-20 rounded-md bg-black/40 overflow-hidden shrink-0">{p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}</div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-[10px] uppercase border-white/15 text-white/65">{p.category}</Badge>
                                        {p.featured && <Badge variant="outline" className="text-[10px] border-[#00d4ff]/40 text-[#00d4ff]">FEATURED</Badge>}
                                        {!p.is_active && <Badge variant="outline" className="text-[10px] border-white/15 text-white/55">DISABLED</Badge>}
                                    </div>
                                    <div className="text-white font-medium mt-1">{p.name}</div>
                                    <div className="text-[11px] text-white/45">${p.price?.toFixed?.(2)} {p.currency?.toUpperCase()}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {has('store.edit_product') && (
                                    <Button size="icon" variant="ghost" data-testid={`admin-product-edit-${p.id}`} className="hover:bg-white/5 text-white/55 hover:text-white" onClick={() => { setEditing(p); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                                )}
                                {has('store.delete_product') && (
                                    <Button size="icon" variant="ghost" data-testid={`admin-product-delete-${p.id}`} className="hover:bg-white/5 text-[#ff3b6b]" onClick={() => { if (window.confirm('Delete?')) del.mutate(p.id); }}><Trash2 className="h-4 w-4" /></Button>
                                )}
                            </div>
                        </div>
                    ))}
                    {(data?.items || []).length === 0 && <div className="p-8 text-center text-white/55 text-sm">No products yet</div>}
                </div>
            )}
            <ProductEditorDialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }} editing={editing} onCreate={(p) => create.mutate(p)} onUpdate={(p) => update.mutate({ id: editing.id, payload: p })} />
        </div>
    );
}

function ProductEditorDialog({ open, onOpenChange, editing, onCreate, onUpdate }) {
    const [form, setForm] = useState({ name: '', description: '', price: 0, currency: 'usd', category: 'diamonds', image_url: '', bonus: '', diamonds: '', is_active: true, featured: false });
    React.useEffect(() => {
        if (editing) {
            setForm({
                name: editing.name || '', description: editing.description || '', price: editing.price || 0,
                currency: editing.currency || 'usd', category: editing.category || 'diamonds',
                image_url: editing.image_url || '', bonus: editing.bonus || '', diamonds: editing.diamonds || '',
                is_active: editing.is_active !== false, featured: !!editing.featured,
            });
        } else {
            setForm({ name: '', description: '', price: 0, currency: 'usd', category: 'diamonds', image_url: '', bonus: '', diamonds: '', is_active: true, featured: false });
        }
    }, [editing, open]);

    const submit = () => {
        const payload = {
            ...form,
            price: Number(form.price),
            diamonds: form.diamonds === '' ? null : Number(form.diamonds),
        };
        if (!editing) onCreate(payload); else onUpdate(payload);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-[#0a0a10] border-white/10 text-white max-w-xl max-h-[88vh] overflow-y-auto">
                <DialogHeader><DialogTitle>{editing ? 'Edit Product' : 'New Product'}</DialogTitle></DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Name</Label>
                        <Input data-testid="admin-product-name-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Description</Label>
                        <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Price (USD)</Label>
                            <Input data-testid="admin-product-price-input" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Category</Label>
                            <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                                <SelectTrigger data-testid="admin-product-category-select" className="bg-black/40 border-white/10 text-white mt-1.5"><SelectValue /></SelectTrigger>
                                <SelectContent className="bg-[#0a0a10] text-white border-white/10">
                                    {['diamonds', 'weekly_pass', 'starlight', 'event_pass', 'other'].map((c) => <SelectItem key={c} value={c}>{c.replace('_', ' ')}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label className="text-white/70 text-xs uppercase tracking-widest">Diamonds</Label>
                            <Input type="number" value={form.diamonds} onChange={(e) => setForm({ ...form, diamonds: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                        </div>
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Image URL</Label>
                        <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                    </div>
                    <div>
                        <Label className="text-white/70 text-xs uppercase tracking-widest">Bonus text</Label>
                        <Input value={form.bonus} onChange={(e) => setForm({ ...form, bonus: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="+8 bonus" />
                    </div>
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} className="data-[state=checked]:bg-[#2dffb7]" />
                            <span className="text-sm text-white/75">Active</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <Switch checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} className="data-[state=checked]:bg-[#00d4ff]" />
                            <span className="text-sm text-white/75">Featured</span>
                        </label>
                    </div>
                </div>
                <DialogFooter>
                    <Button data-testid="admin-product-save-button" onClick={submit} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">{editing ? 'Save' : 'Create'}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function OrdersTab() {
    const { data, isLoading } = useQuery({
        queryKey: ['admin-orders'],
        queryFn: async () => (await api.get('/admin/orders')).data,
    });
    if (isLoading) return <NLLoadingState />;
    const items = data?.items || [];
    if (!items.length) return <NLEmptyState icon={BadgeCheck} title="No orders yet" hint="Once members make purchases, they'll appear here." />;
    return (
        <div className="nl-surface rounded-xl overflow-hidden">
            <div className="divide-y divide-white/5">
                {items.map((o) => (
                    <div key={o.id} data-testid={`admin-order-row-${o.id}`} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="text-white font-medium">{o.product_name}</span>
                                <Badge variant="outline" className={`text-[10px] uppercase ${o.payment_status === 'paid' ? 'border-[#2dffb7]/40 text-[#2dffb7]' : 'border-[#ffd166]/40 text-[#ffd166]'}`}>{o.payment_status}</Badge>
                            </div>
                            <div className="text-[11px] text-white/45 mt-0.5">{o.username} \u00b7 MLBB ID: {o.mlbb_id || '\u2014'} \u00b7 {formatRelative(o.created_at)}</div>
                        </div>
                        <div className="text-sm text-white/80" data-mono>${o.amount?.toFixed?.(2) || o.amount}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function AdminDashboard() {
    const { user } = useAuth();
    if (!user) return null;
    const isOwner = user.role === 'owner';
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-lg bg-[#b026ff]/15 border border-[#b026ff]/30 flex items-center justify-center">
                    <LayoutDashboard className="h-5 w-5 text-[#b026ff]" />
                </div>
                <div>
                    <h1 className="font-[Space_Grotesk] text-2xl sm:text-3xl font-bold text-white">Admin Dashboard</h1>
                    <p className="text-sm text-white/55">Manage everything: news, events, tournaments, store, members, and permissions.</p>
                </div>
            </div>
            <Tabs defaultValue="overview">
                <TabsList className="bg-white/5 border border-white/10 overflow-x-auto w-full justify-start">
                    <TabsTrigger value="overview" data-testid={ADMIN.tab('overview')}>Overview</TabsTrigger>
                    <TabsTrigger value="news" data-testid={ADMIN.tab('news')}>News</TabsTrigger>
                    <TabsTrigger value="events" data-testid={ADMIN.tab('events')}>Events</TabsTrigger>
                    <TabsTrigger value="tournaments" data-testid={ADMIN.tab('tournaments')}>Tournaments</TabsTrigger>
                    <TabsTrigger value="products" data-testid={ADMIN.tab('products')}>Products</TabsTrigger>
                    <TabsTrigger value="orders" data-testid={ADMIN.tab('orders')}>Orders</TabsTrigger>
                    <TabsTrigger value="users" data-testid={ADMIN.tab('users')}>Users</TabsTrigger>
                    {isOwner && <TabsTrigger value="permissions" data-testid={ADMIN.tab('permissions')}>Permissions</TabsTrigger>}
                </TabsList>
                <TabsContent value="overview" className="mt-6"><OverviewTab /></TabsContent>
                <TabsContent value="news" className="mt-6"><NewsTab /></TabsContent>
                <TabsContent value="events" className="mt-6"><EventsTab /></TabsContent>
                <TabsContent value="tournaments" className="mt-6"><TournamentsTab /></TabsContent>
                <TabsContent value="products" className="mt-6"><ProductsTab /></TabsContent>
                <TabsContent value="orders" className="mt-6"><OrdersTab /></TabsContent>
                <TabsContent value="users" className="mt-6"><UsersTab /></TabsContent>
                {isOwner && <TabsContent value="permissions" className="mt-6"><PermissionsTab /></TabsContent>}
            </Tabs>
        </div>
    );
}
