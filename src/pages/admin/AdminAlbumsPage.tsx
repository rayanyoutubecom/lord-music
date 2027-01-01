import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { ASSETS } from '../../content/assets';
import { Album, Playlist } from '../../types/models';

const EMPTY_ALBUM = {
  titleEn: '',
  titleFa: '',
  artistId: 'aria-darvish',
  genre: 'Electronic',
  releaseDate: '2026-12-30',
  categoryTag: 'Featured Album' as Album['categoryTag'],
  status: 'Published' as Album['status'],
  description: '',
  coverUrl: ASSETS.albumTehran as string,
};

export const AdminAlbumsPage: React.FC = () => {
  const { openMobileMenu } = useOutletContext<{ openMobileMenu: () => void }>();
  const { lang, t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [albumForm, setAlbumForm] = useState(EMPTY_ALBUM);
  const [managedAlbumId, setManagedAlbumId] = useState<string>(db.albums[0]?.id ?? '');
  const [plModalOpen, setPlModalOpen] = useState(false);
  const [editingPlId, setEditingPlId] = useState<string | null>(null);
  const [plForm, setPlForm] = useState({
    titleEn: '',
    titleFa: '',
    creator: 'LORD MUSIC Editorial',
    description: '',
    badge: 'Editorial',
    coverUrl: ASSETS.playlistNightDrive as string,
  });

  const managedAlbum = db.albums.find((a) => a.id === managedAlbumId) ?? db.albums[0];

  const handleSaveAlbum = (e: React.FormEvent) => {
    e.preventDefault();
    const artist = db.artists.find((a) => a.id === albumForm.artistId) ?? db.artists[0];
    if (editingAlbumId) {
      repo.updateAlbum(editingAlbumId, {
        ...albumForm,
        artistName: artist?.nameEn ?? 'Aria Darvish',
      });
      notify(`Updated album "${albumForm.titleEn}".`, 'success');
    } else {
      repo.createAlbum({
        ...albumForm,
        artistName: artist?.nameEn ?? 'Aria Darvish',
        visibility: 'Public',
        trackIds: [],
        featured: false,
        slug: albumForm.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        seoTitle: `${albumForm.titleEn} | LORD MUSIC`,
        metaDescription: albumForm.description,
      });
      notify(`Created album "${albumForm.titleEn}".`, 'success');
    }
    setEditingAlbumId(null);
    setAlbumForm(EMPTY_ALBUM);
  };

  const handleEditAlbum = (al: Album) => {
    setEditingAlbumId(al.id);
    setAlbumForm({
      titleEn: al.titleEn,
      titleFa: al.titleFa,
      artistId: al.artistId,
      genre: al.genre,
      releaseDate: al.releaseDate,
      categoryTag: al.categoryTag,
      status: al.status,
      description: al.description,
      coverUrl: al.coverUrl,
    });
  };

  const moveAlbumTrack = (trackId: string, dir: -1 | 1) => {
    if (!managedAlbum) return;
    const ids = [...managedAlbum.trackIds];
    const idx = ids.indexOf(trackId);
    const next = idx + dir;
    if (idx === -1 || next < 0 || next >= ids.length) return;
    [ids[idx], ids[next]] = [ids[next], ids[idx]];
    repo.updateAlbum(managedAlbum.id, { trackIds: ids });
  };

  const removeTrackFromAlbum = (trackId: string) => {
    if (!managedAlbum) return;
    repo.updateAlbum(managedAlbum.id, {
      trackIds: managedAlbum.trackIds.filter((x) => x !== trackId),
    });
  };

  const addTrackToAlbum = (trackId: string) => {
    if (!managedAlbum || managedAlbum.trackIds.includes(trackId)) return;
    repo.updateAlbum(managedAlbum.id, {
      trackIds: [...managedAlbum.trackIds, trackId],
    });
  };

  const openPlaylistModal = (pl?: Playlist) => {
    if (pl) {
      setEditingPlId(pl.id);
      setPlForm({
        titleEn: pl.titleEn,
        titleFa: pl.titleFa,
        creator: pl.creator,
        description: pl.description,
        badge: pl.badge ?? 'Editorial',
        coverUrl: pl.coverUrl,
      });
    } else {
      setEditingPlId(null);
      setPlForm({
        titleEn: '',
        titleFa: '',
        creator: 'LORD MUSIC Editorial',
        description: '',
        badge: 'Editorial',
        coverUrl: ASSETS.playlistNightDrive as string,
      });
    }
    setPlModalOpen(true);
  };

  const handleSavePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPlId) {
      repo.updatePlaylist(editingPlId, plForm);
      notify(`Updated playlist "${plForm.titleEn}".`, 'success');
    } else {
      repo.createPlaylist({
        ...plForm,
        trackIds: db.tracks.slice(0, 3).map((tr) => tr.id),
        duration: '12 min',
        visibility: 'Public',
        featured: false,
        status: 'Published',
      });
      notify(`Created playlist "${plForm.titleEn}".`, 'success');
    }
    setPlModalOpen(false);
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={t('admin_albums_title')}
        subtitle={t('admin_albums_sub')}
        onOpenMenu={openMobileMenu}
        actions={
          <button
            type="button"
            onClick={() => openPlaylistModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
          >
            <Icon name="playlist_add" className="text-title-md" />
            New Playlist
          </button>
        }
      />

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        {/* Albums Catalog */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <div className="lg:col-span-2 bg-surface-container border border-outline rounded-xl overflow-x-auto">
            <div className="p-gutter-md border-b border-outline">
              <h2 className="font-title text-title-lg text-on-surface">Albums Catalog</h2>
            </div>
            <table className="w-full min-w-[580px] text-start">
              <thead>
                <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                  <th className="py-3 px-4 text-start">Album</th>
                  <th className="py-3 px-4 text-start">Category</th>
                  <th className="py-3 px-4 text-start">Tracks</th>
                  <th className="py-3 px-4 text-start">Status</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {db.albums.map((al) => (
                  <tr
                    key={al.id}
                    className={`hover:bg-surface-container-high transition-colors ${
                      managedAlbum?.id === al.id ? 'bg-surface-container-high/60' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setManagedAlbumId(al.id)}
                        className="flex items-center gap-3 text-start"
                      >
                        <Artwork src={al.coverUrl} alt={al.titleEn} className="w-11 h-11 rounded-sm object-cover shrink-0" />
                        <div>
                          <p className="font-title text-title-md text-on-surface">
                            {lang === 'fa' ? al.titleFa : al.titleEn}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">{al.artistName}</p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 font-body text-body-sm text-on-surface-variant">{al.categoryTag}</td>
                    <td className="py-3 px-4 font-label text-label-sm tabular-nums">{formatNumber(al.trackIds.length)}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          repo.updateAlbum(al.id, {
                            status: al.status === 'Published' ? 'Draft' : 'Published',
                          })
                        }
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          al.status === 'Published' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'
                        }`}
                      >
                        {al.status}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditAlbum(al)}
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary inline-flex items-center justify-center"
                          aria-label="Edit"
                        >
                          <Icon name="edit" className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            repo.deleteAlbum(al.id);
                            notify(`Deleted album "${al.titleEn}".`, 'info');
                          }}
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-error inline-flex items-center justify-center"
                          aria-label="Delete"
                        >
                          <Icon name="delete" className="text-body-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add / Edit Album Form */}
          <form
            onSubmit={handleSaveAlbum}
            className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm self-start"
          >
            <h2 className="font-title text-title-lg text-on-surface">
              {editingAlbumId ? 'Edit Album' : 'Create Album'}
            </h2>
            <input
              type="text"
              required
              placeholder="Album Title (English)"
              value={albumForm.titleEn}
              onChange={(e) => setAlbumForm({ ...albumForm, titleEn: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <input
              type="text"
              dir="rtl"
              required
              placeholder="عنوان آلبوم (فارسی)"
              value={albumForm.titleFa}
              onChange={(e) => setAlbumForm({ ...albumForm, titleFa: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm font-persian text-on-surface"
            />
            <select
              value={albumForm.artistId}
              onChange={(e) => setAlbumForm({ ...albumForm, artistId: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            >
              {db.artists.map((a) => (
                <option key={a.id} value={a.id}>{a.nameEn}</option>
              ))}
            </select>
            <select
              value={albumForm.categoryTag}
              onChange={(e) => setAlbumForm({ ...albumForm, categoryTag: e.target.value as Album['categoryTag'] })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            >
              <option value="Featured Album">Featured Album</option>
              <option value="Persian Music">Persian Music</option>
              <option value="International Music">International Music</option>
            </select>
            <textarea
              rows={2}
              placeholder="Album description"
              value={albumForm.description}
              onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <div className="flex justify-end gap-2 pt-2">
              {editingAlbumId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAlbumId(null);
                    setAlbumForm(EMPTY_ALBUM);
                  }}
                  className="px-4 py-2 rounded-full border border-outline text-on-surface-variant font-label text-label-sm"
                >
                  {t('cancel')}
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
              >
                {editingAlbumId ? t('save_changes') : 'Create Album'}
              </button>
            </div>
          </form>
        </section>

        {/* Album Tracklist Manager */}
        {managedAlbum && (
          <section className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-title-lg text-on-surface">
                Tracklist Manager: <span className="text-primary">{managedAlbum.titleEn}</span>
              </h2>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    addTrackToAlbum(e.target.value);
                    e.target.value = '';
                  }
                }}
                defaultValue=""
                className="bg-surface-container-high border border-outline rounded-md px-3 py-1.5 text-body-sm text-on-surface"
              >
                <option value="" disabled>+ Add track to album...</option>
                {db.tracks
                  .filter((tr) => !managedAlbum.trackIds.includes(tr.id))
                  .map((tr) => (
                    <option key={tr.id} value={tr.id}>{tr.titleEn} — {tr.artistName}</option>
                  ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              {managedAlbum.trackIds.map((tid, idx) => {
                const tr = db.tracks.find((x) => x.id === tid);
                if (!tr) return null;
                return (
                  <div key={tid} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-high border border-outline">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-label text-label-sm text-on-surface-variant w-6 text-center tabular-nums">
                        {formatNumber(idx + 1)}
                      </span>
                      <span className="font-title text-body-md text-on-surface truncate">
                        {tr.titleEn}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">
                        {tr.duration}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveAlbumTrack(tid, -1)}
                        disabled={idx === 0}
                        className="w-8 h-8 rounded-full border border-outline disabled:opacity-30 inline-flex items-center justify-center"
                        aria-label="Move up"
                      >
                        <Icon name="arrow_upward" className="text-body-md" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveAlbumTrack(tid, 1)}
                        disabled={idx === managedAlbum.trackIds.length - 1}
                        className="w-8 h-8 rounded-full border border-outline disabled:opacity-30 inline-flex items-center justify-center"
                        aria-label="Move down"
                      >
                        <Icon name="arrow_downward" className="text-body-md" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeTrackFromAlbum(tid)}
                        className="w-8 h-8 rounded-full border border-outline text-error inline-flex items-center justify-center"
                        aria-label="Remove"
                      >
                        <Icon name="close" className="text-body-md" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Playlists Management */}
        <section id="playlists" className="bg-surface-container border border-outline rounded-xl overflow-x-auto">
          <div className="p-gutter-md border-b border-outline flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">Playlist Management</h2>
            <button
              type="button"
              onClick={() => openPlaylistModal()}
              className="font-label text-label-sm text-primary hover:underline"
            >
              + Create Playlist
            </button>
          </div>
          <table className="w-full min-w-[580px] text-start">
            <thead>
              <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                <th className="py-3 px-4 text-start">Playlist</th>
                <th className="py-3 px-4 text-start">Creator</th>
                <th className="py-3 px-4 text-start">Tracks</th>
                <th className="py-3 px-4 text-start">Status</th>
                <th className="py-3 px-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {db.playlists.map((pl) => (
                <tr key={pl.id} className="hover:bg-surface-container-high transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Artwork src={pl.coverUrl} alt={pl.titleEn} className="w-11 h-11 rounded-sm object-cover shrink-0" />
                      <div>
                        <p className="font-title text-title-md text-on-surface">{pl.titleEn}</p>
                        <p className="font-persian text-body-sm text-on-surface-variant">{pl.titleFa}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-body text-body-sm text-on-surface-variant">{pl.creator}</td>
                  <td className="py-3 px-4 font-label text-label-sm tabular-nums">{formatNumber(pl.trackIds.length)}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-success/15 text-success font-label text-label-sm">
                      {pl.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openPlaylistModal(pl)}
                        className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary inline-flex items-center justify-center"
                        aria-label="Edit playlist"
                      >
                        <Icon name="edit" className="text-body-lg" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          repo.deletePlaylist(pl.id);
                          notify(`Deleted playlist "${pl.titleEn}".`, 'info');
                        }}
                        className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-error inline-flex items-center justify-center"
                        aria-label="Delete playlist"
                      >
                        <Icon name="delete" className="text-body-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>

      <Modal
        open={plModalOpen}
        onClose={() => setPlModalOpen(false)}
        title={editingPlId ? 'Edit Playlist' : 'Create Playlist'}
      >
        <form onSubmit={handleSavePlaylist} className="flex flex-col gap-gutter-md">
          <input
            type="text"
            required
            placeholder="Title (English)"
            value={plForm.titleEn}
            onChange={(e) => setPlForm({ ...plForm, titleEn: e.target.value })}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-md text-on-surface"
          />
          <input
            type="text"
            dir="rtl"
            required
            placeholder="عنوان پلی‌لیست (فارسی)"
            value={plForm.titleFa}
            onChange={(e) => setPlForm({ ...plForm, titleFa: e.target.value })}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-md font-persian text-on-surface"
          />
          <textarea
            rows={2}
            placeholder="Description"
            value={plForm.description}
            onChange={(e) => setPlForm({ ...plForm, description: e.target.value })}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-md text-on-surface"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPlModalOpen(false)}
              className="px-4 py-2 rounded-full border border-outline text-on-surface-variant font-label text-label-md"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"
            >
              {t('save_changes')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
