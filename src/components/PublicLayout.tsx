import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ASSETS } from '../content/assets';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { Artwork } from './Artwork';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MusicPlayer } from './MusicPlayer';

export const PublicLayout: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { t, lang } = useLanguage();
  const { db } = useContent();
  const location = useLocation();
  const currentUser = db.users.find((u) => u.id === db.currentUserId) ?? db.users[0];

  const isRouteActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const headerLinks = [
    { to: '/home', label: t('nav_home') },
    { to: '/explore', label: t('nav_explore') },
    { to: '/explore#search', label: t('nav_search'), matchPath: '' },
    { to: '/library', label: t('nav_library') },
    { to: '/playlist', label: t('nav_playlists') },
  ];

  const sidebarPrimary = [
    { to: '/home', icon: 'home', label: t('nav_home') },
    { to: '/explore', icon: 'explore', label: t('nav_explore') },
    { to: '/explore#search', icon: 'search', label: t('nav_search'), isHash: true },
    { to: '/library', icon: 'library_music', label: t('side_library') },
  ];

  const sidebarSecondary = [
    { to: '/playlist', icon: 'queue_music', label: t('nav_playlists') },
    { to: '/library#liked', icon: 'favorite', label: t('side_liked') },
    { to: '/artist', icon: 'artist', label: t('side_artists') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 h-[72px] bg-surface/95 backdrop-blur-md border-b border-outline px-gutter-md lg:px-gutter-lg py-3 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Toggle Menu"
            className="lg:hidden w-10 h-10 rounded-full bg-surface-container border border-outline flex items-center justify-center text-on-surface shrink-0"
          >
            <Icon name="menu" className="text-title-lg" />
          </button>
          <Link to="/home" className="flex items-center gap-gutter-sm shrink-0">
            <Artwork
              src={ASSETS.logo}
              alt="LORD MUSIC Logo"
              className="w-9 h-9 rounded-DEFAULT object-cover shrink-0"
              fallbackIcon="graphic_eq"
            />
            <span className="font-display text-title-md tracking-wider text-on-surface whitespace-nowrap shrink-0">
              {db.settings.brandName}
            </span>
          </Link>
          <nav
            aria-label="Primary Header"
            className="hidden md:flex items-center gap-gutter-md ms-gutter-lg"
          >
            {headerLinks.map((item) => {
              const active =
                item.matchPath !== '' && isRouteActive(item.to.split('#')[0]);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                    active
                      ? 'text-on-surface border-b-2 border-primary pb-1'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <LanguageSwitcher />
          <Link
            to="/user"
            className="flex items-center gap-gutter-sm bg-surface-container hover:bg-surface-container-high border border-outline rounded-full p-1 pe-3 transition-colors duration-state-change shrink-0"
          >
            <Artwork
              src={currentUser?.avatarUrl || ASSETS.userAvatar}
              alt={currentUser?.fullName || 'User Profile'}
              className="w-8 h-8 rounded-full object-cover shrink-0"
              fallbackIcon="person"
            />
            <span className="hidden sm:inline font-label text-label-md text-on-surface whitespace-nowrap">
              {lang === 'fa' ? t('nav_profile') : currentUser?.fullName.split(' ')[0] || t('nav_profile')}
            </span>
          </Link>
        </div>
      </header>

      {/* Main Body with Persistent Sidebar */}
      <div className="flex-1 flex relative">
        {/* Mobile Backdrop */}
        {drawerOpen && (
          <div
            className="fixed inset-0 z-40 bg-surface/80 backdrop-blur-md lg:hidden"
            onClick={() => setDrawerOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          id="app-sidebar"
          className={`fixed lg:sticky top-0 lg:top-[72px] start-0 z-50 lg:z-20 w-64 shrink-0 bg-surface border-e border-outline p-gutter-md flex flex-col gap-gutter-lg h-screen lg:h-[calc(100vh-72px)] overflow-y-auto transition-transform duration-state-change ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0'
          }`}
        >
          <div className="flex items-center justify-between lg:hidden pb-2 border-b border-outline">
            <span className="font-display text-title-md text-on-surface">{db.settings.brandName}</span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close Menu"
              className="w-8 h-8 rounded-DEFAULT bg-surface-container border border-outline flex items-center justify-center"
            >
              <Icon name="close" className="text-title-md" />
            </button>
          </div>

          <nav aria-label="Sidebar Navigation" className="flex flex-col gap-gutter-xs">
            {sidebarPrimary.map((item) => {
              const active = !item.isHash && isRouteActive(item.to.split('#')[0]);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-gutter-md px-gutter-md py-3 rounded-DEFAULT transition-colors duration-state-change ${
                    active
                      ? 'bg-surface-container text-on-surface border-s-4 border-primary'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <Icon
                    name={item.icon}
                    filled={active}
                    className={`text-title-lg ${active ? 'text-primary' : ''}`}
                  />
                  <span className="font-label text-label-lg whitespace-nowrap">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-outline pt-gutter-md flex flex-col gap-gutter-xs">
            {sidebarSecondary.map((item) => {
              const active = !item.to.includes('#') && isRouteActive(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-gutter-md px-gutter-md py-3 rounded-DEFAULT transition-colors duration-state-change ${
                    active
                      ? 'bg-surface-container text-on-surface border-s-4 border-primary'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <Icon
                    name={item.icon}
                    filled={active}
                    className={`text-title-lg ${active ? 'text-primary' : ''}`}
                  />
                  <span className="font-label text-label-lg whitespace-nowrap">{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="mt-auto mb-24 lg:mb-20 bg-surface-container rounded-md p-gutter-md border border-outline flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-on-primary-container uppercase">
              {t('demo_mode')}
            </span>
            <p className="font-body text-body-sm text-on-surface-variant">
              {t('demo_engine_desc')}
            </p>
            <div className="flex flex-col gap-1.5 pt-1 border-t border-outline">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="font-label text-label-sm text-on-surface hover:text-primary transition-colors"
              >
                {t('change_language')}
              </Link>
              <Link
                to="/admin"
                onClick={() => setDrawerOpen(false)}
                className="font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('admin_portal')} (/admin)
              </Link>
            </div>
          </div>
        </aside>

        {/* Main View */}
        <main className="flex-1 min-w-0 px-gutter-md lg:px-gutter-xl py-gutter-lg pb-32 flex flex-col gap-section">
          <Outlet />
        </main>
      </div>

      {/* Single Global Persistent Player */}
      <MusicPlayer />
    </div>
  );
};
