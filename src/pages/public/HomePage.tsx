import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { usePlayer } from '../../context/PlayerContext';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import {
  TrackCard,
  TrackRow,
  ArtistCard,
  AlbumCard,
  PlaylistCard,
} from '../../components/Cards';
import { HomepageSection } from '../../types/models';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { db } = useContent();
  const { playTrack } = usePlayer();

  const hero = db.homepage.hero[lang];

  const publishedTracks = useMemo(
    () => db.tracks.filter((tr) => tr.status !== 'Draft'),
    [db.tracks],
  );

  const featuredTracks = useMemo(() => {
    const byId = db.homepage.featuredTrackIds
      .map((id) => publishedTracks.find((tr) => tr.id === id))
      .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr));
    return byId.length > 0 ? byId : publishedTracks.slice(0, 4);
  }, [db.homepage.featuredTrackIds, publishedTracks]);

  const trendingTracks = useMemo(
    () => publishedTracks.filter((tr) => tr.trending).slice(0, 4),
    [publishedTracks],
  );

  const newReleaseTracks = useMemo(
    () => publishedTracks.filter((tr) => tr.isNewRelease).slice(0, 4),
    [publishedTracks],
  );

  const popularArtists = useMemo(() => {
    const byId = db.homepage.popularArtistIds
      .map((id) => db.artists.find((a) => a.id === id))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
    return byId.length > 0 ? byId : db.artists.slice(0, 3);
  }, [db.homepage.popularArtistIds, db.artists]);

  const featuredAlbums = useMemo(() => {
    const byId = db.homepage.featuredAlbumIds
      .map((id) => db.albums.find((a) => a.id === id && a.status === 'Published'))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
    return byId.length > 0 ? byId : db.albums.filter((a) => a.status === 'Published').slice(0, 4);
  }, [db.homepage.featuredAlbumIds, db.albums]);

  const featuredPlaylists = useMemo(() => {
    const byId = db.homepage.featuredPlaylistIds
      .map((id) => db.playlists.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return byId.length > 0 ? byId : db.playlists.slice(0, 3);
  }, [db.homepage.featuredPlaylistIds, db.playlists]);

  const persianTracks = useMemo(
    () => publishedTracks.filter((tr) => tr.language === 'Persian').slice(0, 4),
    [publishedTracks],
  );

  const internationalTracks = useMemo(
    () => publishedTracks.filter((tr) => tr.language !== 'Persian').slice(0, 4),
    [publishedTracks],
  );

  const recentTracks = useMemo(() => {
    return db.listeningHistory
      .map((entry) => db.tracks.find((tr) => tr.id === entry.trackId))
      .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr))
      .slice(0, 4);
  }, [db.listeningHistory, db.tracks]);

  const orderedSections = useMemo(
    () =>
      [...db.homepage.sections]
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order),
    [db.homepage.sections],
  );

  const renderSection = (section: HomepageSection) => {
    switch (section.key) {
      case 'hero':
        return (
          <section
            key={section.id}
            className="relative rounded-xl overflow-hidden border border-outline min-h-[300px] md:min-h-[360px] flex items-end"
          >
            <Artwork
              src={hero.backgroundUrl}
              alt={hero.title}
              className="absolute inset-0 w-full h-full object-cover"
              fallbackIcon="graphic_eq"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/75 to-surface/25" />
            <div className="absolute inset-0 bg-gradient-to-r from-surface/90 via-surface/50 to-transparent rtl:bg-gradient-to-l" />

            <div className="relative z-10 p-gutter-lg md:p-gutter-xl max-w-2xl flex flex-col gap-gutter-md">
              <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm uppercase tracking-wider">
                <Icon name="graphic_eq" className="text-body-sm" />
                {hero.badge}
              </span>
              <h1
                className={`text-on-surface leading-tight ${
                  lang === 'fa'
                    ? 'font-persian text-display-xl-mobile md:text-headline-lg font-extrabold'
                    : 'font-display text-display-xl-mobile md:text-display-xl'
                }`}
              >
                {hero.title}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-xl">
                {hero.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => {
                    const first = featuredTracks[0] ?? publishedTracks[0];
                    if (first) playTrack(first, featuredTracks);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors"
                >
                  <Icon name="play_arrow" filled className="text-title-md" />
                  {hero.secondaryCta}
                </button>
                <Link
                  to={hero.primaryCtaLink || '/explore'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface-container-high/90 hover:bg-surface-container border border-outline text-on-surface font-label text-label-md transition-colors"
                >
                  <Icon name="explore" className="text-title-md" />
                  {hero.primaryCta}
                </Link>
              </div>
            </div>
          </section>
        );

      case 'made_for_you':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('sec_made')}
              </h2>
              <Link
                to="/explore"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {featuredTracks.slice(0, 4).map((track) => (
                <TrackCard key={track.id} track={track} queue={featuredTracks} />
              ))}
            </div>
          </section>
        );

      case 'trending':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-2">
                <Icon name="local_fire_department" filled className="text-primary text-title-lg" />
                {t('sec_trending')}
              </h2>
              <Link
                to="/explore"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
              {(trendingTracks.length > 0 ? trendingTracks : publishedTracks.slice(0, 4)).map(
                (track, idx) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    index={idx}
                    queue={trendingTracks.length > 0 ? trendingTracks : publishedTracks}
                  />
                ),
              )}
            </div>
          </section>
        );

      case 'new_releases':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-2">
                <Icon name="new_releases" filled className="text-primary text-title-lg" />
                {t('sec_new')}
              </h2>
              <Link
                to="/explore"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
              {(newReleaseTracks.length > 0 ? newReleaseTracks : publishedTracks.slice(4, 8)).map(
                (track, idx) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    index={idx}
                    queue={newReleaseTracks.length > 0 ? newReleaseTracks : publishedTracks}
                  />
                ),
              )}
            </div>
          </section>
        );

      case 'popular_artists':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('sec_artists')}
              </h2>
              <Link
                to="/explore"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {popularArtists.map((artist) => (
                <ArtistCard key={artist.id} artist={artist} />
              ))}
            </div>
          </section>
        );

      case 'featured_albums':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('sec_featured')}
              </h2>
              <Link
                to="/library"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {featuredAlbums.map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))}
            </div>
          </section>
        );

      case 'recently_played':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                {t('sec_recent')}
              </h2>
              <Link
                to="/user"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                {(recentTracks.length > 0 ? recentTracks : publishedTracks.slice(0, 2)).map(
                  (track) => (
                    <TrackRow key={track.id} track={track} queue={recentTracks} />
                  ),
                )}
              </div>
              <div className="flex flex-col gap-gutter-sm">
                {featuredPlaylists.slice(0, 2).map((pl) => (
                  <PlaylistCard key={pl.id} playlist={pl} />
                ))}
              </div>
            </div>
          </section>
        );

      case 'featured_playlists':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                {lang === 'fa' ? 'پلی‌لیست‌های برگزیده' : 'Featured Playlists'}
              </h2>
              <Link
                to="/playlist/tehran-late-night"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {featuredPlaylists.map((pl) => (
                <PlaylistCard key={pl.id} playlist={pl} />
              ))}
            </div>
          </section>
        );

      case 'persian_music':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                {lang === 'fa' ? 'موسیقی ایرانی' : 'Persian Music'}
              </h2>
              <Link
                to="/explore"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {persianTracks.map((track) => (
                <TrackCard key={track.id} track={track} queue={persianTracks} />
              ))}
            </div>
          </section>
        );

      case 'international_music':
        return (
          <section key={section.id} className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                {lang === 'fa' ? 'موسیقی بین‌المللی' : 'International Music'}
              </h2>
              <Link
                to="/explore"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t('view_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {internationalTracks.map((track) => (
                <TrackCard key={track.id} track={track} queue={internationalTracks} />
              ))}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl max-w-[1440px] mx-auto">
      {orderedSections.map(renderSection)}
    </div>
  );
};
