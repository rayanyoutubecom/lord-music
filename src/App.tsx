import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { ContentProvider } from './context/ContentContext';
import { PlayerProvider } from './context/PlayerContext';
import { ToastProvider } from './components/Toast';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout } from './components/AdminLayout';

// Public Pages
import { LanguageSelection } from './pages/public/LanguageSelection';
import { HomePage } from './pages/public/HomePage';
import { ExploreSearchPage } from './pages/public/ExploreSearchPage';
import { MusicLibraryPage } from './pages/public/MusicLibraryPage';
import { ArtistProfilePage } from './pages/public/ArtistProfilePage';
import { AlbumTrackDetailsPage } from './pages/public/AlbumTrackDetailsPage';
import { PlaylistPage } from './pages/public/PlaylistPage';
import { UserPanelPage } from './pages/public/UserPanelPage';
import { LoginRegisterPage } from './pages/public/LoginRegisterPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminMusicPage } from './pages/admin/AdminMusicPage';
import { AdminAlbumsPage } from './pages/admin/AdminAlbumsPage';
import { AdminArtistsCategoriesPage } from './pages/admin/AdminArtistsCategoriesPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminHomepagePage } from './pages/admin/AdminHomepagePage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const ScrollToHash: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
};

export default function App() {
  return (
    <LanguageProvider>
      <ContentProvider>
        <ToastProvider>
          <PlayerProvider>
            <BrowserRouter>
              <ScrollToHash />
              <Routes>
                {/* Standalone Language Selection & Auth */}
                <Route path="/" element={<LanguageSelection />} />
                <Route path="/auth" element={<LoginRegisterPage />} />

                {/* Public Streaming Layout */}
                <Route element={<PublicLayout />}>
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/explore" element={<ExploreSearchPage />} />
                  <Route path="/library" element={<MusicLibraryPage />} />
                  <Route path="/artist" element={<ArtistProfilePage />} />
                  <Route path="/artist/:id" element={<ArtistProfilePage />} />
                  <Route path="/album" element={<AlbumTrackDetailsPage />} />
                  <Route path="/album/:id" element={<AlbumTrackDetailsPage />} />
                  <Route path="/track" element={<AlbumTrackDetailsPage />} />
                  <Route path="/track/:id" element={<AlbumTrackDetailsPage />} />
                  <Route path="/playlist" element={<PlaylistPage />} />
                  <Route path="/playlist/:id" element={<PlaylistPage />} />
                  <Route path="/user" element={<UserPanelPage />} />
                </Route>

                {/* Admin Panel Layout */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="music" element={<AdminMusicPage />} />
                  <Route path="albums" element={<AdminAlbumsPage />} />
                  <Route path="artists-categories" element={<AdminArtistsCategoriesPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="homepage" element={<AdminHomepagePage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/home" replace />} />
              </Routes>
            </BrowserRouter>
          </PlayerProvider>
        </ToastProvider>
      </ContentProvider>
    </LanguageProvider>
  );
}
