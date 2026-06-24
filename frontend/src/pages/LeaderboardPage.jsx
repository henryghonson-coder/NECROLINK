import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Crown, Medal, Activity } from 'lucide-react';
import { api } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';

const KINDS = [
    { id: 'active', label: 'Most Active', icon: Activity, accent: '#b026ff' },
    { id: 'tournaments', label: 'Tournament Champions', icon: Trophy, accent: '#ffd166' },
    { id: 'mvp', label: 'MVP Awards', icon: Medal, accent: '#00d4ff' },
    { id: 'events', label: 'Event Participation', icon: Activity, accent: '#2dffb7' },
];

export default function LeaderboardPage() {
    const [kind, setKind] = useState('active');
    const { data, isLoading } = useQuery({
        queryKey: ['leaderboard', kind],
        queryFn: async () => (await api.get('/leaderboard', { params: { kind, limit: 20 } })).data,
    });
    const items = data?.items || [];
    const top3 = items.slice(0, 3);
    const rest = items.slice(3);

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-3">
                <Trophy className="h-5 w-5 text-[#ffd166]" />
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">Leaderboard</h1>
            </div>
            <p className="text-white/60 max-w-2xl">Top players, champions, MVPs, and most active community members.</p>

            <Tabs value={kind} onValueChange={setKind} className="mt-8">
                <TabsList className="bg-white/5 border border-white/10 overflow-x-auto justify-start">
                    {KINDS.map((k) => (
                        <TabsTrigger key={k.id} value={k.id} data-testid={`leaderboard-tab-${k.id}`}>{k.label}</TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            {isLoading ? <NLLoadingState /> : items.length === 0 ? (
                <div className="mt-8"><NLEmptyState icon={Trophy} title="No data yet" hint="Once players join events and tournaments, rankings populate here." /></div>
            ) : (
                <>
                    {top3.length > 0 && (
                        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {top3.map((it, i) => <PodiumCard key={it.user_id || i} item={it} rank={i + 1} />)}
                        </div>
                    )}
                    {rest.length > 0 && (
                        <div className="mt-8 nl-surface rounded-xl overflow-hidden">
                            <div className="divide-y divide-white/5">
                                {rest.map((it, i) => (
                                    <Link key={it.user_id || i} to={it.user_id ? `/members/${it.user_id}` : '#'} data-testid={`leaderboard-row-${it.user_id}`} className="p-4 flex items-center gap-4 hover:bg-white/5">
                                        <span data-mono className="font-mono text-white/55 w-10 text-center">#{i + 4}</span>
                                        <Avatar className="h-10 w-10"><AvatarImage src={it.avatar_url || ''} /><AvatarFallback className="bg-[#0f0f14]">{it.username?.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-white font-medium truncate">{it.username || 'Anonymous'}</div>
                                            <div className="text-[11px] text-white/45">{it.label}</div>
                                        </div>
                                        <div data-mono className="font-mono text-white font-semibold">{it.value}</div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

function PodiumCard({ item, rank }) {
    const rankStyles = {
        1: { ring: 'ring-[#ffd166]', text: '#ffd166', icon: Crown, label: '1st' },
        2: { ring: 'ring-white/30', text: '#ffffff', icon: Medal, label: '2nd' },
        3: { ring: 'ring-[#b026ff]', text: '#b026ff', icon: Medal, label: '3rd' },
    }[rank];
    return (
        <Link to={item.user_id ? `/members/${item.user_id}` : '#'} className="nl-surface rounded-2xl p-6 flex flex-col items-center text-center hover:nl-glow-purple transition-all">
            <div className={`relative`}>
                <Avatar className={`h-20 w-20 ring-4 ${rankStyles.ring}`}>
                    <AvatarImage src={item.avatar_url || ''} />
                    <AvatarFallback className="bg-[#0f0f14] text-xl">{item.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider" style={{ background: 'rgba(0,0,0,0.85)', color: rankStyles.text, border: `1px solid ${rankStyles.text}55` }}>
                    {rankStyles.label}
                </div>
            </div>
            <div className="font-[Space_Grotesk] font-semibold text-white mt-5 truncate">{item.username || 'Anonymous'}</div>
            <div className="text-[11px] text-white/55">{item.label}</div>
            <div data-mono className="font-mono text-2xl text-white font-bold mt-2">{item.value}</div>
        </Link>
    );
}
