import React from 'react';
import { ConstructionIcon } from 'lucide-react';
import NLEmptyState from '@/components/NLEmptyState';

function makeStub(title, hint) {
    return function StubPage() {
        return (
            <div className="max-w-3xl mx-auto px-4 py-16">
                <h1 className="font-[Space_Grotesk] text-3xl sm:text-4xl font-bold text-white mb-2">{title}</h1>
                <p className="text-white/60 mb-10">{hint}</p>
                <NLEmptyState icon={ConstructionIcon} title="Coming in the next release" hint="This section will be available shortly. We're polishing the experience." />
            </div>
        );
    };
}

export const TournamentsPage = makeStub('Tournaments', 'Compete in NECROLINK tournaments — brackets, matches, and prize pools.');
export const LeaderboardPage = makeStub('Leaderboard', 'Top players, MVPs, and most active community members.');
export const TopUpPage = makeStub('Top-Up Center', 'Diamonds, Weekly Pass, Starlight Membership, and Event Passes.');
export const GalleryPage = makeStub('Gallery', 'Event highlights, tournament photos, and community moments.');
export const RecruitmentPage = makeStub('Recruitment', 'Apply to join NECROLINK and represent the community.');
export const ContactPage = makeStub('Contact', 'Get in touch with the NECROLINK team.');
