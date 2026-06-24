import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Filter, Newspaper, Search as SearchIcon, ExternalLink, Pin } from 'lucide-react';
import { api } from '@/lib/api';
import { formatRelative } from '@/lib/format';
import { CategoryBadge } from '@/components/NLBadges';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NEWS } from '@/constants/testIds';

const CATEGORIES = [
    'All',
    'Patch Notes',
    'Hero Releases',
    'Hero Revamps',
    'New Skins',
    'Events',
    'Collaborations',
    'Esports',
    'Community News',
    'NECROLINK News',
];

const SOURCES = [
    { id: 'all', label: 'All Sources' },
    { id: 'custom', label: 'NECROLINK' },
    { id: 'moonton', label: 'Moonton Official' },
    { id: 'youtube', label: 'YouTube' },
];

function slugify(s) {
    return (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function NewsListPage() {
    const [sp, setSp] = useSearchParams();
    const category = sp.get('category') || 'All';
    const source = sp.get('source') || 'all';
    const [q, setQ] = useState(sp.get('q') || '');

    const { data, isLoading } = useQuery({
        queryKey: ['news', category, source, sp.get('q') || ''],
        queryFn: async () => {
            const params = {};
            if (category !== 'All') params.category = category;
            if (source !== 'all') params.source = source;
            const query = sp.get('q');
            if (query) params.q = query;
            params.limit = 60;
            const { data } = await api.get('/news', { params });
            return data;
        },
    });

    const items = data?.items || [];
    const pinned = items.filter((i) => i.pinned);
    const rest = items.filter((i) => !i.pinned);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-3">
                <Newspaper className="h-5 w-5 text-[#00d4ff]" />
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">News Center</h1>
            </div>
            <p className="text-white/60 max-w-2xl">Official MLBB announcements, esports updates, patch notes, hero releases, and NECROLINK community news.</p>

            <div className="nl-surface rounded-xl p-4 mt-8 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="relative flex-1">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                        <Input
                            placeholder="Search news..."
                            value={q}
                            data-testid="news-search-input"
                            onChange={(e) => setQ(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const ns = new URLSearchParams(sp);
                                    if (q) ns.set('q', q); else ns.delete('q');
                                    setSp(ns);
                                }
                            }}
                            className="pl-9 bg-black/40 border-white/10 focus-visible:border-[#00d4ff] focus-visible:ring-0 text-white placeholder:text-white/35"
                        />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        {SOURCES.map((s) => (
                            <Button
                                key={s.id}
                                variant="outline"
                                size="sm"
                                data-testid={`news-source-filter-${s.id}`}
                                className={`border-white/10 text-xs ${
                                    source === s.id ? 'bg-white/10 text-white border-[#00d4ff]/40' : 'bg-transparent text-white/60'
                                }`}
                                onClick={() => {
                                    const ns = new URLSearchParams(sp);
                                    if (s.id === 'all') ns.delete('source'); else ns.set('source', s.id);
                                    setSp(ns);
                                }}
                            >
                                {s.label}
                            </Button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {CATEGORIES.map((c) => (
                        <Button
                            key={c}
                            variant="outline"
                            size="sm"
                            data-testid={NEWS.filter(slugify(c))}
                            className={`border-white/10 text-xs ${
                                category === c ? 'bg-[#b026ff]/15 border-[#b026ff]/40 text-[#b026ff]' : 'bg-transparent text-white/60'
                            }`}
                            onClick={() => {
                                const ns = new URLSearchParams(sp);
                                if (c === 'All') ns.delete('category'); else ns.set('category', c);
                                setSp(ns);
                            }}
                        >
                            {c}
                        </Button>
                    ))}
                </div>
            </div>

            {isLoading ? (
                <NLLoadingState label="Loading news..." />
            ) : items.length === 0 ? (
                <div className="mt-8">
                    <NLEmptyState icon={Newspaper} title="No news found" hint="Try adjusting your filters or check back soon." />
                </div>
            ) : (
                <>
                    {pinned.length > 0 && (
                        <div className="mt-8">
                            <div className="flex items-center gap-2 mb-3">
                                <Pin className="h-3.5 w-3.5 text-[#ffd166]" />
                                <h2 className="font-[Space_Grotesk] font-semibold text-white">Pinned</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {pinned.map((n) => (
                                    <NewsCard key={n.id} news={n} />
                                ))}
                            </div>
                        </div>
                    )}
                    <div data-testid={NEWS.list} className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {rest.map((n, i) => (
                            <motion.div
                                key={n.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: Math.min(i * 0.03, 0.4) }}
                            >
                                <NewsCard news={n} />
                            </motion.div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

function NewsCard({ news }) {
    return (
        <Link
            to={`/news/${news.id}`}
            data-testid={NEWS.item(news.id)}
            className="nl-surface rounded-xl overflow-hidden block group hover:border-white/25 hover:nl-glow-purple transition-all"
        >
            <div className="aspect-[16/10] overflow-hidden bg-black/40 relative">
                {news.image_url ? (
                    <img src={news.image_url} alt="" className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" loading="lazy" />
                ) : (
                    <div className="w-full h-full nl-grid-bg opacity-30" />
                )}
                {news.source_type === 'youtube' && (
                    <Badge variant="outline" className="absolute top-2 right-2 text-[10px] border-[#ff3b6b]/40 text-[#ff3b6b] bg-black/70">
                        YOUTUBE
                    </Badge>
                )}
                {news.source_type === 'moonton' && (
                    <Badge variant="outline" className="absolute top-2 right-2 text-[10px] border-[#00d4ff]/40 text-[#00d4ff] bg-black/70">
                        OFFICIAL
                    </Badge>
                )}
            </div>
            <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                    <CategoryBadge category={news.category} />
                </div>
                <h3 className="font-[Space_Grotesk] text-sm font-semibold text-white line-clamp-2">{news.title}</h3>
                {news.excerpt && <p className="text-xs text-white/55 mt-2 line-clamp-3">{news.excerpt}</p>}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10 text-[11px] text-white/45">
                    <span>{news.source || 'NECROLINK'}</span>
                    <span>{formatRelative(news.published_at)}</span>
                </div>
            </div>
        </Link>
    );
}
