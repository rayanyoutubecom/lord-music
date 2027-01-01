import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { AlbumCard, ArtistCard, PlaylistCard, TrackCard } from '../../components/Cards';

type LibTab = 'all' | 'playlists' | 'albums' | 'artists' | 'liked' | 'downloaded';
type SortMode = 'recent_added' | 'alpha' | 'recent_played' | 'most_played';

export const MusicLibraryPage: React.FC = () => {
  const location = useLocation();
  const { lang, t, formatNumber } = useLanguage();
  const { db } = useContent();
  const { playTrack } = usePlayer();
  const { notify } = useToast();

  const [tab, setTab] = useState<LibTab>(() => (location.hash === '#liked' ? 'liked' : 'all'));
  const [sort, setSort] = useState<SortMode>('recent_added');

  const likedTracks = useMemo(() => {
    const items = db.likedTrackIds
      .map((id) => db.tracks.find((tr) => tr.id === id))
      .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr));

    if (sort === 'alpha') {
      return [...items].sort((a, b) =>
        (lang === 'fa' ? a.titleFa : a.titleEn).localeCompare(lang === 'fa' ? b.titleFa : b.titleEn),
      );
    }
    if (sort === 'most_played') {
      return [...items].sort((a, b) => b.playCount - a.playCount);
    }
    if (sort === 'recent_played') {
      const order = new Map(db.listeningHistory.map((h, i) => [h.trackId, i]));
      return [...items].sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
    }
    return items;
  }, [db.likedTrackIds, db.tracks, db.listeningHistory, sort, lang]);

  const savedAlbums = useMemo(
    () =>
      db.savedAlbumIds
        .map((id) => db.albums.find((a) => a.id === id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a)),
    [db.savedAlbumIds, db.albums],
  );

  const savedPlaylists = useMemo(
    () =>
      db.savedPlaylistIds
        .map((id) => db.playlists.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [db.savedPlaylistIds, db.playlists],
  );

  const followedArtists = useMemo(
    () =>
      db.followedArtistIds
        .map((id) => db.artists.find((a) => a.id === id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a)),
    [db.followedArtistIds, db.artists],
  );

  const downloadedTracks = useMemo(
    () =>
      db.downloadedTrackIds
        .map((id) => db.tracks.find((tr) => tr.id === id))
        .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr)),
    [db.downloadedTrackIds, db.tracks],
  );

  const tabs: { id: LibTab; label: string; count: number }[] = [
    { id: 'all', label: t('filter_all'), count: savedPlaylists.length + savedAlbums.length + likedTracks.length },
    { id: 'playlists', label: t('nav_playlists'), count: savedPlaylists.length },
    { id: 'albums', label: t('filter_albums'), count: savedAlbums.length },
    { id: 'artists', label: t('side_artists'), count: followedArtists.length },
    { id: 'liked', label: t('side_liked'), count: likedTracks.length },
    { id: 'downloaded', label: t('downloaded_music'), count: downloadedTracks.length },
  ];

  const sorts: { id: SortMode; label: string }[] = [
    { id: 'recent_added', label: t('sort_recent_added') },
    { id: 'alpha', label: t('sort_alpha') },
    { id: 'recent_played', label: t('sort_recent_played') },
    { id: 'most_played', label: t('sort_most_played') },
  ];

  return (
    <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl max-w-[1440px] mx-auto">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {t('library_title')}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {lang === 'fa'
              ? 'پلی‌لیست‌ها، آلبوم‌های ذخیره‌شده، هنرمندان دنبال‌شده و آهنگ‌های دانلودشده'
              : 'Your saved playlists, albums, followed artists, liked songs, and demo archive.'}
          </p>
        </div>

        {/* Sort pills */}
        <div className="flex flex-wrap items-center gap-2">
          {sorts.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSort(s.id)}
              className={`px-3 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
                sort === s.id
                  ? 'bg-primary-container border-primary text-on-primary-container'
                  : 'bg-surface-container border-outline text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-gutter-xs" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-full font-label text-label-md transition-colors inline-flex items-center gap-2 ${
              tab === item.id
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container border border-outline text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {item.label}
            <span className="opacity-75 text-label-sm tabular-nums">{formatNumber(item.count)}</span>
          </button>
        ))}
      </div>

      {/* Liked Songs */}
      {(tab === 'all' || tab === 'liked') && (
        <section id="liked" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-2">
            <Icon name="favorite" filled className="text-primary text-title-lg" />
            {t('side_liked')}
          </h2>
          {likedTracks.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant bg-surface-container border border-outline rounded-lg p-gutter-lg">
              {lang === 'fa' ? 'هنوز آهنگی لایک نکرده‌اید.' : 'No liked songs yet. Click the heart icon on any track.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {likedTracks.map((track) => (
                <TrackCard key={track.id} track={track} queue={likedTracks} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Playlists */}
      {(tab === 'all' || tab === 'playlists') && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {t('nav_playlists')}
          </h2>
          {savedPlaylists.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant bg-surface-container border border-outline rounded-lg p-gutter-lg">
              {lang === 'fa' ? 'پلی‌لیستی ذخیره نشده است.' : 'No saved playlists yet.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {savedPlaylists.map((pl) => (
                <PlaylistCard key={pl.id} playlist={pl} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Albums */}
      {(tab === 'all' || tab === 'albums') && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {t('filter_albums')}
          </h2>
          {savedAlbums.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant bg-surface-container border border-outline rounded-lg p-gutter-lg">
              {lang === 'fa' ? 'آلبومی ذخیره نشده است.' : 'No saved albums yet.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {savedAlbums.map((al) => (
                <AlbumCard key={al.id} album={al} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Artists */}
      {(tab === 'all' || tab === 'artists') && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {t('side_artists')}
          </h2>
          {followedArtists.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant bg-surface-container border border-outline rounded-lg p-gutter-lg">
              {lang === 'fa' ? 'هنرمندی را دنبال نکرده‌اید.' : 'No followed artists yet.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {followedArtists.map((a) => (
                <ArtistCard key={a.id} artist={a} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Downloaded Music Table */}
      {(tab === 'all' || tab === 'downloaded') && (
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-2">
              <Icon name="download_done" className="text-success text-title-lg" />
              {t('downloaded_music')}
            </h2>
            <span className="px-3 py-1 rounded-full bg-surface-container-high border border-outline font-label text-label-sm text-on-surface-variant">
              {t('demo_archive')}
            </span>
          </div>
          <div className="bg-surface-container border border-outline rounded-xl overflow-x-auto">
            <table className="w-full min-w-[640px] text-start">
              <thead>
                <tr className="border-b border-outline text-on-surface-variant font-label text-label-sm uppercase">
                  <th className="py-3 px-4 text-start">#</th>
                  <th className="py-3 px-4 text-start">{lang === 'fa' ? 'عنوان آهنگ' : 'Track'}</th>
                  <th className="py-3 px-4 text-start">{lang === 'fa' ? 'هنرمند' : 'Artist'}</th>
                  <th className="py-3 px-4 text-start">{lang === 'fa' ? 'کیفیت' : 'Quality'}</th>
                  <th className="py-3 px-4 text-start">{t('download_status')}</th>
                  <th className="py-3 px-4 text-end">{lang === 'fa' ? 'پخش' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {downloadedTracks.map((tr, idx) => (
                  <tr key={tr.id} className="hover:bg-surface-container-high transition-colors">
                    <td className="py-3 px-4 font-label text-label-sm text-on-surface-variant tabular-nums">
                      {formatNumber(idx + 1)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Artwork src={tr.coverUrl} alt={tr.titleEn} className="w-10 h-10 rounded-sm object-cover shrink-0" />
                        <span className="font-title text-title-md text-on-surface">
                          {lang === 'fa' ? tr.titleFa : tr.titleEn}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-body text-body-sm text-on-surface-variant">
                      {lang === 'fa' ? tr.artistNameFa : tr.artistName}
                    </td>
                    <td className="py-3 px-4 font-label text-label-sm text-on-surface-variant">
                      {tr.audioQuality}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
                        <Icon name="check_circle" filled className="text-body-md" />
                        {t('downloaded_demo')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playTrack(tr, downloadedTracks)}
                          className="w-9 h-9 rounded-full bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center justify-center"
                          aria-label={`Play ${tr.titleEn}`}
                        >
                          <Icon name="play_arrow" filled className="text-title-md" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            notify(
                              lang === 'fa'
                                ? `فایل دمو «${tr.titleFa}» در آرشیو آفلاین قرار دارد.`
                                : `Demo archive copy ready for "${tr.titleEn}".`,
                              'info',
                            )
                          }
                          className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center"
                          aria-label="Info"
                        >
                          <Icon name="info" className="text-title-md" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {downloadedTracks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-body-sm text-on-surface-variant">
                      {lang === 'fa' ? 'موردی دانلود نشده است.' : 'No downloaded tracks yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
