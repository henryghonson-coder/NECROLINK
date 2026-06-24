import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Mail, Trophy } from 'lucide-react';

export function NLFooter() {
    return (
        <footer className="mt-24 border-t border-white/10 bg-black/80 backdrop-blur-xl relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="h-2 w-2 rounded-full bg-[#b026ff] shadow-[0_0_18px_rgba(176,38,255,0.7)]" />
                            <span className="font-[Space_Grotesk] font-bold text-xl tracking-tight text-white">
                                NECRO<span className="nl-neon-text-purple">LINK</span>
                            </span>
                        </div>
                        <p className="text-sm text-white/60 leading-relaxed max-w-md">
                            The premier MLBB community platform. Compete in tournaments, follow official news, top up diamonds, and rise through the ranks.
                        </p>
                    </div>
                    <div>
                        <h4 className="text-xs uppercase tracking-widest text-white/50 mb-3">Community</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/events" className="text-white/70 hover:text-[#00d4ff]">Events</Link></li>
                            <li><Link to="/tournaments" className="text-white/70 hover:text-[#00d4ff]">Tournaments</Link></li>
                            <li><Link to="/leaderboard" className="text-white/70 hover:text-[#00d4ff]">Leaderboard</Link></li>
                            <li><Link to="/staff" className="text-white/70 hover:text-[#00d4ff]">Staff</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-xs uppercase tracking-widest text-white/50 mb-3">Resources</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/news" className="text-white/70 hover:text-[#00d4ff]">News Center</Link></li>
                            <li><Link to="/topup" className="text-white/70 hover:text-[#00d4ff]">Top-Up Center</Link></li>
                            <li><Link to="/recruitment" className="text-white/70 hover:text-[#00d4ff]">Recruitment</Link></li>
                            <li><Link to="/contact" className="text-white/70 hover:text-[#00d4ff]">Contact</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <p className="text-xs text-white/40">
                        © {new Date().getFullYear()} NECROLINK · Independent MLBB community. Not affiliated with Moonton.
                    </p>
                    <div className="flex items-center gap-4 text-white/50">
                        <a href="mailto:hello@necrolink.com" className="hover:text-white"><Mail className="h-4 w-4" /></a>
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white"><Github className="h-4 w-4" /></a>
                        <a href="https://www.mobilelegends.com/" target="_blank" rel="noreferrer" className="hover:text-white inline-flex items-center gap-1 text-xs">
                            <Trophy className="h-3.5 w-3.5" /> Official MLBB
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default NLFooter;
