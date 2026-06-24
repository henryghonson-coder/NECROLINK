import React from 'react';
import { Badge } from '@/components/ui/badge';

const ROLE_STYLES = {
    owner: 'bg-[#b026ff]/15 text-[#b026ff] border-[#b026ff]/30',
    leader: 'bg-[#00d4ff]/15 text-[#00d4ff] border-[#00d4ff]/30',
    admin: 'bg-white/10 text-white border-white/15',
    moderator: 'bg-[#2dffb7]/12 text-[#2dffb7] border-[#2dffb7]/25',
    member: 'bg-white/5 text-white/70 border-white/10',
    recruit: 'bg-[#ffd166]/12 text-[#ffd166] border-[#ffd166]/25',
};

const CATEGORY_STYLES = {
    'Patch Notes': 'border-[#00d4ff]/40 text-[#00d4ff]',
    'Hero Releases': 'border-[#b026ff]/40 text-[#b026ff]',
    'Hero Revamps': 'border-[#7c3aed]/40 text-[#7c3aed]',
    'New Skins': 'border-[#2a7bff]/40 text-[#2a7bff]',
    Events: 'border-[#ffd166]/40 text-[#ffd166]',
    Collaborations: 'border-white/25 text-white/80',
    Esports: 'border-[#2dffb7]/35 text-[#2dffb7]',
    'Community News': 'border-white/20 text-white/70',
    'NECROLINK News': 'border-[#b026ff]/35 text-[#b026ff]',
};

export function RoleBadge({ role }) {
    return (
        <Badge
            variant="outline"
            className={`uppercase text-[10px] tracking-widest font-semibold ${ROLE_STYLES[role] || ROLE_STYLES.member}`}
        >
            {role}
        </Badge>
    );
}

export function CategoryBadge({ category }) {
    const style = CATEGORY_STYLES[category] || 'border-white/20 text-white/70';
    return (
        <Badge variant="outline" className={`text-[10px] uppercase tracking-wider ${style}`}>
            {category}
        </Badge>
    );
}

export function StatusBadge({ status }) {
    const map = {
        upcoming: 'bg-[#00d4ff]/15 text-[#00d4ff] border-[#00d4ff]/30',
        ongoing: 'bg-[#2dffb7]/15 text-[#2dffb7] border-[#2dffb7]/30 nl-pulse',
        completed: 'bg-white/5 text-white/60 border-white/10',
        cancelled: 'bg-[#ff3b6b]/15 text-[#ff3b6b] border-[#ff3b6b]/30',
        approved: 'bg-[#2dffb7]/15 text-[#2dffb7] border-[#2dffb7]/30',
        pending: 'bg-[#ffd166]/15 text-[#ffd166] border-[#ffd166]/30',
        rejected: 'bg-[#ff3b6b]/15 text-[#ff3b6b] border-[#ff3b6b]/30',
    };
    return (
        <Badge variant="outline" className={`text-[10px] uppercase tracking-wider ${map[status] || map.upcoming}`}>
            {status}
        </Badge>
    );
}
