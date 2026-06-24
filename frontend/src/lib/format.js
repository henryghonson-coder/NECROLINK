import { formatDistanceToNow, format, parseISO, isFuture, isPast, differenceInSeconds } from 'date-fns';

export const formatRelative = (iso) => {
    if (!iso) return '';
    try {
        return formatDistanceToNow(parseISO(iso), { addSuffix: true });
    } catch {
        return '';
    }
};

export const formatDate = (iso, fmt = 'MMM d, yyyy') => {
    if (!iso) return '';
    try {
        return format(parseISO(iso), fmt);
    } catch {
        return '';
    }
};

export const formatDateTime = (iso) => {
    if (!iso) return '';
    try {
        return format(parseISO(iso), "MMM d, yyyy 'at' h:mm a");
    } catch {
        return '';
    }
};

export const countdownParts = (iso) => {
    if (!iso) return null;
    try {
        const target = parseISO(iso);
        const secs = differenceInSeconds(target, new Date());
        const sign = secs < 0 ? -1 : 1;
        const total = Math.abs(secs);
        const days = Math.floor(total / 86400);
        const hours = Math.floor((total % 86400) / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        const seconds = total % 60;
        return { days, hours, minutes, seconds, sign, isPast: sign < 0 };
    } catch {
        return null;
    }
};

export { parseISO, isFuture, isPast };
