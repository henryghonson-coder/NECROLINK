import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Calendar, MapPin, Users, CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { StatusBadge, CategoryBadge } from '@/components/NLBadges';
import NLCountdown from '@/components/NLCountdown';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import { EVENTS } from '@/constants/testIds';

export default function EventDetailPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const qc = useQueryClient();

    const { data: event, isLoading } = useQuery({
        queryKey: ['event', id],
        queryFn: async () => (await api.get(`/events/${id}`)).data,
    });
    const { data: myRegs } = useQuery({
        queryKey: ['my-registrations'],
        queryFn: async () => (await api.get('/me/registrations')).data,
        enabled: !!user,
    });
    const myReg = myRegs?.items?.find((r) => r.event_id === id);

    const register = useMutation({
        mutationFn: async () => (await api.post(`/events/${id}/register`)).data,
        onSuccess: (d) => {
            toast.success(d.status === 'pending' ? 'Registration pending approval' : 'Registered successfully!');
            qc.invalidateQueries({ queryKey: ['my-registrations'] });
            qc.invalidateQueries({ queryKey: ['event', id] });
        },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Registration failed'),
    });

    const cancel = useMutation({
        mutationFn: async () => (await api.delete(`/events/${id}/register`)).data,
        onSuccess: () => {
            toast.success('Registration cancelled');
            qc.invalidateQueries({ queryKey: ['my-registrations'] });
            qc.invalidateQueries({ queryKey: ['event', id] });
        },
    });

    if (isLoading) return <NLLoadingState />;
    if (!event)
        return (
            <div className="max-w-3xl mx-auto px-4 py-12">
                <NLEmptyState title="Event not found" />
            </div>
        );

    return (
        <div data-testid={EVENTS.detail} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Link to="/events" className="inline-flex items-center text-white/60 hover:text-white text-sm mb-6">
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Events
            </Link>

            <div className="nl-surface rounded-2xl overflow-hidden">
                <div className="aspect-[21/9] bg-black/40 relative">
                    {event.banner_url ? (
                        <img src={event.banner_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full nl-grid-bg opacity-30" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5">
                        <div className="flex items-center gap-2 mb-2">
                            <StatusBadge status={event.status} />
                            {event.category && <CategoryBadge category={event.category} />}
                        </div>
                        <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">{event.title}</h1>
                    </div>
                </div>

                <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <h3 className="font-[Space_Grotesk] font-semibold text-white text-lg mb-2">About</h3>
                        <p className="text-white/75 leading-relaxed whitespace-pre-line">{event.description}</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                            <div className="nl-surface rounded-lg p-4">
                                <div className="text-[11px] uppercase tracking-widest text-white/50 flex items-center gap-2"><Calendar className="h-3.5 w-3.5" /> Starts</div>
                                <div className="text-sm text-white mt-1">{formatDateTime(event.starts_at)}</div>
                            </div>
                            {event.ends_at && (
                                <div className="nl-surface rounded-lg p-4">
                                    <div className="text-[11px] uppercase tracking-widest text-white/50 flex items-center gap-2"><Calendar className="h-3.5 w-3.5" /> Ends</div>
                                    <div className="text-sm text-white mt-1">{formatDateTime(event.ends_at)}</div>
                                </div>
                            )}
                            {event.location && (
                                <div className="nl-surface rounded-lg p-4">
                                    <div className="text-[11px] uppercase tracking-widest text-white/50 flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Location</div>
                                    <div className="text-sm text-white mt-1">{event.location}</div>
                                </div>
                            )}
                            {event.max_participants && (
                                <div className="nl-surface rounded-lg p-4">
                                    <div className="text-[11px] uppercase tracking-widest text-white/50 flex items-center gap-2"><Users className="h-3.5 w-3.5" /> Capacity</div>
                                    <div className="text-sm text-white mt-1">{event.participant_count || 0} / {event.max_participants}</div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div>
                        <div className="nl-surface-2 rounded-xl p-5 sticky top-24">
                            <div className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Countdown</div>
                            <NLCountdown to={event.starts_at} />
                            <div className="mt-5">
                                {!user ? (
                                    <Link to="/login">
                                        <Button data-testid={EVENTS.registerBtn} className="w-full bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">
                                            Log in to Register
                                        </Button>
                                    </Link>
                                ) : myReg ? (
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center gap-2 text-sm text-white/80">
                                            <CheckCircle2 className="h-4 w-4 text-[#2dffb7]" /> {myReg.status === 'pending' ? 'Pending approval' : 'Registered'}
                                        </div>
                                        <Button
                                            data-testid="event-cancel-registration"
                                            onClick={() => cancel.mutate()}
                                            variant="outline"
                                            className="border-white/15 text-white hover:bg-white/5"
                                        >
                                            <X className="h-4 w-4 mr-2" /> Cancel registration
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        data-testid={EVENTS.registerBtn}
                                        onClick={() => register.mutate()}
                                        disabled={register.isPending}
                                        className="w-full bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold"
                                    >
                                        {register.isPending ? 'Registering...' : event.requires_approval ? 'Request to Join' : 'Register Now'}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
