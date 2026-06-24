import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    Home as HomeIcon,
    Calendar,
    Swords,
    Newspaper,
    Trophy,
    Users,
    Gem,
    Images,
    Shield,
    UserPlus,
    Mail,
    Bell,
    Settings,
    LogOut,
    LayoutDashboard,
    Menu,
    UserCircle2,
    User as UserIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/AuthContext';
import { NAV } from '@/constants/testIds';
import { toast } from 'sonner';

const NAV_LINKS = [
    { to: '/', label: 'Home', icon: HomeIcon, testId: NAV.home, end: true },
    { to: '/events', label: 'Events', icon: Calendar, testId: NAV.events },
    { to: '/tournaments', label: 'Tournaments', icon: Swords, testId: NAV.tournaments },
    { to: '/news', label: 'News', icon: Newspaper, testId: NAV.news },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, testId: NAV.leaderboard },
    { to: '/members', label: 'Members', icon: Users, testId: NAV.members },
    { to: '/topup', label: 'Top-Up', icon: Gem, testId: NAV.topup },
    { to: '/gallery', label: 'Gallery', icon: Images, testId: NAV.gallery },
    { to: '/staff', label: 'Staff', icon: Shield, testId: NAV.staff },
    { to: '/recruitment', label: 'Recruitment', icon: UserPlus, testId: NAV.recruitment },
    { to: '/contact', label: 'Contact', icon: Mail, testId: NAV.contact },
];

function RoleBadge({ role }) {
    const map = {
        owner: 'bg-[#b026ff]/15 text-[#b026ff] border-[#b026ff]/30',
        leader: 'bg-[#00d4ff]/15 text-[#00d4ff] border-[#00d4ff]/30',
        admin: 'bg-white/10 text-white border-white/15',
        moderator: 'bg-[#2dffb7]/12 text-[#2dffb7] border-[#2dffb7]/25',
        member: 'bg-white/5 text-white/70 border-white/10',
        recruit: 'bg-[#ffd166]/12 text-[#ffd166] border-[#ffd166]/25',
    };
    return (
        <Badge variant="outline" className={`uppercase text-[10px] tracking-widest font-semibold ${map[role] || map.member}`}>
            {role}
        </Badge>
    );
}

function UserAvatar({ user, size = 'md' }) {
    const s = size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
    return (
        <Avatar className={`${s} ring-2 ring-[#b026ff]/30 hover:ring-[#00d4ff]/60 transition-all`}>
            <AvatarImage src={user?.avatar_url || ''} alt={user?.username || ''} />
            <AvatarFallback className="bg-[#0f0f14] text-white text-sm font-semibold">
                {(user?.username || 'NL').slice(0, 2).toUpperCase()}
            </AvatarFallback>
        </Avatar>
    );
}

