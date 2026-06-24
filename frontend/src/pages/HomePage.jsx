import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
    Flame,
    Calendar,
    Newspaper,
    Trophy,
    Users,
    Gem,
    ArrowRight,
    Play,
    Sparkles,
    Swords,
    Zap,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatRelative, formatDate } from '@/lib/format';
import { CategoryBadge, StatusBadge } from '@/components/NLBadges';
import NLCountdown from '@/components/NLCountdown';
import NLLoadingState from '@/components/NLLoadingState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/AuthContext';

function Stat({ icon: Icon, label, value }) {
    return (
        <div className="nl-surface rounded-xl p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#00d4ff]">
                <Icon className="h-4 w-4" />
            </div>
            <div>
                <div className="text-[10px] uppercase tracking-widest text-white/50">{label}</div>
                <div className="font-[Space_Grotesk] font-semibold text-xl text-white">{value}</div>
            </div>
        </div>
    );
}

function FeaturedCard({ news }) {
    if (!news) return null;
    return (
        <Link to={`/news/${news.id}`} className="group nl-surface rounded-2xl overflow-hidden block relative">
            <div className="aspect-[16/9] overflow-hidden bg-black/40">
                {news.image_url ? (
                    <img
                        src={news.image_url}
                        alt={news.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full nl-grid-bg opacity-30" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="flex items-center gap-2 mb-3">
                    <CategoryBadge category={news.category} />
                    {news.pinned && (
                        <Badge variant="outline" className="text-[10px] border-[#ffd166]/40 text-[#ffd166]">
                            PINNED
                        </Badge>
                    )}
                    <span className="text-[11px] text-white/50">{formatRelative(news.published_at)}</span>
                </div>
                <h2 className="font-[Space_Grotesk] text-xl sm:text-2xl font-semibold text-white leading-tight line-clamp-2">
                    {news.title}
                </h2>
                {news.excerpt && (
                    <p className="text-sm text-white/70 mt-2 line-clamp-2 max-w-2xl">
                        {news.excerpt}
                    </p>
                )}
            </div>
        </Link>
    );
}

function VideoTile({ video }) {
    if (!video) {
        return (
            <div className="nl-surface rounded-2xl p-8 flex flex-col items-center justify-center text-center min-h-[260px]">
                <div className="h-12 w-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                    <Play className="h-5 w-5 text-white/60" />
                </div>
                <p className="text-white/60 text-sm">No featured videos yet</p>
            </div>
        );
    }
    const yt = video.video_id
        ? `https://www.youtube.com/embed/${video.video_id}`
        : null;
    return (
        <div className="nl-surface rounded-2xl overflow-hidden">
            <div className="aspect-video bg-black">
                {yt ? (
                    <iframe
                        title={video.title}
                        src={yt}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <a href={video.video_url || video.source_url} target="_blank" rel="noreferrer" className="block w-full h-full">
                        {video.image_url && (
                            <img src={video.image_url} alt={video.title} className="w-full h-full object-cover" />
                        )}
                    </a>
                )}
            </div>
            <div className="p-4">
                <Badge variant="outline" className="text-[10px] border-[#ff3b6b]/40 text-[#ff3b6b] mb-2">
                    LIVE FROM OFFICIAL MLBB
                </Badge>
                <h3 className="font-[Space_Grotesk] text-sm font-semibold text-white line-clamp-2">{video.title}</h3>
            </div>
        </div>
    );
}

function EventStripCard({ ev }) {
    return (
        <Link
            to={`/events/${ev.id}`}
            data-testid={`home-event-${ev.id}`}
            className="nl-surface rounded-xl p-5 block hover:border-white/25 hover:nl-glow-blue transition-all"
        >
            <div className="flex items-start justify-between gap-3 mb-3">
                <StatusBadge status={ev.status} />
                <span className="text-[11px] text-white/50">{formatDate(ev.starts_at, 'MMM d')}</span>
            </div>
            <h3 className="font-[Space_Grotesk] font-semibold text-white text-base line-clamp-1">{ev.title}</h3>
            <p className="text-xs text-white/55 line-clamp-2 mt-1">{ev.description}</p>
            <div className="mt-3 pt-3 border-t border-white/10">
                <NLCountdown to={ev.starts_at} />
            </div>
        </Link>
    );
}

export default function HomePage() {
    const { user } = useAuth();
    const { data, isLoading } = useQuery({
        queryKey: ['home-feed'],
        queryFn: async () => (await api.get('/home/feed')).data,
    });
    const { data: stats } = useQuery({
        queryKey: ['public-stats'],
        queryFn: async () => {
            try {
                const [users, events] = await Promise.all([
                    api.get('/users?limit=1'),
                    api.get('/events?limit=1'),
                ]);
                return { users: users.data.total, events: events.data.total };
            } catch (_) {
                return { users: 0, events: 0 };
            }
        },
    });

    if (isLoading) return <NLLoadingState label="Loading homepage feed..." />;
    const featured = data?.featured_news?.[0] || data?.pinned_news?.[0] || data?.latest_news?.[0];
    const breaking = data?.breaking || [];
    const featuredVideo = data?.featured_video;
    const upcoming = data?.upcoming_events || [];
    const latest = (data?.latest_news || []).slice(0, 6);

    return (
        <div className="relative overflow-hidden">
            {/* Hero glow + grid bg */}
            <div className="pointer-events-none absolute inset-0 nl-hero-glow" />
            <div className="pointer-events-none absolute inset-0 nl-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />

            <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
                {/* HERO */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="lg:col-span-7 flex flex-col justify-center"
                    >
                        <Badge
                            variant="outline"
                            className="self-start text-[10px] uppercase tracking-widest border-[#b026ff]/40 text-[#b026ff] mb-4"
                        >
                            <Sparkles className="h-3 w-3 mr-1" /> The Premier MLBB Community Platform
                        </Badge>
                        <h1 className="font-[Space_Grotesk] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]">
                            Welcome to{' '}
                            <span className="nl-neon-text-purple">NECRO</span>
                            <span className="nl-neon-text-blue">LINK</span>
                        </h1>
                        <p className="text-base sm:text-lg text-white/70 mt-5 max-w-xl leading-relaxed">
                            Compete in tournaments, follow official MLBB news, climb the leaderboard, top up diamonds, and rise through the ranks. Built for serious players, esports fans, and community legends.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-7">
                            {!user ? (
                                <>
                                    <Link to="/register">
                                        <Button
                                            data-testid="home-hero-cta-join"
                                            size="lg"
                                            className="bg-[#00d4ff] text-black hover:bg-[#2a7bff] hover:shadow-[0_0_28px_rgba(0,212,255,0.4)] font-semibold"
                                        >
                                            Join NECROLINK <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </Link>
                                    <Link to="/news">
                                        <Button
                                            data-testid="home-hero-cta-news"
                                            variant="outline"
                                            size="lg"
                                            className="border-white/15 text-white bg-white/5 hover:bg-white/10 hover:border-[#00d4ff]/50"
                                        >
                                            Explore News
                                        </Button>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link to="/events">
                                        <Button
                                            data-testid="home-hero-cta-events"
                                            size="lg"
                                            className="bg-[#00d4ff] text-black hover:bg-[#2a7bff] hover:shadow-[0_0_28px_rgba(0,212,255,0.4)] font-semibold"
                                        >
                                            Browse Events <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </Link>
                                    <Link to="/topup">
                                        <Button variant="outline" size="lg" className="border-white/15 text-white bg-white/5 hover:bg-white/10">
                                            <Gem className="mr-2 h-4 w-4 text-[#b026ff]" /> Top-Up Diamonds
                                        </Button>
                                    </Link>
                                </>
                            )}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
                            <Stat icon={Users} label="Members" value={stats?.users ?? '—'} />
                            <Stat icon={Calendar} label="Events" value={stats?.events ?? '—'} />
                            <Stat icon={Newspaper} label="News Articles" value={data?.latest_news?.length ?? '—'} />
                            <Stat icon={Trophy} label="Ranking" value="Mythic+" />
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.08, duration: 0.5 }}
                        className="lg:col-span-5 flex flex-col gap-4"
                    >
                        <FeaturedCard news={featured} />
                        <VideoTile video={featuredVideo} />
                    </motion.div>
                </div>
            </section>

            {/* BREAKING NEWS STRIP */}
            {breaking?.length > 0 && (
                <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                    <div className="flex items-center gap-2 mb-4">
                        <Flame className="h-4 w-4 text-[#ff3b6b]" />
                        <h2 className="font-[Space_Grotesk] text-xl font-semibold text-white">Breaking MLBB Updates</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {breaking.slice(0, 3).map((n) => (
                            <Link
                                key={n.id}
                                to={`/news/${n.id}`}
                                data-testid={`home-breaking-${n.id}`}
                                className="nl-surface rounded-xl overflow-hidden group block"
                            >
                                <div className="aspect-[16/9] overflow-hidden bg-black/40">
                                    {n.image_url ? (
                                        <img src={n.image_url} alt="" className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full nl-grid-bg opacity-30" />
                                    )}
                                </div>
                                <div className="p-4">
                                    <CategoryBadge category={n.category} />
                                    <h3 className="font-[Space_Grotesk] text-base font-semibold text-white mt-2 line-clamp-2">{n.title}</h3>
                                    <p className="text-[11px] text-white/50 mt-1">{formatRelative(n.published_at)}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* UPCOMING EVENTS */}
            <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <div className="flex items-end justify-between mb-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-[#00d4ff]" />
                            <h2 className="font-[Space_Grotesk] text-xl font-semibold text-white">Upcoming Events</h2>
                        </div>
                        <p className="text-sm text-white/55 mt-1">Sign up. Show up. Bring the squad.</p>
                    </div>
                    <Link to="/events" className="text-[#00d4ff] text-sm hover:underline">
                        View all →
                    </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {upcoming.slice(0, 6).map((ev) => (
                        <EventStripCard key={ev.id} ev={ev} />
                    ))}
                    {upcoming.length === 0 && (
                        <div className="col-span-full text-center text-white/55 nl-surface rounded-xl p-10">
                            No upcoming events. Check back soon.
                        </div>
                    )}
                </div>
            </section>

            {/* LATEST NEWS GRID */}
            <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                <div className="flex items-end justify-between mb-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <Newspaper className="h-4 w-4 text-[#b026ff]" />
                            <h2 className="font-[Space_Grotesk] text-xl font-semibold text-white">Latest News</h2>
                        </div>
                        <p className="text-sm text-white/55 mt-1">Official MLBB, esports recaps, and NECROLINK insights.</p>
                    </div>
                    <Link to="/news" className="text-[#00d4ff] text-sm hover:underline">View all →</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {latest.map((n) => (
                        <Link
                            key={n.id}
                            to={`/news/${n.id}`}
                            data-testid={`home-latest-${n.id}`}
                            className="group nl-surface rounded-xl overflow-hidden block"
                        >
                            <div className="aspect-[16/10] overflow-hidden bg-black/40">
                                {n.image_url ? (
                                    <img src={n.image_url} alt="" className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                                ) : (
                                    <div className="w-full h-full nl-grid-bg opacity-30" />
                                )}
                            </div>
                            <div className="p-4">
                                <CategoryBadge category={n.category} />
                                <h3 className="font-[Space_Grotesk] text-sm font-semibold text-white mt-2 line-clamp-2">{n.title}</h3>
                                <div className="flex items-center justify-between mt-3 text-[11px] text-white/45">
                                    <span>{n.source || 'NECROLINK'}</span>
                                    <span>{formatRelative(n.published_at)}</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* CTA: Recruitment */}
            <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="nl-surface-2 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 nl-glow-purple">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-xl bg-[#b026ff]/15 border border-[#b026ff]/30 flex items-center justify-center">
                            <Zap className="h-6 w-6 text-[#b026ff]" />
                        </div>
                        <div>
                            <h3 className="font-[Space_Grotesk] text-xl font-semibold text-white">Recruit-ready and rank-hungry?</h3>
                            <p className="text-sm text-white/65 mt-1">Apply for NECROLINK and join the most active MLBB community.</p>
                        </div>
                    </div>
                    <Link to="/recruitment">
                        <Button data-testid="home-recruitment-cta" size="lg" className="bg-[#b026ff] hover:bg-[#7c3aed] text-black font-semibold hover:shadow-[0_0_28px_rgba(176,38,255,0.4)]">
                            Apply Now <Swords className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </section>
        </div>
    );
}
