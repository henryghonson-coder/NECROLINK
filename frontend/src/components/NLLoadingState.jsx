import React from 'react';
import { Loader2 } from 'lucide-react';

export function NLLoadingState({ label = 'Loading...' }) {
    return (
        <div
            className="flex flex-col items-center justify-center py-16 text-white/60"
            data-testid="page-loading"
        >
            <Loader2 className="h-8 w-8 animate-spin text-[#00d4ff] mb-3" />
            <p className="text-sm">{label}</p>
        </div>
    );
}

export default NLLoadingState;
