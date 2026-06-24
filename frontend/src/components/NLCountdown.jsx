import React, { useEffect, useState } from 'react';
import { countdownParts } from '@/lib/format';

function Cell({ value, label }) {
    return (
        <div className="flex flex-col items-center min-w-[52px]">
            <span data-mono className="font-mono text-2xl sm:text-3xl text-white font-semibold tracking-wider">
                {String(value).padStart(2, '0')}
            </span>
            <span className="text-[10px] uppercase tracking-widest text-white/50 mt-0.5">{label}</span>
        </div>
    );
}

export function NLCountdown({ to }) {
    const [parts, setParts] = useState(countdownParts(to));
    useEffect(() => {
        const id = setInterval(() => setParts(countdownParts(to)), 1000);
        return () => clearInterval(id);
    }, [to]);
    if (!parts) return null;
    const sep = (
        <span className="font-mono text-2xl text-[#00d4ff] nl-pulse mx-1">:</span>
    );
    return (
        <div className="flex items-center gap-1">
            <Cell value={parts.days} label="days" />
            {sep}
            <Cell value={parts.hours} label="hrs" />
            {sep}
            <Cell value={parts.minutes} label="min" />
            {sep}
            <Cell value={parts.seconds} label="sec" />
        </div>
    );
}

export default NLCountdown;
