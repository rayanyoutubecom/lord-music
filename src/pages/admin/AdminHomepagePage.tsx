import React, { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { ASSETS } from '../../content/assets';
import { Language } from '../../types/models';

export const AdminHomepagePage: React.FC = () => {
  const { openMobileMenu } = useOutletContext<{ openMobileMenu: () => void }>();
  const { t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const [editLang, setEditLang] = useState<Language>('en');
  const hero = db.homepage.hero[editLang];

  const updateHeroField = (field: keyof typeof hero, value: string) => {
    repo.updateHomepage({
      hero: {
        ...db.homepage.hero,
        [editLang]: { ...hero, [field]: value },
      },
    });
  };

  const toggleSection = (id: string) => {
    const sections = db.homepage.sections.map((s) =>
      s.id === id ? { ...s, visible: !s.visible } : s,
    );
    repo.updateHomepage({ sections });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const sorted = [...db.homepage.sections].sort((a, b) => a.order - b.order);
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= sorted.length) return;
    [sorted[idx], sorted[nextIdx]] = [sorted[nextIdx], sorted[idx]];
    const updated = sorted.map((s, i) => ({ ...s, order: i + 1 }));
    repo.updateHomepage({ sections: updated });
  };

  const toggleIdInList = (
    key: 'featuredTrackIds' | 'popularArtistIds' | 'featuredAlbumIds' | 'featuredPlaylistIds',
    id: string,
  ) => {
    const list = db.homepage[key];
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    repo.updateHomepage({ [key]: next });
  };

  const orderedSections = [...db.homepage.sections].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={t('admin_home_title')}
        subtitle={t('admin_home_sub')}
        onOpenMenu={openMobileMenu}
        actions={
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
          >
            <Icon name="open_in_new" className="text-title-md" />
            Preview /home
          </Link>
        }
      />

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        {/* Hero Editor */}
        <section className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-on-surface">Hero Banner Settings</h2>
            <div className="inline-flex bg-surface-container-high border border-outline rounded-full p-1">
              <button
                type="button"
                onClick={() => setEditLang('en')}
                className={`px-4 py-1 rounded-full font-label text-label-sm ${editLang === 'en' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
              >
                English Hero
              </button>
              <button
                type="button"
                onClick={() => setEditLang('fa')}
                className={`px-4 py-1 rounded-full font-persian text-label-sm ${editLang === 'fa' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
              >
                بنر فارسی
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md" dir={editLang === 'fa' ? 'rtl' : 'ltr'}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Badge Label</span>
              <input
                type="text"
                value={hero.badge}
                onChange={(e) => updateHeroField('badge', e.target.value)}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Headline</span>
              <input
                type="text"
                value={hero.title}
                onChange={(e) => updateHeroField('title', e.target.value)}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5 md:col-span-2">
              <span className="font-label text-label-sm text-on-surface-variant">Subtitle</span>
              <input
                type="text"
                value={hero.subtitle}
                onChange={(e) => updateHeroField('subtitle', e.target.value)}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Primary CTA</span>
              <input
                type="text"
                value={hero.primaryCta}
                onChange={(e) => updateHeroField('primaryCta', e.target.value)}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Secondary CTA (Play)</span>
              <input
                type="text"
                value={hero.secondaryCta}
                onChange={(e) => updateHeroField('secondaryCta', e.target.value)}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5 md:col-span-2">
              <span className="font-label text-label-sm text-on-surface-variant">Background Image</span>
              <select
                value={hero.backgroundUrl}
                onChange={(e) => updateHeroField('backgroundUrl', e.target.value)}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              >
                <option value={ASSETS.heroConcert}>Live Concert Stage</option>
                <option value={ASSETS.albumTehran}>Tehran Skyline</option>
                <option value={ASSETS.albumSynthWave}>Neon Synthwave</option>
                <option value={ASSETS.playlistNightDrive}>Night Drive Lights</option>
              </select>
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => notify('Homepage hero changes saved live to /home.', 'success')}
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
            >
              {t('save_changes')}
            </button>
          </div>
        </section>

        {/* Section Visibility & Ordering */}
        <section className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Section Visibility &amp; Order
          </h2>
          <div className="flex flex-col gap-2">
            {orderedSections.map((sec, idx) => (
              <div
                key={sec.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-high border border-outline"
              >
                <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={sec.visible}
                    onChange={() => toggleSection(sec.id)}
                  />
                  <span className="font-label text-label-sm text-on-surface-variant w-6 tabular-nums">
                    {formatNumber(idx + 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-title text-body-md text-on-surface truncate">{sec.label}</p>
                    <p className="font-persian text-body-sm text-on-surface-variant truncate">{sec.labelFa}</p>
                  </div>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="w-8 h-8 rounded-full border border-outline disabled:opacity-30 inline-flex items-center justify-center"
                    aria-label="Move up"
                  >
                    <Icon name="arrow_upward" className="text-body-md" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderedSections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="w-8 h-8 rounded-full border border-outline disabled:opacity-30 inline-flex items-center justify-center"
                    aria-label="Move down"
                  >
                    <Icon name="arrow_downward" className="text-body-md" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Curations */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-3">
            <h2 className="font-title text-title-lg text-on-surface">Featured Tracks</h2>
            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {db.tracks.map((tr) => {
                const checked = db.homepage.featuredTrackIds.includes(tr.id);
                return (
                  <label
                    key={tr.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg bg-surface-container-high border border-outline cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleIdInList('featuredTrackIds', tr.id)}
                    />
                    <Artwork src={tr.coverUrl} alt={tr.titleEn} className="w-9 h-9 rounded-sm object-cover shrink-0" />
                    <span className="font-body text-body-sm text-on-surface truncate">
                      {tr.titleEn} — {tr.artistName}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-3">
            <h2 className="font-title text-title-lg text-on-surface">Featured Albums &amp; Artists</h2>
            <p className="font-label text-label-sm text-on-surface-variant">Popular Artists</p>
            <div className="flex flex-wrap gap-2">
              {db.artists.map((a) => {
                const active = db.homepage.popularArtistIds.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleIdInList('popularArtistIds', a.id)}
                    className={`px-3 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
                      active
                        ? 'bg-primary-container border-primary text-on-primary-container'
                        : 'bg-surface-container-high border-outline text-on-surface-variant'
                    }`}
                  >
                    {a.nameEn}
                  </button>
                );
              })}
            </div>
            <p className="font-label text-label-sm text-on-surface-variant pt-2">Featured Albums</p>
            <div className="flex flex-wrap gap-2">
              {db.albums.map((al) => {
                const active = db.homepage.featuredAlbumIds.includes(al.id);
                return (
                  <button
                    key={al.id}
                    type="button"
                    onClick={() => toggleIdInList('featuredAlbumIds', al.id)}
                    className={`px-3 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
                      active
                        ? 'bg-primary-container border-primary text-on-primary-container'
                        : 'bg-surface-container-high border-outline text-on-surface-variant'
                    }`}
                  >
                    {al.titleEn}
                  </button>
                );
              })}
            </div>
            <p className="font-label text-label-sm text-on-surface-variant pt-2">Featured Playlists</p>
            <div className="flex flex-wrap gap-2">
              {db.playlists.map((pl) => {
                const active = db.homepage.featuredPlaylistIds.includes(pl.id);
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => toggleIdInList('featuredPlaylistIds', pl.id)}
                    className={`px-3 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
                      active
                        ? 'bg-primary-container border-primary text-on-primary-container'
                        : 'bg-surface-container-high border-outline text-on-surface-variant'
                    }`}
                  >
                    {pl.titleEn}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
