import React, { useMemo, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';

export const AlbumTrackDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isTrackRoute = location.pathname.startsWith('/track');

  const { lang, t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { playTrack, currentTrack, isPlaying, addToQueue } = usePlayer();
  const { notify } = useToast();

  const [addToPlaylistOpen, setAddToPlaylistOpen] = useState(false);

  const focusedRouteTrack = useMemo(() => {
    if (!isTrackRoute || !id) return undefined;
    return db.tracks.find((tr) => tr.id === id || tr.slug === id);
  }, [isTrackRoute, id, db.tracks]);

  const album = useMemo(() => {
    if (focusedRouteTrack) {
      return db.albums.find((al) => al.id === focusedRouteTrack.albumId);
    }
    return (
      db.albums.find((al) => al.id === id || al.slug === id) ??
      db.albums.find((al) => al.id === 'midnight-tehran') ??
      db.albums[0]
    );
  }, [focusedRouteTrack, db.albums, id]);

  const albumTracks = useMemo(() => {
    if (!album) return focusedRouteTrack ? [focusedRouteTrack] : [];
    const fromIds = album.trackIds
      .map((tid) => db.tracks.find((tr) => tr.id === tid))
      .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr));
    if (fromIds.length > 0) return fromIds;
    return db.tracks.filter((tr) => tr.albumId === album.id);
  }, [album, db.tracks, focusedRouteTrack]);

  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  const activeTrack = useMemo(() => {
    if (selectedTrackId) {
      const found = albumTracks.find((tr) => tr.id === selectedTrackId);
      if (found) return found;
    }
    if (focusedRouteTrack) return focusedRouteTrack;
    return albumTracks[0] ?? db.tracks[0];
  }, [selectedTrackId, albumTracks, focusedRouteTrack, db.tracks]);

  if (!album && !activeTrack) {
    return (
      <div className="p-gutter-xl text-center text-on-surface-variant">
        Item not found.
      </div>
    );
  }

  const isSavedAlbum = album ? db.savedAlbumIds.includes(album.id) : false;
  const isLikedActive = activeTrack ? db.likedTrackIds.includes(activeTrack.id) : false;
  const isDownloadedActive = activeTrack ? db.downloadedTrackIds.includes(activeTrack.id) : false;

  const title = album
    ? lang === 'fa'
      ? album.titleFa
      : album.titleEn
    : activeTrack
      ? lang === 'fa'
        ? activeTrack.titleFa
        : activeTrack.titleEn
      : '';

  const handleDownload = (trackId: string, trackTitle: string, allowed: boolean) => {
    if (!allowed || !db.settings.enableDownloadsDemo) {
      notify(
        lang === 'fa'
          ? `آهنگ «${trackTitle}» فقط برای پخش آنلاین مجاز است.`
          : `"${trackTitle}" is Stream Only and not permitted for download.`,
        'warning',
      );
      return;
    }
    repo.recordDownload(trackId);
    notify(
      lang === 'fa'
        ? `نسخه دمو «${trackTitle}» به آرشیو دانلودها اضافه شد.`
        : `Simulated download saved for "${trackTitle}" (Demo Archive).`,
      'success',
    );
  };

  const handleShuffleAlbum = () => {
    if (albumTracks.length === 0) return;
    const shuffled = [...albumTracks].sort(() => Math.random() - 0.5);
    playTrack(shuffled[0], shuffled);
  };

  const handleAddAlbumToPlaylist = (playlistId: string) => {
    const playlist = db.playlists.find((p) => p.id === playlistId);
    if (!playlist) return;
    const merged = Array.from(new Set([...playlist.trackIds, ...albumTracks.map((tr) => tr.id)]));
    repo.updatePlaylist(playlist.id, { trackIds: merged });
    setAddToPlaylistOpen(false);
    notify(
      lang === 'fa'
        ? `ترک‌ها به پلی‌لیست «${playlist.titleFa}» اضافه شدند.`
        : `Added album tracks to "${playlist.titleEn}".`,
      'success',
    );
  };

  return (
    <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl max-w-[1440px] mx-auto">
      {/* Album / Track Hero */}
      <section className="bg-surface-container border border-outline rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row gap-gutter-lg items-center md:items-end">
        <Artwork
          src={album?.coverUrl ?? activeTrack?.coverUrl ?? ''}
          alt={title}
          className="w-48 h-48 md:w-56 md:h-56 rounded-lg object-cover border border-outline shadow-2xl shrink-0"
          fallbackIcon="album"
        />
        <div className="flex flex-col items-center md:items-start text-center md:text-start gap-gutter-sm flex-1 min-w-0">
          <span className="font-label text-label-sm uppercase tracking-wider text-on-primary-container">
            {album?.categoryTag ?? (lang === 'fa' ? 'تک‌آهنگ' : 'Single')}
          </span>
          <h1 className="font-display text-display-xl-mobile md:text-headline-lg text-on-surface">
            {title}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            <Link
              to={`/artist/${album?.artistId ?? activeTrack?.artistId ?? 'aria-darvish'}`}
              className="text-on-surface hover:text-primary font-semibold transition-colors"
            >
              {album?.artistName ?? activeTrack?.artistName}
            </Link>{' '}
            · {album?.releaseDate ?? activeTrack?.releaseDate} ·{' '}
            <span className="tabular-nums">{formatNumber(albumTracks.length)}</span>{' '}
            {lang === 'fa' ? 'آهنگ' : 'Tracks'}
          </p>
          {album?.description && (
            <p className="font-body text-body-sm text-on-surface-variant max-w-2xl">
              {album.description}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => {
                const startTrack = activeTrack ?? albumTracks[0];
                if (startTrack) playTrack(startTrack, albumTracks);
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors"
            >
              <Icon name="play_arrow" filled className="text-title-md" />
              {lang === 'fa' ? 'پخش آلبوم' : 'Play Album'}
            </button>
            <button
              type="button"
              onClick={handleShuffleAlbum}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-high border border-outline hover:border-primary text-on-surface font-label text-label-md transition-colors"
            >
              <Icon name="shuffle" className="text-title-md" />
              {t('shuffle')}
            </button>
            {album && (
              <button
                type="button"
                onClick={() => {
                  const saved = repo.toggleSaveAlbum(album.id);
                  notify(
                    saved
                      ? `Saved "${album.titleEn}" to your library.`
                      : `Removed "${album.titleEn}" from library.`,
                    saved ? 'success' : 'info',
                  );
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border font-label text-label-md transition-colors ${
                  isSavedAlbum
                    ? 'bg-primary-container border-primary text-on-primary-container'
                    : 'bg-surface-container-high border-outline text-on-surface hover:border-primary'
                }`}
              >
                <Icon name="bookmark" filled={isSavedAlbum} className="text-title-md" />
                {isSavedAlbum
                  ? lang === 'fa'
                    ? 'ذخیره‌شده'
                    : 'Saved'
                  : lang === 'fa'
                    ? 'ذخیره آلبوم'
                    : 'Save Album'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setAddToPlaylistOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-high border border-outline hover:border-primary text-on-surface font-label text-label-md transition-colors"
            >
              <Icon name="playlist_add" className="text-title-md" />
              {lang === 'fa' ? 'افزودن به پلی‌لیست' : 'Add to Playlist'}
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Tracklist + Track Info Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        {/* Tracklist Table */}
        <section className="lg:col-span-2 bg-surface-container border border-outline rounded-xl overflow-x-auto">
          <table className="w-full min-w-[600px] text-start">
            <thead>
              <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                <th className="py-3 px-4 text-start">#</th>
                <th className="py-3 px-4 text-start">{lang === 'fa' ? 'عنوان' : 'Title'}</th>
                <th className="py-3 px-4 text-start">{lang === 'fa' ? 'دسترسی دانلود' : 'Access'}</th>
                <th className="py-3 px-4 text-start">{lang === 'fa' ? 'پخش‌ها' : 'Plays'}</th>
                <th className="py-3 px-4 text-end">{lang === 'fa' ? 'مدت' : 'Duration'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {albumTracks.map((tr, idx) => {
                const isSelected = activeTrack?.id === tr.id;
                const isNowPlaying = currentTrack?.id === tr.id && isPlaying;
                return (
                  <tr
                    key={tr.id}
                    onClick={() => setSelectedTrackId(tr.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-surface-container-high' : 'hover:bg-surface-container-high/60'
                    }`}
                  >
                    <td className="py-3.5 px-4 font-label text-label-sm tabular-nums text-on-surface-variant">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playTrack(tr, albumTracks);
                          setSelectedTrackId(tr.id);
                        }}
                        className="w-7 h-7 rounded-full hover:bg-primary text-on-surface flex items-center justify-center transition-colors"
                        aria-label={`Play ${tr.titleEn}`}
                      >
                        {isNowPlaying ? (
                          <Icon name="pause" filled className="text-body-lg text-primary" />
                        ) : (
                          formatNumber(idx + 1)
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className={`font-title text-title-md ${isSelected ? 'text-primary' : 'text-on-surface'}`}>
                        {lang === 'fa' ? tr.titleFa : tr.titleEn}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {lang === 'fa' ? tr.artistNameFa : tr.artistName}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      {tr.downloadAllowed ? (
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
                          <Icon name="download" className="text-body-md" />
                          {lang === 'fa' ? 'قابل دانلود' : 'Downloadable'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant">
                          <Icon name="headphones" className="text-body-md" />
                          {lang === 'fa' ? 'فقط پخش آنلاین' : 'Stream Only'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-label text-label-sm text-on-surface-variant tabular-nums">
                      {formatNumber(tr.playCount)}
                    </td>
                    <td className="py-3.5 px-4 text-end font-label text-label-sm text-on-surface-variant tabular-nums">
                      {tr.duration}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Track Information Sidebar */}
        {activeTrack && (
          <aside className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md self-start">
            <h2 className="font-title text-title-lg text-on-surface">
              {lang === 'fa' ? 'اطلاعات آهنگ' : 'Track Information'}
            </h2>
            <div className="flex items-center gap-gutter-sm">
              <Artwork
                src={activeTrack.coverUrl}
                alt={activeTrack.titleEn}
                className="w-16 h-16 rounded-md object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="font-title text-title-md text-on-surface truncate">
                  {lang === 'fa' ? activeTrack.titleFa : activeTrack.titleEn}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant truncate">
                  {lang === 'fa' ? activeTrack.artistNameFa : activeTrack.artistName}
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">
              {activeTrack.description}
            </p>
            <dl className="border-t border-outline pt-gutter-md flex flex-col gap-2 font-body text-body-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-on-surface-variant">{lang === 'fa' ? 'سبک' : 'Genre'}</dt>
                <dd className="text-on-surface">{lang === 'fa' ? activeTrack.genreFa : activeTrack.genre}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-on-surface-variant">{lang === 'fa' ? 'زبان' : 'Language'}</dt>
                <dd className="text-on-surface">{activeTrack.language}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-on-surface-variant">{lang === 'fa' ? 'کیفیت' : 'Quality'}</dt>
                <dd className="text-on-surface">{activeTrack.audioQuality}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-on-surface-variant">{lang === 'fa' ? 'تاریخ انتشار' : 'Release'}</dt>
                <dd className="text-on-surface tabular-nums">{activeTrack.releaseDate}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-on-surface-variant">{lang === 'fa' ? 'وضعیت فایل' : 'Access'}</dt>
                <dd className={activeTrack.downloadAllowed ? 'text-success' : 'text-warning'}>
                  {activeTrack.downloadAllowed
                    ? lang === 'fa'
                      ? 'قابل دانلود (دمو)'
                      : 'Downloadable'
                    : lang === 'fa'
                      ? 'فقط پخش آنلاین'
                      : 'Stream Only'}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2 pt-gutter-xs">
              <button
                type="button"
                onClick={() =>
                  handleDownload(
                    activeTrack.id,
                    lang === 'fa' ? activeTrack.titleFa : activeTrack.titleEn,
                    activeTrack.downloadAllowed,
                  )
                }
                disabled={!activeTrack.downloadAllowed || !db.settings.enableDownloadsDemo}
                className={`w-full py-2.5 rounded-full font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors ${
                  activeTrack.downloadAllowed && db.settings.enableDownloadsDemo
                    ? 'bg-primary hover:bg-primary-hover text-on-primary'
                    : 'bg-surface-container-high border border-outline text-on-surface-variant cursor-not-allowed'
                }`}
              >
                <Icon
                  name={
                    isDownloadedActive
                      ? 'download_done'
                      : activeTrack.downloadAllowed
                        ? 'download'
                        : 'lock'
                  }
                  className="text-title-md"
                />
                {!activeTrack.downloadAllowed
                  ? lang === 'fa'
                    ? 'فقط پخش آنلاین'
                    : 'Stream Only'
                  : isDownloadedActive
                    ? lang === 'fa'
                      ? 'در آرشیو دانلودها'
                      : 'Downloaded (Demo)'
                    : lang === 'fa'
                      ? 'دانلود (دمو)'
                      : 'Download Track (Demo)'}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => repo.toggleLikeTrack(activeTrack.id)}
                  className={`py-2 rounded-full border font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors ${
                    isLikedActive
                      ? 'bg-primary-container border-primary text-on-primary-container'
                      : 'bg-surface-container-high border-outline text-on-surface hover:border-primary'
                  }`}
                >
                  <Icon name="favorite" filled={isLikedActive} className="text-body-lg" />
                  {isLikedActive ? 'Liked' : 'Like'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToQueue(activeTrack);
                    notify(`Added "${activeTrack.titleEn}" to queue.`, 'info');
                  }}
                  className="py-2 rounded-full bg-surface-container-high border border-outline hover:border-primary text-on-surface font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Icon name="queue_music" className="text-body-lg" />
                  {t('queue')}
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Add to Playlist Modal */}
      <Modal
        open={addToPlaylistOpen}
        onClose={() => setAddToPlaylistOpen(false)}
        title={lang === 'fa' ? 'افزودن به پلی‌لیست' : 'Add Album to Playlist'}
      >
        <div className="flex flex-col gap-2">
          {db.playlists.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => handleAddAlbumToPlaylist(pl.id)}
              className="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-high hover:bg-outline/60 border border-outline text-start transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Artwork src={pl.coverUrl} alt={pl.titleEn} className="w-12 h-12 rounded-sm object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="font-title text-title-md text-on-surface truncate">
                    {lang === 'fa' ? pl.titleFa : pl.titleEn}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {formatNumber(pl.trackIds.length)} {lang === 'fa' ? 'ترک' : 'Tracks'}
                  </p>
                </div>
              </div>
              <Icon name="add_circle" className="text-primary text-title-lg shrink-0" />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
