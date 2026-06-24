import React from 'react';
import { Inbox } from 'lucide-react';

export function NLEmptyState({ icon: Icon = Inbox, title, hint, action }) {
    return (
        <div className="nl-surface rounded-xl p-10 text-center flex flex-col items-center gap-3">
            <div className="h-14 w-14 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                <Icon className="h-6 w-6 text-white/60" />
            </div>
            <h3 className="text-white font-semibold text-lg">{title}</h3>
            {hint && <p className="text-sm text-white/55 max-w-md">{hint}</p>}
            {action}
        </div>
    );
}

export default NLEmptyState;
