import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import '@/App.css';
import NLLayout from '@/components/NLLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import NewsListPage from '@/pages/NewsListPage';
import NewsDetailPage from '@/pages/NewsDetailPage';
import EventsListPage from '@/pages/EventsListPage';
import EventDetailPage from '@/pages/EventDetailPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';
import MembersPage from '@/pages/MembersPage';
import MemberDetailPage from '@/pages/MemberDetailPage';
import StaffPage from '@/pages/StaffPage';
import AdminDashboard from '@/pages/AdminDashboard';
import AuthCallback from '@/pages/AuthCallback';
import TournamentsListPage from '@/pages/TournamentsListPage';
import TournamentDetailPage from '@/pages/TournamentDetailPage';
import TopUpPage from '@/pages/TopUpPage';
import TopUpSuccessPage from '@/pages/TopUpSuccessPage';
import LeaderboardPage from '@/pages/LeaderboardPage';
import {
    GalleryPage,
    RecruitmentPage,
    ContactPage,
} from '@/pages/StubPages';

function AppRouter() {
    const location = useLocation();
    // Handle Google OAuth session_id in URL fragment
    if (location.hash?.includes('session_id=')) {
        return <AuthCallback />;
    }
    return (
        <Routes>
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route element={<NLLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/news" element={<NewsListPage />} />
                <Route path="/news/:id" element={<NewsDetailPage />} />
                <Route path="/events" element={<EventsListPage />} />
                <Route path="/events/:id" element={<EventDetailPage />} />
                <Route path="/tournaments" element={<TournamentsListPage />} />
                <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/members" element={<MembersPage />} />
                <Route path="/members/:id" element={<MemberDetailPage />} />
                <Route path="/topup" element={<TopUpPage />} />
                <Route path="/topup/success" element={<TopUpSuccessPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/staff" element={<StaffPage />} />
                <Route path="/recruitment" element={<RecruitmentPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/profile"
                    element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}
                />
                <Route
                    path="/settings"
                    element={<ProtectedRoute><SettingsPage /></ProtectedRoute>}
                />
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
                    }
                />
                <Route path="*" element={<HomePage />} />
            </Route>
        </Routes>
    );
}

function App() {
    return (
        <div className="App">
            <BrowserRouter>
                <AppRouter />
            </BrowserRouter>
        </div>
    );
}

export default App;
