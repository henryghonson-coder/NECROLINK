import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Gem, ShoppingBag, Crown, Sparkles, Star, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';
import { formatRelative } from '@/lib/format';

const CATEGORY_META = {
    diamonds: { label: 'Diamonds', icon: Gem, accent: '#00d4ff' },
    weekly_pass: { label: 'Weekly Pass', icon: Star, accent: '#ffd166' },
    starlight: { label: 'Starlight', icon: Crown, accent: '#b026ff' },
    event_pass: { label: 'Event Pass', icon: Sparkles, accent: '#2dffb7' },
    other: { label: 'Other', icon: ShoppingBag, accent: '#ffffff' },
};

export default function TopUpPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [selected, setSelected] = useState(null);
    const [mlbbId, setMlbbId] = useState(user?.mlbb_id || '');

    const { data, isLoading } = useQuery({
        queryKey: ['products'],
        queryFn: async () => (await api.get('/products')).data,
    });
    const { data: orders } = useQuery({
        queryKey: ['my-orders'],
        queryFn: async () => (await api.get('/me/orders')).data,
        enabled: !!user,
    });

    const checkout = useMutation({
        mutationFn: async () => (await api.post('/payments/checkout', {
            product_id: selected.id,
            mlbb_id: mlbbId || undefined,
            origin_url: window.location.origin,
        })).data,
        onSuccess: (data) => {
            if (data?.checkout_url) {
                window.location.href = data.checkout_url;
            } else {
                toast.error('Could not start checkout');
            }
        },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Checkout failed'),
    });

    if (isLoading) return <NLLoadingState />;
    const products = data?.items || [];
    const groups = products.reduce((acc, p) => {
        (acc[p.category] = acc[p.category] || []).push(p);
        return acc;
    }, {});

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center gap-3 mb-3">
                <Gem className="h-5 w-5 text-[#b026ff]" />
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">Top-Up Center</h1>
            </div>
            <p className="text-white/60 max-w-2xl">Diamonds, Weekly Pass, Starlight Membership and Event Passes — secure checkout via Stripe.</p>

            <div className="mt-8 space-y-10">
                {Object.entries(groups).map(([cat, list]) => {
                    const meta = CATEGORY_META[cat] || CATEGORY_META.other;
                    return (
                        <section key={cat}>
                            <div className="flex items-center gap-2 mb-4">
                                <meta.icon className="h-4 w-4" style={{ color: meta.accent }} />
                                <h2 className="font-[Space_Grotesk] text-xl font-semibold text-white">{meta.label}</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {list.map((p) => (
                                    <div key={p.id} data-testid={`product-card-${p.id}`} className="nl-surface rounded-xl overflow-hidden flex flex-col group hover:border-white/25 hover:nl-glow-purple transition-all">
                                        <div className="aspect-[4/3] overflow-hidden bg-black/40 relative">
                                            {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500" /> : <div className="w-full h-full nl-grid-bg opacity-30" />}
                                            {p.featured && <Badge variant="outline" className="absolute top-2 right-2 text-[10px] border-[#ffd166]/40 text-[#ffd166] bg-black/70">FEATURED</Badge>}
                                            <meta.icon className="absolute bottom-2 left-2 h-8 w-8 nl-float" style={{ color: meta.accent, filter: `drop-shadow(0 0 12px ${meta.accent}88)` }} />
                                        </div>
                                        <div className="p-4 flex flex-col flex-1">
                                            <h3 className="font-[Space_Grotesk] font-semibold text-white">{p.name}</h3>
                                            {p.bonus && <div className="text-[11px] uppercase tracking-widest text-[#2dffb7] mt-1">{p.bonus}</div>}
                                            {p.description && <p className="text-xs text-white/55 mt-1 line-clamp-2">{p.description}</p>}
                                            <div className="mt-3 flex items-end justify-between">
                                                <div>
                                                    <div className="text-[10px] uppercase tracking-widest text-white/45">Price</div>
                                                    <div className="font-[Space_Grotesk] text-xl text-white font-semibold" data-mono>${p.price.toFixed(2)}</div>
                                                </div>
                                                <Button
                                                    data-testid={`buy-button-${p.id}`}
                                                    onClick={() => { setSelected(p); }}
                                                    size="sm"
                                                    className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold"
                                                >
                                                    Buy <ArrowRight className="h-3.5 w-3.5 ml-1" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>

            {user && orders?.items?.length > 0 && (
                <section className="mt-12">
                    <h2 className="font-[Space_Grotesk] text-xl font-semibold text-white mb-4">Recent Orders</h2>
                    <div className="nl-surface rounded-xl divide-y divide-white/5">
                        {(orders.items || []).slice(0, 10).map((o) => (
                            <div key={o.id} data-testid={`order-row-${o.id}`} className="p-4 flex items-center justify-between gap-3">
                                <div>
                                    <div className="text-white font-medium">{o.product_name}</div>
                                    <div className="text-[11px] text-white/45">{formatRelative(o.created_at)}</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-sm text-white/80" data-mono>${o.amount?.toFixed?.(2) || o.amount}</div>
                                    <OrderStatusBadge status={o.payment_status} />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
                <DialogContent className="bg-[#0a0a10] border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Checkout — {selected?.name}</DialogTitle>
                        <DialogDescription className="text-white/55">Secure checkout via Stripe. You’ll be redirected to complete payment.</DialogDescription>
                    </DialogHeader>
                    {!user ? (
                        <div className="text-sm text-white/80">Please <Link to="/login" className="text-[#00d4ff] underline">log in</Link> to complete a purchase.</div>
                    ) : (
                        <div className="space-y-4">
                            <div className="nl-surface rounded-lg p-3 flex items-center justify-between">
                                <span className="text-white/70">Amount</span>
                                <span data-mono className="font-mono text-white text-lg">${selected?.price?.toFixed?.(2)}</span>
                            </div>
                            <div>
                                <Label className="text-white/70 text-xs uppercase tracking-widest">MLBB ID (where to deliver)</Label>
                                <Input data-testid="checkout-mlbb-input" value={mlbbId} onChange={(e) => setMlbbId(e.target.value)} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="e.g. 123456789(1234)" />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        {user && (
                            <Button
                                data-testid="checkout-confirm-button"
                                onClick={() => checkout.mutate()}
                                disabled={checkout.isPending}
                                className="bg-[#b026ff] hover:bg-[#7c3aed] text-black font-semibold"
                            >
                                {checkout.isPending ? 'Redirecting...' : 'Continue to Payment'}
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function OrderStatusBadge({ status }) {
    const map = {
        paid: 'border-[#2dffb7]/40 text-[#2dffb7] bg-[#2dffb7]/10',
        unpaid: 'border-[#ffd166]/40 text-[#ffd166] bg-[#ffd166]/10',
        expired: 'border-white/20 text-white/60',
        failed: 'border-[#ff3b6b]/40 text-[#ff3b6b] bg-[#ff3b6b]/10',
    };
    return <Badge variant="outline" className={`text-[10px] uppercase tracking-wider ${map[status] || map.unpaid}`}>{status}</Badge>;
}