export function NLNavbar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout, roleAtLeast } = useAuth();
    const isAdminish = user && (roleAtLeast('admin') || user.role === 'owner');

    const handleLogout = async () => {
        await logout();
        toast.success('Logged out');
        navigate('/');
    };

    return (
        <header
            data-testid={NAV.container}
            className="sticky top-0 z-50 nl-surface border-b border-white/10"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                {/* Logo */}
                <Link to="/" data-testid={NAV.home} className="flex items-center gap-2 group shrink-0">
                    <span className="relative h-2 w-2 rounded-full bg-[#b026ff] shadow-[0_0_18px_rgba(176,38,255,0.7)] nl-pulse" />
                    <span className="font-[Space_Grotesk] font-bold text-xl tracking-tight text-white group-hover:nl-neon-text-blue transition-all">
                        NECRO<span className="nl-neon-text-purple">LINK</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden xl:flex items-center gap-1">
                    {NAV_LINKS.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            end={l.end}
                            data-testid={l.testId}
                            className={({ isActive }) =>
                                `relative px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                                    isActive
                                        ? 'text-white bg-white/5'
                                        : 'text-white/70 hover:text-white hover:bg-white/5'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <span className="relative">
                                    {l.label}
                                    {isActive && (
                                        <motion.span
                                            layoutId="nav-underline"
                                            className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#00d4ff] shadow-[0_0_12px_rgba(0,212,255,0.5)]"
                                        />
                                    )}
                                </span>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Right side */}
                <div className="flex items-center gap-2">
                    {user && (
                        <Button
                            variant="ghost"
                            size="icon"
                            data-testid={NAV.notif}
                            className="relative text-white/70 hover:text-white hover:bg-white/5"
                            onClick={() => toast.info('Notifications coming soon')}
                        >
                            <Bell className="h-4 w-4" />
                        </Button>
                    )}

                    {/* Mobile menu trigger */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="xl:hidden text-white"
                                aria-label="Open menu"
                                data-testid="navbar-mobile-menu"
                            >
                                <Menu className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="bg-[#08080c]/95 border-l border-white/10 text-white w-[300px] overflow-y-auto">
                            <SheetTitle className="text-white/90 font-[Space_Grotesk] mb-4">Menu</SheetTitle>
                            <div className="flex flex-col gap-1">
                                {NAV_LINKS.map((l) => (
                                    <NavLink
                                        key={l.to}
                                        to={l.to}
                                        end={l.end}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-3 py-2.5 rounded-lg ${
                                                isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:text-white hover:bg-white/5'
                                            }`
                                        }
                                    >
                                        <l.icon className="h-4 w-4" />
                                        {l.label}
                                    </NavLink>
                                ))}
                                {!user && (
                                    <>
                                        <div className="h-px bg-white/10 my-2" />
                                        <Link to="/login" data-testid={NAV.login} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5">
                                            <UserIcon className="h-4 w-4" /> Log in
                                        </Link>
                                        <Link to="/register" data-testid={NAV.signup} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white bg-[#00d4ff] hover:bg-[#2a7bff] hover:text-black">
                                            <UserPlus className="h-4 w-4" /> Sign up
                                        </Link>
                                    </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>

                    {/* Auth area */}
                    {!user ? (
                        <div className="hidden xl:flex items-center gap-2">
                            <Link to="/login">
                                <Button variant="ghost" size="sm" data-testid={NAV.login} className="text-white/80 hover:text-white">
                                    Log in
                                </Button>
                            </Link>
                            <Link to="/register">
                                <Button
                                    size="sm"
                                    data-testid={NAV.signup}
                                    className="bg-[#00d4ff] text-black hover:bg-[#2a7bff] hover:shadow-[0_0_28px_rgba(0,212,255,0.35)] font-semibold"
                                >
                                    Sign up
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    data-testid={NAV.userMenu}
                                    className="flex items-center gap-2 rounded-full focus:outline-none nl-focus-ring"
                                >
                                    <UserAvatar user={user} />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-64 bg-[#0a0a10]/95 border border-white/10 text-white backdrop-blur-xl"
                            >
                                <DropdownMenuLabel className="flex flex-col gap-2 py-3">
                                    <div className="flex items-center gap-3">
                                        <UserAvatar user={user} size="lg" />
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold">{user.username}</div>
                                            <div className="text-[11px] text-white/60 truncate">{user.email}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <RoleBadge role={user.role} />
                                        {user.rank && (
                                            <Badge variant="outline" className="text-[10px] border-[#00d4ff]/40 text-[#00d4ff]">
                                                {user.rank}
                                            </Badge>
                                        )}
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-white/10" />
                                <DropdownMenuItem asChild>
                                    <Link to="/profile" data-testid={NAV.profile} className="cursor-pointer">
                                        <UserCircle2 className="h-4 w-4 mr-2" /> My Profile
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link to="/settings" data-testid={NAV.settings} className="cursor-pointer">
                                        <Settings className="h-4 w-4 mr-2" /> Settings
                                    </Link>
                                </DropdownMenuItem>
                                {isAdminish && (
                                    <DropdownMenuItem asChild>
                                        <Link to="/admin" data-testid={NAV.admin} className="cursor-pointer text-[#00d4ff]">
                                            <LayoutDashboard className="h-4 w-4 mr-2" /> Admin Dashboard
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator className="bg-white/10" />
                                <DropdownMenuItem
                                    onClick={handleLogout}
                                    data-testid={NAV.logout}
                                    className="cursor-pointer text-[#ff3b6b] focus:text-[#ff3b6b]"
                                >
                                    <LogOut className="h-4 w-4 mr-2" /> Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>
        </header>
    );
}

export default NLNavbar;
