import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ASSETS } from '../content/assets';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { Artwork } from './Artwork';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';

/**
 * TODO: Future Super Admin authentication guard should wrap AdminLayout before production deployment.
 */
export const AdminLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { t } = useLanguage();
  const { db } = useContent();
  const location = useLocation();

  const navItems = [
    { to: '/admin', icon: 'dashboard', label: t('nav_dashboard'), exact: true },
    { to: '/admin/music', icon: 'music_note', label: t('nav_music') },
    { to: '/admin/music#add-track', icon: 'add_circle', label: t('nav_add_track'), isHash: true },
    { to: '/admin/albums', icon: 'album', label: t('nav_albums') },
    { to: '/admin/artists-categories#artists', icon: 'mic_external_on', label: t('nav_admin_artists'), matchPath: '/admin/artists-categories' },
    { to: '/admin/albums#playlists', icon: 'queue_music', label: t('nav_admin_playlists'), isHash: true },
    { to: '/admin/artists-categories#categories', icon: 'category', label: t('nav_categories'), isHash: true },
    { to: '/admin/users', icon: 'group', label: t('nav_users') },
    { to: '/admin/homepage', icon: 'view_quilt', label: t('nav_homepage') },
    { to: '/admin/settings#analytics', icon: 'monitoring', label: t('nav_analytics'), matchPath: '/admin/settings' },
    { to: '/admin/settings#general', icon: 'settings', label: t('nav_settings'), isHash: true },
    { to: '/admin/settings#seo', icon: 'travel_explore', label: t('nav_seo'), isHash: true },
  ];

  const isActive = (item: (typeof navItems)[number]) => {
    if (item.isHash) return false;
    if (item.exact) return location.pathname === item.to;
    const base = item.matchPath ?? item.to.split('#')[0];
    return location.pathname === base;
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-surface/80 backdrop-blur-md z-40 lg:hidden"
        />
      )}

      {/* ADMIN SIDEBAR */}
      <aside
        id="admin-sidebar"
        className={`fixed lg:sticky top-0 inset-y-0 start-0 z-50 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } w-64 shrink-0 bg-surface-container border-e border-outline p-gutter-md flex flex-col gap-gutter-md h-screen transition-transform duration-state-change ${
          mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2">
          <Link to="/admin" className="flex items-center gap-gutter-sm min-w-0">
            <Artwork
              src={ASSETS.logo}
              alt="LORD MUSIC Logo"
              className="w-9 h-9 rounded-DEFAULT object-cover shrink-0"
              fallbackIcon="graphic_eq"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-display text-title-md text-on-surface truncate">
                  {db.settings.brandName}
                </p>
                <p className="font-label text-label-sm text-on-primary-container truncate">
                  {t('admin_badge')}
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-outline shrink-0"
          >
            <Icon name="dock_to_right" className="text-title-md" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT bg-surface-container-high text-on-surface border border-outline"
          >
            <Icon name="close" className="text-title-md" />
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="flex flex-col gap-gutter-xs flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-gutter-sm px-3 py-2.5 rounded-DEFAULT transition-colors shrink-0 ${
                  active
                    ? 'bg-surface-container-high text-on-surface border-s-4 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                <Icon name={item.icon} className={`text-title-md shrink-0 ${active ? 'text-primary' : ''}`} />
                {!collapsed && (
                  <span className="font-label text-label-md truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-outline pt-gutter-md flex flex-col gap-gutter-xs">
          <Link
            to="/home"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
          >
            <Icon name="open_in_new" className="text-title-md shrink-0" />
            {!collapsed && <span className="font-label text-label-md">{t('nav_view_site')}</span>}
          </Link>
          <Link
            to="/auth"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-gutter-sm px-3 py-2 rounded-DEFAULT text-error hover:bg-surface-container-high"
          >
            <Icon name="logout" className="text-title-md shrink-0" />
            {!collapsed && <span className="font-label text-label-md">{t('nav_logout')}</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Outlet context={{ openMobileMenu: () => setMobileOpen(true) }} />
      </div>
    </div>
  );
};

interface AdminHeaderProps {
  title: string;
  subtitle: string;
  onOpenMenu: () => void;
  actions?: React.ReactNode;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  title,
  subtitle,
  onOpenMenu,
  actions,
}) => (
  <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
    <div className="flex items-center gap-gutter-md min-w-0">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-surface-container border border-outline text-on-surface shrink-0"
      >
        <Icon name="menu" className="text-title-lg" />
      </button>
      <div className="min-w-0">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface truncate">
          {title}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">{subtitle}</p>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
      {actions}
      <LanguageSwitcher compact={false} />
    </div>
  </header>
);
