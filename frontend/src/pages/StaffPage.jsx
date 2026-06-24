import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Shield, Crown, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RoleBadge } from '@/components/NLBadges';
import { Badge } from '@/components/ui/badge';
import NLLoadingState from '@/components/NLLoadingState';

const SECTIONS = [
    { role: 'owner', label: 'Owner', icon: Crown, accent: '#b026ff' },
    { role: 'leader', label: 'Leaders', icon: Star, accent: '#00d4ff' },
    { role: 'admin', label: 'Admins', icon: Shield, accent: '#ffffff' },
    { role: 'moderator', label: 'Moderators', icon: Shield, accent: '#2dffb7' },
];

export default function StaffPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['staff'],
        queryFn: async () => (await api.get('/users', { params: { limit: 200 } })).data,
    });

    if (isLoading) return <NLLoadingState />;
    const all = data?.items || [];
    const byRole = (r) => all.filter((u) => u.role === r);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-3">
                <Shield className="h-5 w-5 text-[#b026ff]" />
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">Staff</h1>
            </div>
            <p className="text-white/60 max-w-2xl">Meet the team running NECROLINK — from the Owner to event managers.</p>

            <div className="mt-10 space-y-10">
                {SECTIONS.map((s) => {
                    const users = byRole(s.role);
                    if (users.length === 0) return null;
                    return (
                        <section key={s.role}>
                            <div className="flex items-center gap-2 mb-4">
                                <s.icon className="h-4 w-4" style={{ color: s.accent }} />
                                <h2 className="font-[Space_Grotesk] text-xl font-semibold text-white">{s.label}</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {users.map((u) => (
                                    <Link
                                        key={u.user_id}
                                        to={`/members/${u.user_id}`}
                                        data-testid={`staff-card-${u.user_id}`}
                                        className="nl-surface rounded-xl p-5 flex items-center gap-4 hover:border-white/25 hover:nl-glow-purple transition-all"
                                    >
                                        <Avatar className="h-14 w-14 ring-2" style={{ '--tw-ring-color': `${s.accent}55` }}>
                                            <AvatarImage src={u.avatar_url || ''} />
                                            <AvatarFallback className="bg-[#0f0f14] text-white">{u.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="font-[Space_Grotesk] font-semibold text-white">{u.username}</div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <RoleBadge role={u.role} />
                                                {u.rank && <Badge variant="outline" className="text-[10px] border-white/15 text-white/65">{u.rank}</Badge>}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
