import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Swords, Users, Trophy, Globe, Crown, Play } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useAuth } from '@/lib/AuthContext';
import NLLoadingState from '@/components/NLLoadingState';
import NLEmptyState from '@/components/NLEmptyState';

export default function TournamentDetailPage() {
    const { id } = useParams();
    const { user, has } = useAuth();
    const qc = useQueryClient();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ team_name: '', captain_mlbb_id: '', roster: '' });

    const { data: t, isLoading } = useQuery({
        queryKey: ['tournament', id],
        queryFn: async () => (await api.get(`/tournaments/${id}`)).data,
    });

    const register = useMutation({
        mutationFn: async () => (await api.post(`/tournaments/${id}/register`, {
            team_name: form.team_name,
            captain_mlbb_id: form.captain_mlbb_id || undefined,
            roster: form.roster.split(',').map((s) => s.trim()).filter(Boolean),
        })).data,
        onSuccess: () => { toast.success('Team registered!'); setOpen(false); qc.invalidateQueries({ queryKey: ['tournament', id] }); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });

    const generate = useMutation({
        mutationFn: async () => (await api.post(`/tournaments/${id}/generate-bracket`)).data,
        onSuccess: () => { toast.success('Bracket generated!'); qc.invalidateQueries({ queryKey: ['tournament', id] }); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });

    if (isLoading) return <NLLoadingState />;
    if (!t) return <div className="max-w-3xl mx-auto px-4 py-12"><NLEmptyState title="Tournament not found" /></div>;

    const teams = t.teams || [];
    const matches = t.matches || [];
    const myTeam = teams.find((tm) => tm.captain_id === user?.user_id);
    const canBuildBracket = has('tournaments.manage_brackets') && teams.length >= 2 && matches.length === 0;

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Link to="/tournaments" className="inline-flex items-center text-white/60 hover:text-white text-sm mb-6"><ArrowLeft className="h-4 w-4 mr-2" /> Tournaments</Link>

            <div className="nl-surface rounded-2xl overflow-hidden">
                <div className="aspect-[21/9] bg-black/40 relative">
                    {t.banner_url ? <img src={t.banner_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full nl-grid-bg opacity-30" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5">
                        <Badge variant="outline" className="text-[10px] uppercase border-[#b026ff]/40 text-[#b026ff] mb-2">{t.format.replace('_', ' ')}</Badge>
                        <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white">{t.title}</h1>
                        <div className="flex items-center gap-4 mt-2 text-sm text-white/70">
                            <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> {t.region}</span>
                            <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {teams.length} / {t.max_teams}</span>
                            {t.prize_pool && <span className="inline-flex items-center gap-1 text-[#ffd166]"><Trophy className="h-3.5 w-3.5" /> {t.prize_pool}</span>}
                        </div>
                    </div>
                </div>
                <div className="p-6 sm:p-8">
                    <Tabs defaultValue="overview">
                        <TabsList className="bg-white/5 border border-white/10">
                            <TabsTrigger value="overview" data-testid="tournament-tab-overview">Overview</TabsTrigger>
                            <TabsTrigger value="bracket" data-testid="tournament-tab-bracket">Bracket</TabsTrigger>
                            <TabsTrigger value="teams" data-testid="tournament-tab-teams">Teams ({teams.length})</TabsTrigger>
                            <TabsTrigger value="rules" data-testid="tournament-tab-rules">Rules</TabsTrigger>
                        </TabsList>
                        <TabsContent value="overview" className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2">
                                <h3 className="font-[Space_Grotesk] font-semibold text-white text-lg mb-2">About</h3>
                                <p className="text-white/75 leading-relaxed whitespace-pre-line">{t.description}</p>
                                <div className="grid grid-cols-2 gap-3 mt-6">
                                    <Stat label="Starts" value={formatDateTime(t.starts_at)} />
                                    {t.ends_at && <Stat label="Ends" value={formatDateTime(t.ends_at)} />}
                                    <Stat label="Format" value={t.format.replace('_', ' ')} />
                                    <Stat label="Region" value={t.region} />
                                </div>
                            </div>
                            <div>
                                <div className="nl-surface-2 rounded-xl p-5">
                                    {t.status === 'completed' && t.champion_team_id ? (
                                        <div className="flex flex-col items-center text-center">
                                            <Crown className="h-8 w-8 text-[#ffd166] mb-2" />
                                            <div className="text-[11px] uppercase tracking-widest text-white/55">Champion</div>
                                            <div className="font-[Space_Grotesk] text-white font-semibold mt-1">{teams.find((tm) => tm.id === t.champion_team_id)?.team_name || 'TBD'}</div>
                                        </div>
                                    ) : !user ? (
                                        <Link to="/login"><Button data-testid="tournament-login-cta" className="w-full bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">Log in to Register</Button></Link>
                                    ) : myTeam ? (
                                        <div>
                                            <div className="text-[11px] uppercase tracking-widest text-white/55 mb-1">Your Team</div>
                                            <div className="font-[Space_Grotesk] font-semibold text-white">{myTeam.team_name}</div>
                                            <div className="text-xs text-white/55 mt-1">{myTeam.wins}W / {myTeam.losses}L</div>
                                        </div>
                                    ) : t.status === 'registration_open' ? (
                                        <Dialog open={open} onOpenChange={setOpen}>
                                            <DialogTrigger asChild>
                                                <Button data-testid="tournament-register-button" className="w-full bg-[#b026ff] hover:bg-[#7c3aed] text-black font-semibold">
                                                    <Swords className="h-4 w-4 mr-2" /> Register Team
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="bg-[#0a0a10] border-white/10 text-white">
                                                <DialogHeader><DialogTitle>Register your team</DialogTitle></DialogHeader>
                                                <div className="space-y-4">
                                                    <div>
                                                        <Label className="text-white/70 text-xs uppercase tracking-widest">Team Name</Label>
                                                        <Input data-testid="team-name-input" value={form.team_name} onChange={(e) => setForm({ ...form, team_name: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                                                    </div>
                                                    <div>
                                                        <Label className="text-white/70 text-xs uppercase tracking-widest">Captain MLBB ID</Label>
                                                        <Input data-testid="team-mlbb-input" value={form.captain_mlbb_id} onChange={(e) => setForm({ ...form, captain_mlbb_id: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                                                    </div>
                                                    <div>
                                                        <Label className="text-white/70 text-xs uppercase tracking-widest">Roster (usernames, comma-separated)</Label>
                                                        <Input data-testid="team-roster-input" value={form.roster} onChange={(e) => setForm({ ...form, roster: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" placeholder="player1, player2, player3..." />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button data-testid="team-register-submit" onClick={() => register.mutate()} disabled={!form.team_name || register.isPending} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">Register</Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    ) : (
                                        <div className="text-sm text-white/60 text-center">Registration closed</div>
                                    )}
                                    {canBuildBracket && (
                                        <Button data-testid="tournament-generate-bracket" onClick={() => generate.mutate()} className="w-full mt-3 bg-white/5 border border-white/10 text-white hover:bg-white/10">
                                            <Play className="h-4 w-4 mr-2" /> Generate Bracket
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="bracket" className="mt-6">
                            <BracketView matches={matches} teams={teams} canEdit={has('tournaments.manage_brackets')} tournamentId={t.id} />
                        </TabsContent>
                        <TabsContent value="teams" className="mt-6">
                            <TeamsList teams={teams} />
                        </TabsContent>
                        <TabsContent value="rules" className="mt-6">
                            <div className="nl-surface rounded-xl p-5 text-white/75 whitespace-pre-line">{t.rules || 'Standard MLBB tournament rules apply. Best of 1 in qualifiers, Best of 3 from quarter-finals.'}</div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}

function Stat({ label, value }) {
    return (
        <div className="nl-surface rounded-lg p-3">
            <div className="text-[10px] uppercase tracking-widest text-white/50">{label}</div>
            <div className="text-sm text-white mt-0.5">{value}</div>
        </div>
    );
}

function TeamsList({ teams }) {
    if (!teams.length) return <NLEmptyState icon={Users} title="No teams yet" hint="Be the first to register." />;
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map((t) => (
                <div key={t.id} data-testid={`team-row-${t.id}`} className="nl-surface rounded-xl p-4">
                    <div className="font-[Space_Grotesk] font-semibold text-white">{t.team_name}</div>
                    <div className="text-xs text-white/55 mt-1">Captain: {t.captain_username}</div>
                    {t.roster?.length > 0 && <div className="text-[11px] text-white/45 mt-1">{t.roster.join(', ')}</div>}
                    <div className="flex items-center gap-3 mt-2 text-xs">
                        <span className="text-[#2dffb7]">{t.wins}W</span>
                        <span className="text-[#ff3b6b]">{t.losses}L</span>
                    </div>
                </div>
            ))}
        </div>
    );
}

function BracketView({ matches, teams, canEdit, tournamentId }) {
    if (!matches.length) {
        return <NLEmptyState icon={Swords} title="No bracket yet" hint="Admin will generate the bracket once registration closes." />;
    }
    const teamMap = Object.fromEntries(teams.map((t) => [t.id, t]));
    const rounds = {};
    matches.forEach((m) => {
        rounds[m.round] = rounds[m.round] || [];
        rounds[m.round].push(m);
    });
    const sortedRounds = Object.keys(rounds).map(Number).sort((a, b) => a - b);
    return (
        <div className="overflow-x-auto pb-2">
            <div className="flex gap-4 min-w-fit">
                {sortedRounds.map((r) => (
                    <div key={r} className="flex-shrink-0" style={{ minWidth: 240 }}>
                        <div className="text-[11px] uppercase tracking-widest text-white/50 mb-3">Round {r}</div>
                        <div className="space-y-3">
                            {rounds[r].sort((a, b) => a.match_index - b.match_index).map((m) => (
                                <MatchCard key={m.id} m={m} teamMap={teamMap} canEdit={canEdit} tournamentId={tournamentId} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function MatchCard({ m, teamMap, canEdit, tournamentId }) {
    const qc = useQueryClient();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ score_a: 0, score_b: 0 });
    const ta = teamMap[m.team_a_id];
    const tb = teamMap[m.team_b_id];
    const submit = useMutation({
        mutationFn: async () => (await api.put(`/tournaments/${tournamentId}/matches/${m.id}/result`, {
            score_a: Number(form.score_a),
            score_b: Number(form.score_b),
        })).data,
        onSuccess: () => { toast.success('Result saved'); setOpen(false); qc.invalidateQueries({ queryKey: ['tournament', tournamentId] }); },
        onError: (e) => toast.error(e?.response?.data?.detail || 'Failed'),
    });
    const isWinner = (teamId) => m.winner_team_id === teamId;
    const cardCls = m.status === 'completed' ? 'border-[#b026ff]/30 ring-1 ring-[#b026ff]/20' : m.status === 'scheduled' ? 'border-[#00d4ff]/30' : 'border-white/10';
    return (
        <div data-testid={`match-card-${m.id}`} className={`nl-surface rounded-xl p-3 border ${cardCls}`}>
            <div className={`flex items-center justify-between gap-2 ${isWinner(m.team_a_id) ? 'text-[#2dffb7]' : 'text-white/85'}`}>
                <span className="text-sm truncate">{ta?.team_name || (m.team_a_id ? 'TBD' : (m.status === 'bye' ? 'BYE' : 'TBD'))}</span>
                <span data-mono className="font-mono text-sm">{m.score_a}</span>
            </div>
            <div className="my-1.5 h-px bg-white/10" />
            <div className={`flex items-center justify-between gap-2 ${isWinner(m.team_b_id) ? 'text-[#2dffb7]' : 'text-white/85'}`}>
                <span className="text-sm truncate">{tb?.team_name || (m.team_b_id ? 'TBD' : (m.status === 'bye' ? 'BYE' : 'TBD'))}</span>
                <span data-mono className="font-mono text-sm">{m.score_b}</span>
            </div>
            {canEdit && m.team_a_id && m.team_b_id && m.status !== 'completed' && (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button data-testid={`match-result-button-${m.id}`} size="sm" className="w-full mt-2 h-7 text-[11px] bg-white/5 hover:bg-white/10 text-white border border-white/10">Submit result</Button>
                    </DialogTrigger>
                    <DialogContent className="bg-[#0a0a10] border-white/10 text-white max-w-md">
                        <DialogHeader><DialogTitle>Submit Match Result</DialogTitle></DialogHeader>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label className="text-white/70 text-xs uppercase tracking-widest">{ta?.team_name}</Label>
                                <Input data-testid={`score-a-input-${m.id}`} type="number" min="0" value={form.score_a} onChange={(e) => setForm({ ...form, score_a: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                            </div>
                            <div>
                                <Label className="text-white/70 text-xs uppercase tracking-widest">{tb?.team_name}</Label>
                                <Input data-testid={`score-b-input-${m.id}`} type="number" min="0" value={form.score_b} onChange={(e) => setForm({ ...form, score_b: e.target.value })} className="bg-black/40 border-white/10 text-white mt-1.5" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button data-testid={`match-save-${m.id}`} onClick={() => submit.mutate()} className="bg-[#00d4ff] hover:bg-[#2a7bff] text-black font-semibold">Save</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
