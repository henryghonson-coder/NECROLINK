import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, Search as SearchIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RoleBadge } from '@/components/NLBadges';
import { Badge } from '@/components/ui/badge';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';

const ROLE_FILTERS = ['all', 'owner', 'leader', 'admin', 'moderator', 'member', 'recruit'];

export default function MembersPage() {
    const [sp, setSp] = useSearchParams();
    const role = sp.get('role') || 'all';
    const [q, setQ] = useState(sp.get('q') || '');

    const { data, isLoading } = useQuery({
        queryKey: ['members', role, sp.get('q') || ''],
        queryFn: async () => {
            const params = { limit: 60 };
            if (role !== 'all') params.role = role;
            const qVal = sp.get('q');
            if (qVal) params.q = qVal;
            return (await api.get('/users', { params })).data;
        },
    });

    const items = data?.items || [];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-3">
                <Users className="h-5 w-5 text-[#00d4ff]" />
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">Members</h1>
            </div>
            <p className="text-white/60 max-w-2xl">The NECROLINK directory — every owner, admin, mod, and member rocking the platform.</p>

            <div className="nl-surface rounded-xl p-4 mt-6 flex flex-col gap-3">
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                    <Input
                        placeholder="Search by username or MLBB ID..."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                const ns = new URLSearchParams(sp);
                                if (q) ns.set('q', q); else ns.delete('q');
                                setSp(ns);
                            }
                        }}
                        data-testid="members-search-input"
                        className="pl-9 bg-black/40 border-white/10 text-white"
                    />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {ROLE_FILTERS.map((r) => (
                        <Button
                            key={r}
                            variant="outline"
                            size="sm"
                            data-testid={`members-role-filter-${r}`}
                            className={`border-white/10 text-xs uppercase ${role === r ? 'bg-[#00d4ff]/15 border-[#00d4ff]/40 text-[#00d4ff]' : 'bg-transparent text-white/60'}`}
                            onClick={() => {
                                const ns = new URLSearchParams(sp);
                                if (r === 'all') ns.delete('role'); else ns.set('role', r);
                                setSp(ns);
                            }}
                        >
                            {r}
                        </Button>
                    ))}
                </div>
            </div>

            {isLoading ? (
                <NLLoadingState />
            ) : items.length === 0 ? (
                <div className="mt-8"><NLEmptyState icon={Users} title="No members found" hint="Try changing your filters." /></div>
            ) : (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {items.map((m) => (
                        <Link
                            key={m.user_id}
                            to={`/members/${m.user_id}`}
                            data-testid={`member-card-${m.user_id}`}
                            className="nl-surface rounded-xl p-5 block hover:border-white/25 hover:nl-glow-purple transition-all"
                        >
                            <div className="flex items-center gap-3">
                                <Avatar className="h-14 w-14 ring-2 ring-[#b026ff]/30">
                                    <AvatarImage src={m.avatar_url || ''} />
                                    <AvatarFallback className="bg-[#0f0f14] text-white">{m.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <div className="font-[Space_Grotesk] font-semibold text-white truncate">{m.username}</div>
                                    <div className="text-[11px] text-white/55 truncate">{m.main_role || 'Hero player'}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 mt-3 flex-wrap">
                                <RoleBadge role={m.role} />
                                {m.rank && <Badge variant="outline" className="text-[10px] border-[#00d4ff]/40 text-[#00d4ff]">{m.rank}</Badge>}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
