import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Swords, Trophy, Users, ArrowRight, Globe } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDateTime, formatRelative } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';

const FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'registration_open', label: 'Open' },
    { id: 'live', label: 'Live' },
    { id: 'completed', label: 'Completed' },
];

function TStatus({ status }) {
    const map = {
        registration_open: 'border-[#00d4ff]/40 text-[#00d4ff] bg-[#00d4ff]/10',
        upcoming: 'border-[#00d4ff]/40 text-[#00d4ff] bg-[#00d4ff]/10',
        live: 'border-[#2dffb7]/40 text-[#2dffb7] bg-[#2dffb7]/10 nl-pulse',
        completed: 'border-white/15 text-white/60',
        cancelled: 'border-[#ff3b6b]/40 text-[#ff3b6b] bg-[#ff3b6b]/10',
    };
    return <Badge variant="outline" className={`text-[10px] uppercase tracking-wider ${map[status] || map.upcoming}`}>{status.replace('_', ' ')}</Badge>;
}

export default function TournamentsListPage() {
    const [sp, setSp] = useSearchParams();
    const status = sp.get('status') || 'all';

    const { data, isLoading } = useQuery({
        queryKey: ['tournaments', status],
        queryFn: async () => {
            const params = { limit: 60 };
            if (status !== 'all') params.status = status;
            return (await api.get('/tournaments', { params })).data;
        },
    });

    const items = data?.items || [];
    const featured = items.filter((t) => t.featured);
    const rest = items.filter((t) => !t.featured);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-3">
                <Swords className="h-5 w-5 text-[#b026ff]" />
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">Tournaments</h1>
            </div>
            <p className="text-white/60 max-w-2xl">Single-elim brackets, prize pools, and bragging rights. Register your squad and climb the NECROLINK bracket.</p>

            <div className="mt-6 flex items-center gap-2 flex-wrap">
                {FILTERS.map((f) => (
                    <Button
                        key={f.id}
                        variant="outline"
                        size="sm"
                        data-testid={`tournaments-filter-${f.id}`}
                        className={`border-white/10 text-xs ${status === f.id ? 'bg-[#b026ff]/15 border-[#b026ff]/40 text-[#b026ff]' : 'bg-transparent text-white/60'}`}
                        onClick={() => {
                            const ns = new URLSearchParams(sp);
                            if (f.id === 'all') ns.delete('status'); else ns.set('status', f.id);
                            setSp(ns);
                        }}
                    >
                        {f.label}
                    </Button>
                ))}
            </div>

            {isLoading ? (
                <NLLoadingState />
            ) : items.length === 0 ? (
                <div className="mt-8"><NLEmptyState icon={Swords} title="No tournaments yet" hint="Check back soon for the next NECROLINK Dark Cup." /></div>
            ) : (
                <>
                    {featured.length > 0 && (
                        <div className="mt-8">
                            <h2 className="font-[Space_Grotesk] font-semibold text-white mb-3">Featured</h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {featured.map((t) => <TournamentCard key={t.id} t={t} large />)}
                            </div>
                        </div>
                    )}
                    <div data-testid="tournaments-list" className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {rest.map((t) => <TournamentCard key={t.id} t={t} />)}
                    </div>
                </>
            )}
        </div>
    );
}

function TournamentCard({ t, large = false }) {
    return (
        <Link
            to={`/tournaments/${t.id}`}
            data-testid={`tournament-card-${t.id}`}
            className="nl-surface rounded-xl overflow-hidden block group hover:border-white/25 hover:nl-glow-purple transition-all"
        >
            <div className={`overflow-hidden bg-black/40 ${large ? 'aspect-[21/9]' : 'aspect-[16/9]'}`}>
                {t.banner_url ? (
                    <img src={t.banner_url} alt="" className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" loading="lazy" />
                ) : (
                    <div className="w-full h-full nl-grid-bg opacity-30" />
                )}
            </div>
            <div className="p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <TStatus status={t.status} />
                    <Badge variant="outline" className="text-[10px] uppercase border-white/15 text-white/65">{t.format.replace('_', ' ')}</Badge>
                </div>
                <h3 className="font-[Space_Grotesk] font-semibold text-white text-lg line-clamp-1">{t.title}</h3>
                <p className="text-sm text-white/55 mt-1 line-clamp-2">{t.description}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-white/55">
                    <span className="inline-flex items-center gap-1"><Globe className="h-3 w-3" /> {t.region}</span>
                    <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {t.team_count || 0} / {t.max_teams}</span>
                    {t.prize_pool && <span className="inline-flex items-center gap-1 text-[#ffd166]"><Trophy className="h-3 w-3" /> {t.prize_pool}</span>}
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-white/55">Starts {formatDateTime(t.starts_at)}</span>
                    <ArrowRight className="h-4 w-4 text-white/40 group-hover:text-[#b026ff] transition-colors" />
                </div>
            </div>
        </Link>
    );
}
