import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';

export const PlaylistPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang, t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { playTrack, currentTrack, isPlaying, addToQueue } = usePlayer();
  const { notify } = useToast();

  const playlist =
    db.playlists.find((p) => p.id === id) ??
    db.playlists.find((p) => p.id === 'tehran-late-night') ??
    db.playlists[0];

  const [editOpen, setEditOpen] = useState(false);
  const [titleEn, setTitleEn] = useState('');
  const [titleFa, setTitleFa] = useState('');
  const [description, setDescription] = useState('');

  const playlistTracks = useMemo(() => {
    if (!playlist) return [];
    return playlist.trackIds
      .map((tid) => db.tracks.find((tr) => tr.id === tid))
      .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr));
  }, [playlist, db.tracks]);

  const recommendedTracks = useMemo(() => {
    if (!playlist) return [];
    const set = new Set(playlist.trackIds);
    return db.tracks.filter((tr) => !set.has(tr.id) && tr.status !== 'Draft').slice(0, 5);
  }, [playlist, db.tracks]);

  if (!playlist) {
    return (
      <div className="p-gutter-xl text-center text-on-surface-variant">
        Playlist not found.
      </div>
    );
  }

  const isSaved = db.savedPlaylistIds.includes(playlist.id);
  const title = lang === 'fa' ? playlist.titleFa : playlist.titleEn;

  const openEdit = () => {
    setTitleEn(playlist.titleEn);
    setTitleFa(playlist.titleFa);
    setDescription(playlist.description);
    setEditOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    repo.updatePlaylist(playlist.id, {
      titleEn: titleEn.trim() || playlist.titleEn,
      titleFa: titleFa.trim() || playlist.titleFa,
      description: description.trim(),
    });
    setEditOpen(false);
    notify(lang === 'fa' ? 'پلی‌لیست با موفقیت ویرایش شد.' : 'Playlist updated.', 'success');
  };

  const handleAddTrack = (trackId: string) => {
    if (playlist.trackIds.includes(trackId)) return;
    repo.updatePlaylist(playlist.id, { trackIds: [...playlist.trackIds, trackId] });
    notify(lang === 'fa' ? 'آهنگ به پلی‌لیست اضافه شد.' : 'Track added to playlist.', 'success');
  };

  const handleRemoveTrack = (trackId: string) => {
    repo.updatePlaylist(playlist.id, {
      trackIds: playlist.trackIds.filter((x) => x !== trackId),
    });
    notify(lang === 'fa' ? 'آهنگ از پلی‌لیست حذف شد.' : 'Track removed from playlist.', 'info');
  };

  return (
    <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl max-w-[1440px] mx-auto">
      {/* Playlist Header */}
      <section className="bg-surface-container border border-outline rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row items-center md:items-end gap-gutter-lg">
        <Artwork
          src={playlist.coverUrl}
          alt={title}
          className="w-44 h-44 md:w-52 md:h-52 rounded-lg object-cover border border-outline shadow-2xl shrink-0"
          fallbackIcon="queue_music"
        />
        <div className="flex flex-col items-center md:items-start text-center md:text-start gap-gutter-sm flex-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm uppercase">
            <Icon name="queue_music" className="text-body-sm" />
            {playlist.badge ?? 'Playlist'}
          </span>
          <h1 className="font-display text-display-xl-mobile md:text-headline-lg text-on-surface">
            {title}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
            {playlist.description}
          </p>
          <p className="font-label text-label-sm text-on-surface-variant">
            {playlist.creator} · <span className="tabular-nums">{formatNumber(playlistTracks.length)}</span>{' '}
            {lang === 'fa' ? 'آهنگ' : 'tracks'} · {playlist.duration}
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => {
                if (playlistTracks[0]) playTrack(playlistTracks[0], playlistTracks);
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors"
            >
              <Icon name="play_arrow" filled className="text-title-md" />
              {t('play')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (playlistTracks.length === 0) return;
                const shuffled = [...playlistTracks].sort(() => Math.random() - 0.5);
                playTrack(shuffled[0], shuffled);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-high border border-outline hover:border-primary text-on-surface font-label text-label-md transition-colors"
            >
              <Icon name="shuffle" className="text-title-md" />
              {t('shuffle')}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = repo.toggleSavePlaylist(playlist.id);
                notify(next ? 'Playlist saved to library.' : 'Removed from library.', next ? 'success' : 'info');
              }}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border font-label text-label-md transition-colors ${
                isSaved
                  ? 'bg-primary-container border-primary text-on-primary-container'
                  : 'bg-surface-container-high border-outline text-on-surface hover:border-primary'
              }`}
            >
              <Icon name="bookmark" filled={isSaved} className="text-title-md" />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={openEdit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-high border border-outline hover:border-primary text-on-surface font-label text-label-md transition-colors"
            >
              <Icon name="edit" className="text-title-md" />
              {t('edit')}
            </button>
          </div>
        </div>
      </section>

      {/* Playlist Tracklist */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">
          {lang === 'fa' ? 'لیست آهنگ‌ها' : 'Track List'}
        </h2>
        <div className="bg-surface-container border border-outline rounded-xl overflow-x-auto">
          <table className="w-full min-w-[640px] text-start">
            <thead>
              <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                <th className="py-3 px-4 text-start">#</th>
                <th className="py-3 px-4 text-start">{lang === 'fa' ? 'عنوان' : 'Track'}</th>
                <th className="py-3 px-4 text-start">{lang === 'fa' ? 'آلبوم' : 'Album'}</th>
                <th className="py-3 px-4 text-start">{lang === 'fa' ? 'مدت' : 'Duration'}</th>
                <th className="py-3 px-4 text-end">{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {playlistTracks.map((tr, idx) => {
                const liked = db.likedTrackIds.includes(tr.id);
                const active = currentTrack?.id === tr.id && isPlaying;
                return (
                  <tr key={tr.id} className="hover:bg-surface-container-high transition-colors">
                    <td className="py-3 px-4 font-label text-label-sm text-on-surface-variant tabular-nums">
                      {formatNumber(idx + 1)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Artwork src={tr.coverUrl} alt={tr.titleEn} className="w-11 h-11 rounded-sm object-cover shrink-0" />
                        <div>
                          <p className="font-title text-title-md text-on-surface">
                            {lang === 'fa' ? tr.titleFa : tr.titleEn}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {lang === 'fa' ? tr.artistNameFa : tr.artistName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-body text-body-sm text-on-surface-variant">
                      {tr.albumName}
                    </td>
                    <td className="py-3 px-4 font-label text-label-sm text-on-surface-variant tabular-nums">
                      {tr.duration}
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => playTrack(tr, playlistTracks)}
                          aria-label={`Play ${tr.titleEn}`}
                          className="w-8 h-8 rounded-full bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center justify-center"
                        >
                          <Icon name={active ? 'pause' : 'play_arrow'} filled className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => repo.toggleLikeTrack(tr.id)}
                          aria-label="Favorite"
                          className={`w-8 h-8 rounded-full hover:bg-surface-container inline-flex items-center justify-center ${
                            liked ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                          }`}
                        >
                          <Icon name="favorite" filled={liked} className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            addToQueue(tr);
                            notify(`Added "${tr.titleEn}" to queue.`, 'info');
                          }}
                          aria-label="Add to queue"
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center"
                        >
                          <Icon name="queue_music" className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveTrack(tr.id)}
                          aria-label="Remove track"
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-error inline-flex items-center justify-center"
                        >
                          <Icon name="remove_circle_outline" className="text-body-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {playlistTracks.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-body-sm text-on-surface-variant">
                    {lang === 'fa' ? 'این پلی‌لیست خالی است.' : 'This playlist is empty. Add tracks below.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recommended Tracks */}
      {recommendedTracks.length > 0 && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'آهنگ‌های پیشنهادی برای افزودن' : 'Recommended Tracks'}
          </h2>
          <div className="flex flex-col gap-gutter-xs">
            {recommendedTracks.map((tr) => (
              <div
                key={tr.id}
                className="bg-surface-container hover:bg-surface-container-high border border-outline rounded-lg p-3 flex items-center justify-between gap-gutter-md transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Artwork src={tr.coverUrl} alt={tr.titleEn} className="w-12 h-12 rounded-sm object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-on-surface truncate">
                      {lang === 'fa' ? tr.titleFa : tr.titleEn}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant truncate">
                      {lang === 'fa' ? tr.artistNameFa : tr.artistName} · {tr.duration}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddTrack(tr.id)}
                  className="px-4 py-1.5 rounded-full bg-surface-container-high hover:bg-primary border border-outline hover:border-primary text-on-surface hover:text-on-primary font-label text-label-sm inline-flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Icon name="add" className="text-body-md" />
                  {lang === 'fa' ? 'افزودن' : 'Add'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Edit Playlist Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={lang === 'fa' ? 'ویرایش پلی‌لیست' : 'Edit Playlist'}
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">Title (English)</span>
            <input
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2 text-body-md text-on-surface focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">Title (Persian)</span>
            <input
              type="text"
              dir="rtl"
              value={titleFa}
              onChange={(e) => setTitleFa(e.target.value)}
              className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2 text-body-md text-on-surface font-persian focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2 text-body-md text-on-surface focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 rounded-full border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-md"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
            >
              {t('save_changes')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
