import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ArrowRight, MapPin } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { StatusBadge, CategoryBadge } from '@/components/NLBadges';
import NLCountdown from '@/components/NLCountdown';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';
import { Button } from '@/components/ui/button';
import { EVENTS } from '@/constants/testIds';

const FILTERS = [
    { id: 'all', label: 'All Events' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'ongoing', label: 'Ongoing' },
    { id: 'completed', label: 'Completed' },
];

export default function EventsListPage() {
    const [sp, setSp] = useSearchParams();
    const status = sp.get('status') || 'all';

    const { data, isLoading } = useQuery({
        queryKey: ['events', status],
        queryFn: async () => {
            const params = { limit: 60 };
            if (status !== 'all') params.status = status;
            return (await api.get('/events', { params })).data;
        },
    });

    const items = data?.items || [];
    const featured = items.filter((e) => e.featured);
    const rest = items.filter((e) => !e.featured);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-3">
                <Calendar className="h-5 w-5 text-[#00d4ff]" />
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">Events</h1>
            </div>
            <p className="text-white/60 max-w-2xl">Friday Night Clash, Sunday Championship, Rank Push Night and more. Register, show up, and earn your achievements.</p>

            <div className="mt-6 flex items-center gap-2 flex-wrap">
                {FILTERS.map((f) => (
                    <Button
                        key={f.id}
                        variant="outline"
                        size="sm"
                        data-testid={`events-filter-${f.id}`}
                        className={`border-white/10 text-xs ${
                            status === f.id ? 'bg-[#00d4ff]/15 border-[#00d4ff]/40 text-[#00d4ff]' : 'bg-transparent text-white/60'
                        }`}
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
                <div className="mt-8">
                    <NLEmptyState icon={Calendar} title="No events yet" hint="Check back soon for upcoming tournaments and community nights." />
                </div>
            ) : (
                <>
                    {featured.length > 0 && (
                        <div className="mt-8">
                            <h2 className="font-[Space_Grotesk] font-semibold text-white mb-3">Featured</h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {featured.map((e) => (
                                    <EventCard key={e.id} e={e} large />
                                ))}
                            </div>
                        </div>
                    )}
                    <div data-testid={EVENTS.list} className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {rest.map((e) => (
                            <EventCard key={e.id} e={e} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

function EventCard({ e, large = false }) {
    return (
        <Link
            to={`/events/${e.id}`}
            data-testid={EVENTS.item(e.id)}
            className="nl-surface rounded-xl overflow-hidden block group hover:border-white/25 hover:nl-glow-blue transition-all"
        >
            <div className={`overflow-hidden bg-black/40 ${large ? 'aspect-[21/9]' : 'aspect-[16/9]'}`}>
                {e.banner_url ? (
                    <img src={e.banner_url} alt="" className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" loading="lazy" />
                ) : (
                    <div className="w-full h-full nl-grid-bg opacity-30" />
                )}
            </div>
            <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                    <StatusBadge status={e.status} />
                    {e.category && <CategoryBadge category={e.category} />}
                </div>
                <h3 className="font-[Space_Grotesk] font-semibold text-white text-lg line-clamp-1">{e.title}</h3>
                <p className="text-sm text-white/55 mt-1 line-clamp-2">{e.description}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-white/55">
                    <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {formatDateTime(e.starts_at)}
                    </span>
                    {e.location && (
                        <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {e.location}
                        </span>
                    )}
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                    {e.status === 'upcoming' ? (
                        <NLCountdown to={e.starts_at} />
                    ) : (
                        <span className="text-xs text-white/60">{e.status}</span>
                    )}
                    <ArrowRight className="h-4 w-4 text-white/40 group-hover:text-[#00d4ff] transition-colors" />
                </div>
            </div>
        </Link>
    );
}
