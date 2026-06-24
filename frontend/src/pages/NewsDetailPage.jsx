import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, CalendarDays } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { CategoryBadge } from '@/components/NLBadges';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NEWS } from '@/constants/testIds';

export default function NewsDetailPage() {
    const { id } = useParams();
    const { data: news, isLoading } = useQuery({
        queryKey: ['news-detail', id],
        queryFn: async () => (await api.get(`/news/${id}`)).data,
    });

    if (isLoading) return <NLLoadingState />;
    if (!news) return <div className="max-w-3xl mx-auto px-4 py-12"><NLEmptyState title="Article not found" hint="This article may have been removed." /></div>;

    const isYouTube = news.source_type === 'youtube';

    return (
        <article data-testid={NEWS.detail} className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Link to="/news" className="inline-flex items-center text-white/60 hover:text-white text-sm mb-6">
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to News
            </Link>

            <div className="flex flex-wrap items-center gap-2 mb-3">
                <CategoryBadge category={news.category} />
                {news.pinned && <Badge variant="outline" className="text-[10px] border-[#ffd166]/40 text-[#ffd166]">PINNED</Badge>}
                {news.featured && <Badge variant="outline" className="text-[10px] border-[#00d4ff]/40 text-[#00d4ff]">FEATURED</Badge>}
            </div>
            <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white leading-tight">{news.title}</h1>
            <div className="flex items-center gap-3 text-sm text-white/55 mt-3">
                <CalendarDays className="h-4 w-4" />
                <span>{formatDateTime(news.published_at)}</span>
                <span>·</span>
                <span>{news.source || 'NECROLINK'}</span>
            </div>

            {/* Image / Video */}
            {isYouTube && news.video_id ? (
                <div className="mt-6 nl-surface rounded-2xl overflow-hidden">
                    <div className="aspect-video">
                        <iframe
                            title={news.title}
                            src={`https://www.youtube.com/embed/${news.video_id}`}
                            className="w-full h-full"
                            allowFullScreen
                        />
                    </div>
                </div>
            ) : news.image_url ? (
                <div className="mt-6 nl-surface rounded-2xl overflow-hidden">
                    <img src={news.image_url} alt={news.title} className="w-full h-auto" />
                </div>
            ) : null}

            {news.excerpt && (
                <p className="mt-6 text-lg text-white/80 leading-relaxed">{news.excerpt}</p>
            )}

            {news.content && news.content !== news.excerpt && (
                <div className="mt-6 text-white/75 leading-relaxed whitespace-pre-line">
                    {news.content}
                </div>
            )}

            {news.tags?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                    {news.tags.map((t) => (
                        <Badge key={t} variant="outline" className="text-[10px] border-white/15 text-white/65">
                            #{t}
                        </Badge>
                    ))}
                </div>
            )}

            {news.source_url && (
                <a href={news.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-8 text-[#00d4ff] hover:underline">
                    Read original on {news.source} <ExternalLink className="h-4 w-4" />
                </a>
            )}
        </article>
    );
}
