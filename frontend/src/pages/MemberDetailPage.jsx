import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RoleBadge } from '@/components/NLBadges';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';
import { formatDate } from '@/lib/format';

export default function MemberDetailPage() {
    const { id } = useParams();
    const { data, isLoading } = useQuery({
        queryKey: ['member', id],
        queryFn: async () => (await api.get(`/users/${id}`)).data,
    });
    if (isLoading) return <NLLoadingState />;
    const m = data?.user;
    if (!m) return <div className="max-w-3xl mx-auto px-4 py-12"><NLEmptyState title="Member not found" /></div>;

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Link to="/members" className="inline-flex items-center text-white/60 hover:text-white text-sm mb-6"><ArrowLeft className="h-4 w-4 mr-2" /> Members</Link>
            <div className="nl-surface rounded-2xl overflow-hidden">
                <div className="h-32 nl-hero-glow relative"><div className="absolute inset-0 nl-grid-bg opacity-30" /></div>
                <div className="px-6 sm:px-8 pb-8 -mt-12 relative">
                    <div className="flex items-end gap-4">
                        <Avatar className="h-24 w-24 ring-4 ring-black/60 border border-white/10">
                            <AvatarImage src={m.avatar_url || ''} />
                            <AvatarFallback className="bg-[#0f0f14] text-2xl">{m.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="font-[Space_Grotesk] text-2xl font-semibold text-white">{m.username}</h1>
                                <RoleBadge role={m.role} />
                            </div>
                            {m.rank && <div className="text-sm text-white/60 mt-1">{m.rank}</div>}
                        </div>
                    </div>
                    {m.bio && <p className="text-white/75 leading-relaxed mt-5">{m.bio}</p>}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                        <Stat label="MLBB ID" value={m.mlbb_id || '—'} />
                        <Stat label="Main Role" value={m.main_role || '—'} />
                        <Stat label="Rank" value={m.rank || '—'} />
                        <Stat label="Joined" value={formatDate(m.joined_at) || '—'} />
                    </div>
                    {m.favorite_heroes?.length > 0 && (
                        <div className="mt-5">
                            <div className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Favorite Heroes</div>
                            <div className="flex flex-wrap gap-2">
                                {m.favorite_heroes.map((h) => <Badge key={h} variant="outline" className="border-[#b026ff]/30 text-[#b026ff]/90">{h}</Badge>)}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function Stat({ label, value }) {
    return (
        <div className="nl-surface rounded-lg p-3">
            <div className="text-[10px] uppercase tracking-widest text-white/50">{label}</div>
            <div className="text-sm text-white mt-0.5 truncate">{value}</div>
        </div>
    );
}
