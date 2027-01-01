import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { AlbumCard, ArtistCard, PlaylistCard, TrackRow } from '../../components/Cards';
import { Language } from '../../types/models';

export const UserPanelPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, setLang, t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const currentUser =
    db.users.find((u) => u.id === db.currentUserId) ?? db.users[0];

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [preferredLang, setPreferredLang] = useState<Language>(
    currentUser?.preferredLanguage ?? lang,
  );

  const likedTracks = db.likedTrackIds
    .map((id) => db.tracks.find((tr) => tr.id === id))
    .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr));

  const savedAlbums = db.savedAlbumIds
    .map((id) => db.albums.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const followedArtists = db.followedArtistIds
    .map((id) => db.artists.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const downloadedTracks = db.downloadedTrackIds
    .map((id) => db.tracks.find((tr) => tr.id === id))
    .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr));

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    repo.updateUser(currentUser.id, {
      fullName: fullName.trim() || currentUser.fullName,
      email: email.trim() || currentUser.email,
      preferredLanguage: preferredLang,
    });
    setLang(preferredLang);
    notify(
      preferredLang === 'fa' ? 'تنظیمات حساب کاربری ذخیره شد.' : 'Account settings saved.',
      'success',
    );
  };

  const anchors = [
    { href: '#dashboard', icon: 'dashboard', label: lang === 'fa' ? 'داشبورد' : 'Dashboard' },
    { href: '#my-playlists', icon: 'queue_music', label: lang === 'fa' ? 'پلی‌لیست‌های من' : 'My Playlists' },
    { href: '#liked-songs', icon: 'favorite', label: t('side_liked') },
    { href: '#saved-albums', icon: 'album', label: lang === 'fa' ? 'آلبوم‌های ذخیره' : 'Saved Albums' },
    { href: '#followed-artists', icon: 'person', label: lang === 'fa' ? 'هنرمندان دنبال‌شده' : 'Followed Artists' },
    { href: '#history', icon: 'history', label: lang === 'fa' ? 'تاریخچه پخش' : 'Listening History' },
    { href: '#downloads', icon: 'download', label: lang === 'fa' ? 'دانلودها' : 'Downloads' },
    { href: '#account-settings', icon: 'settings', label: lang === 'fa' ? 'تنظیمات حساب' : 'Account Settings' },
  ];

  return (
    <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-4 gap-gutter-lg">
      {/* Side Panel Navigation */}
      <aside className="bg-surface-container border border-outline rounded-xl p-gutter-md flex flex-col gap-gutter-md self-start lg:sticky lg:top-24">
        <div className="flex items-center gap-3 pb-gutter-sm border-b border-outline">
          <Artwork
            src={currentUser?.avatarUrl ?? ''}
            alt={currentUser?.fullName ?? 'User'}
            className="w-14 h-14 rounded-full object-cover border border-outline shrink-0"
            fallbackIcon="person"
          />
          <div className="min-w-0">
            <p className="font-title text-title-md text-on-surface truncate">
              {currentUser?.fullName}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant truncate">
              {currentUser?.username}
            </p>
          </div>
        </div>
        <nav className="flex flex-col gap-1">
          {anchors.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label text-label-md transition-colors"
            >
              <Icon name={item.icon} className="text-title-md shrink-0" />
              {item.label}
            </a>
          ))}
          <Link
            to="/admin"
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-on-primary-container hover:bg-surface-container-high font-label text-label-md transition-colors"
          >
            <Icon name="admin_panel_settings" className="text-title-md shrink-0" />
            {t('admin_portal')}
          </Link>
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-error hover:bg-surface-container-high font-label text-label-md transition-colors text-start"
          >
            <Icon name="logout" className="text-title-md shrink-0" />
            {t('nav_logout')}
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-3 flex flex-col gap-gutter-xl min-w-0">
        {/* Dashboard Overview */}
        <section id="dashboard" className="flex flex-col gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {lang === 'fa' ? 'پنل کاربری' : 'User Panel'}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {lang === 'fa'
                ? 'خلاصه فعالیت شنیداری و تنظیمات شخصی شما'
                : 'Your listening activity, collections, and personal preferences.'}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
            {[
              { label: lang === 'fa' ? 'ساعات پخش' : 'Listening Hours', value: currentUser?.listeningHours ?? 215, icon: 'schedule' },
              { label: lang === 'fa' ? 'آهنگ‌های لایک‌شده' : 'Liked Songs', value: likedTracks.length, icon: 'favorite' },
              { label: lang === 'fa' ? 'آلبوم‌های ذخیره' : 'Saved Albums', value: savedAlbums.length, icon: 'album' },
              { label: lang === 'fa' ? 'دانلودها (دمو)' : 'Downloads (Demo)', value: downloadedTracks.length, icon: 'download_done' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-surface-container border border-outline rounded-xl p-gutter-md flex flex-col gap-2"
              >
                <Icon name={stat.icon} className="text-title-lg text-primary" />
                <p className="font-display text-headline-md text-on-surface tabular-nums">
                  {formatNumber(stat.value)}
                </p>
                <p className="font-label text-label-sm text-on-surface-variant">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* My Playlists */}
        <section id="my-playlists" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'پلی‌لیست‌های من' : 'My Playlists'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {db.playlists.map((pl) => (
              <PlaylistCard key={pl.id} playlist={pl} />
            ))}
          </div>
        </section>

        {/* Liked Songs */}
        <section id="liked-songs" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {t('side_liked')}
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            {likedTracks.map((tr) => (
              <TrackRow key={tr.id} track={tr} queue={likedTracks} />
            ))}
          </div>
        </section>

        {/* Saved Albums */}
        <section id="saved-albums" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'آلبوم‌های ذخیره‌شده' : 'Saved Albums'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {savedAlbums.map((al) => (
              <AlbumCard key={al.id} album={al} />
            ))}
          </div>
        </section>

        {/* Followed Artists */}
        <section id="followed-artists" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'هنرمندان دنبال‌شده' : 'Followed Artists'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {followedArtists.map((a) => (
              <ArtistCard key={a.id} artist={a} />
            ))}
          </div>
        </section>

        {/* Listening History */}
        <section id="history" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'تاریخچه پخش' : 'Listening History'}
          </h2>
          <div className="bg-surface-container border border-outline rounded-xl divide-y divide-outline">
            {db.listeningHistory.map((item, idx) => {
              const tr = db.tracks.find((x) => x.id === item.trackId);
              if (!tr) return null;
              return (
                <div key={`${item.trackId}-${idx}`} className="p-gutter-md flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Artwork src={tr.coverUrl} alt={tr.titleEn} className="w-11 h-11 rounded-sm object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-on-surface truncate">
                        {lang === 'fa' ? tr.titleFa : tr.titleEn}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant truncate">
                        {lang === 'fa' ? tr.artistNameFa : tr.artistName}
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant shrink-0">
                    {item.playedAt}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Downloads */}
        <section id="downloads" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'دانلودها (دمو)' : 'Downloads (Demo Archive)'}
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            {downloadedTracks.map((tr) => (
              <TrackRow key={tr.id} track={tr} queue={downloadedTracks} />
            ))}
          </div>
        </section>

        {/* Account Settings */}
        <section id="account-settings" className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'تنظیمات حساب کاربری' : 'Account Settings'}
          </h2>
          <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'fa' ? 'نام نمایشی' : 'Display Name'}
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2.5 text-body-md text-on-surface focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'fa' ? 'ایمیل' : 'Email'}
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2.5 text-body-md text-on-surface focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'fa' ? 'زبان ترجیحی' : 'Preferred Language'}
              </span>
              <select
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value as Language)}
                className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2.5 text-body-md text-on-surface focus:outline-none"
              >
                <option value="en">English (LTR)</option>
                <option value="fa">فارسی (RTL)</option>
              </select>
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors"
              >
                {t('save_changes')}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
