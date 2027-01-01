import React, { useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { Icon } from '../../components/Icon';
import { TrackRow, ArtistCard, AlbumCard, PlaylistCard } from '../../components/Cards';

type FilterTab = 'all' | 'songs' | 'artists' | 'albums' | 'playlists';

const TRENDING_CHIPS = ['Tehran', 'Aria Darvish', 'Electronic', 'Traditional', 'Synthwave', 'Acoustic'];

export const ExploreSearchPage: React.FC = () => {
  const { lang, t, formatNumber } = useLanguage();
  const { db } = useContent();

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const activeCategories = useMemo(
    () =>
      [...db.categories]
        .filter((c) => c.status === 'Active')
        .sort((a, b) => a.order - b.order),
    [db.categories],
  );

  const q = query.trim().toLowerCase();

  const matchedTracks = useMemo(() => {
    return db.tracks.filter((tr) => {
      if (tr.status === 'Draft') return false;
      if (selectedCategory && !tr.genre.toLowerCase().includes(selectedCategory.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        tr.titleEn.toLowerCase().includes(q) ||
        tr.titleFa.toLowerCase().includes(q) ||
        tr.artistName.toLowerCase().includes(q) ||
        tr.artistNameFa.toLowerCase().includes(q) ||
        tr.albumName.toLowerCase().includes(q) ||
        tr.genre.toLowerCase().includes(q)
      );
    });
  }, [db.tracks, q, selectedCategory]);

  const matchedArtists = useMemo(() => {
    return db.artists.filter((a) => {
      if (selectedCategory && !a.genre.toLowerCase().includes(selectedCategory.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        a.nameEn.toLowerCase().includes(q) ||
        a.nameFa.toLowerCase().includes(q) ||
        a.genre.toLowerCase().includes(q)
      );
    });
  }, [db.artists, q, selectedCategory]);

  const matchedAlbums = useMemo(() => {
    return db.albums.filter((al) => {
      if (al.status !== 'Published') return false;
      if (selectedCategory && !al.genre.toLowerCase().includes(selectedCategory.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        al.titleEn.toLowerCase().includes(q) ||
        al.titleFa.toLowerCase().includes(q) ||
        al.artistName.toLowerCase().includes(q) ||
        al.genre.toLowerCase().includes(q)
      );
    });
  }, [db.albums, q, selectedCategory]);

  const matchedPlaylists = useMemo(() => {
    return db.playlists.filter((pl) => {
      if (!q) return !selectedCategory;
      return (
        pl.titleEn.toLowerCase().includes(q) ||
        pl.titleFa.toLowerCase().includes(q) ||
        pl.description.toLowerCase().includes(q)
      );
    });
  }, [db.playlists, q, selectedCategory]);

  const tabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: t('filter_all') },
    { id: 'songs', label: t('filter_songs') },
    { id: 'artists', label: t('filter_artists') },
    { id: 'albums', label: t('filter_albums') },
    { id: 'playlists', label: t('filter_playlists') },
  ];

  const totalResults =
    matchedTracks.length + matchedArtists.length + matchedAlbums.length + matchedPlaylists.length;

  return (
    <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl max-w-[1440px] mx-auto">
      {/* Header & Search */}
      <section id="search" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {t('explore_title')}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {lang === 'fa'
              ? 'کشف آهنگ‌ها، هنرمندان، آلبوم‌ها و دسته‌بندی‌های موسیقی'
              : 'Search and browse tracks, artists, albums, and curated genres.'}
          </p>
        </div>

        <div className="relative">
          <Icon
            name="search"
            className="text-title-lg text-on-surface-variant absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search_placeholder')}
            className="w-full bg-surface-container border border-outline focus:border-primary rounded-full py-3.5 ps-12 pe-12 text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none transition-colors"
          />
          {(query || selectedCategory) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory(null);
              }}
              aria-label="Clear search"
              className="absolute end-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-high hover:bg-outline text-on-surface-variant hover:text-on-surface flex items-center justify-center"
            >
              <Icon name="close" className="text-title-md" />
            </button>
          )}
        </div>

        {/* Filter Tabs + Trending */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs" role="tablist">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 rounded-full font-label text-label-md transition-colors ${
                  tab === item.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container border border-outline text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label text-label-sm text-on-surface-variant">
              {t('trending_searches')}
            </span>
            {TRENDING_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setQuery(chip);
                  setSelectedCategory(null);
                }}
                className="px-3 py-1 rounded-full bg-surface-container-high hover:bg-primary-container text-on-surface-variant hover:text-on-primary-container border border-outline font-label text-label-sm transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {selectedCategory && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              {lang === 'fa' ? 'فیلتر دسته‌بندی:' : 'Category:'} {selectedCategory}
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-label="Remove category filter"
                className="hover:text-on-surface"
              >
                <Icon name="close" className="text-body-md" />
              </button>
            </span>
          </div>
        )}
      </section>

      {/* Music Categories Grid */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">
            {t('music_categories')}
          </h2>
          <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
            {formatNumber(activeCategories.length)} {lang === 'fa' ? 'دسته‌بندی' : 'Categories'}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-gutter-sm">
          {activeCategories.map((cat) => {
            const active = selectedCategory === cat.nameEn;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(active ? null : cat.nameEn)}
                className={`p-gutter-md rounded-lg border text-start transition-colors flex flex-col justify-between gap-gutter-md min-h-[104px] ${
                  active
                    ? 'bg-primary-container border-primary text-on-primary-container'
                    : 'bg-surface-container hover:bg-surface-container-high border-outline text-on-surface'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    name="library_music"
                    className={`text-title-lg ${active ? 'text-primary' : 'text-on-primary-container'}`}
                  />
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {formatNumber(cat.trackCount)}
                  </span>
                </div>
                <span className="font-title text-title-md truncate">
                  {lang === 'fa' ? cat.nameFa : cat.nameEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Results */}
      {totalResults === 0 ? (
        <div className="bg-surface-container border border-outline rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <Icon name="search_off" className="text-display-xl-mobile text-on-surface-variant" />
          <h3 className="font-title text-title-lg text-on-surface">
            {lang === 'fa' ? 'نتیجه‌ای یافت نشد' : 'No matching results'}
          </h3>
          <p className="font-body text-body-sm text-on-surface-variant">
            {lang === 'fa'
              ? 'عبارت جستجو را تغییر دهید یا فیلترها را پاک کنید.'
              : 'Try a different keyword or clear the active category filter.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-xl">
          {(tab === 'all' || tab === 'songs') && matchedTracks.length > 0 && (
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('popular_tracks')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                {matchedTracks.map((tr, i) => (
                  <TrackRow key={tr.id} track={tr} index={i} queue={matchedTracks} />
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'artists') && matchedArtists.length > 0 && (
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('popular_artists')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                {matchedArtists.map((a) => (
                  <ArtistCard key={a.id} artist={a} />
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'albums') && matchedAlbums.length > 0 && (
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('popular_albums')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                {matchedAlbums.map((al) => (
                  <AlbumCard key={al.id} album={al} />
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'playlists') && matchedPlaylists.length > 0 && (
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('filter_playlists')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                {matchedPlaylists.map((pl) => (
                  <PlaylistCard key={pl.id} playlist={pl} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
