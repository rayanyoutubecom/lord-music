import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { ASSETS } from '../../content/assets';
import { Track, TrackStatus } from '../../types/models';

const EMPTY_FORM = {
  titleEn: '',
  titleFa: '',
  artistId: 'aria-darvish',
  albumId: 'midnight-tehran',
  genre: 'Electronic',
  language: 'Persian' as Track['language'],
  status: 'Published' as TrackStatus,
  duration: '03:30',
  audioQuality: 'FLAC 24-bit',
  releaseDate: '2026-12-30',
  downloadAllowed: true,
  featured: false,
  description: '',
  coverUrl: ASSETS.albumTehran as string,
  audioRef: 'demo-upload.flac',
};

export const AdminMusicPage: React.FC = () => {
  const { openMobileMenu } = useOutletContext<{ openMobileMenu: () => void }>();
  const { lang, t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [langFilter, setLangFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'plays' | 'title' | 'date'>('plays');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [detailTrack, setDetailTrack] = useState<Track | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Track | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = db.tracks.filter((tr) => {
      if (genreFilter !== 'All' && tr.genre !== genreFilter) return false;
      if (statusFilter !== 'All' && tr.status !== statusFilter) return false;
      if (langFilter !== 'All' && tr.language !== langFilter) return false;
      if (!q) return true;
      return (
        tr.titleEn.toLowerCase().includes(q) ||
        tr.titleFa.toLowerCase().includes(q) ||
        tr.artistName.toLowerCase().includes(q) ||
        tr.albumName.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.titleEn.localeCompare(b.titleEn);
      if (sortBy === 'date') return b.releaseDate.localeCompare(a.releaseDate);
      return b.playCount - a.playCount;
    });
  }, [db.tracks, search, genreFilter, statusFilter, langFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageTracks = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = pageTracks.map((tr) => tr.id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const handleBulkStatus = (status: TrackStatus) => {
    if (selectedIds.length === 0) return;
    repo.bulkUpdateTracks(selectedIds, { status });
    notify(`Updated ${selectedIds.length} tracks to ${status}.`, 'success');
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    repo.bulkDeleteTracks(selectedIds);
    notify(`Deleted ${selectedIds.length} tracks.`, 'info');
    setSelectedIds([]);
  };

  const handleEdit = (tr: Track) => {
    setEditingId(tr.id);
    setForm({
      titleEn: tr.titleEn,
      titleFa: tr.titleFa,
      artistId: tr.artistId,
      albumId: tr.albumId,
      genre: tr.genre,
      language: tr.language,
      status: tr.status,
      duration: tr.duration,
      audioQuality: tr.audioQuality,
      releaseDate: tr.releaseDate,
      downloadAllowed: tr.downloadAllowed,
      featured: tr.featured,
      description: tr.description,
      coverUrl: tr.coverUrl,
      audioRef: tr.audioRef,
    });
    document.getElementById('add-track')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const artist = db.artists.find((a) => a.id === form.artistId) ?? db.artists[0];
    const album = db.albums.find((a) => a.id === form.albumId) ?? db.albums[0];
    const [mm, ss] = form.duration.split(':').map((n) => Number(n) || 0);
    const durationSec = mm * 60 + ss || 210;

    if (editingId) {
      repo.updateTrack(editingId, {
        ...form,
        artistName: artist?.nameEn ?? 'Aria Darvish',
        artistNameFa: artist?.nameFa ?? 'آریا درویش',
        albumName: album?.titleEn ?? 'Single',
        genreFa: form.genre,
        durationSec,
      });
      notify(`Updated "${form.titleEn}".`, 'success');
    } else {
      repo.createTrack({
        ...form,
        artistName: artist?.nameEn ?? 'Aria Darvish',
        artistNameFa: artist?.nameFa ?? 'آریا درویش',
        albumName: album?.titleEn ?? 'Single',
        genreFa: form.genre,
        durationSec,
        playCount: 0,
        slug: form.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        seoTitle: `${form.titleEn} | LORD MUSIC`,
      });
      notify(`Created "${form.titleEn}".`, 'success');
    }
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const statusTone = (status: TrackStatus) => {
    if (status === 'Featured') return 'bg-primary-container text-on-primary-container';
    if (status === 'Published') return 'bg-success/15 text-success';
    return 'bg-warning/15 text-warning';
  };

  const genres = Array.from(new Set(db.tracks.map((tr) => tr.genre)));

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={t('admin_music_title')}
        subtitle={t('admin_music_sub')}
        onOpenMenu={openMobileMenu}
        actions={
          <a
            href="#add-track"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
          >
            <Icon name="add" className="text-title-md" />
            {t('nav_add_track')}
          </a>
        }
      />

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        {/* Filters Bar */}
        <section className="bg-surface-container border border-outline rounded-xl p-gutter-md flex flex-wrap items-center gap-gutter-sm">
          <div className="relative flex-1 min-w-[220px]">
            <Icon name="search" className="text-title-md text-on-surface-variant absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, artist, album..."
              className="w-full bg-surface-container-high border border-outline focus:border-primary rounded-md py-2 ps-9 pe-3 text-body-sm text-on-surface focus:outline-none"
            />
          </div>
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
          >
            <option value="All">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
          >
            <option value="All">All Languages</option>
            <option value="Persian">Persian</option>
            <option value="English">English</option>
            <option value="Instrumental">Instrumental</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Featured">Featured</option>
            <option value="Draft">Draft</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'plays' | 'title' | 'date')}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
          >
            <option value="plays">Sort: Most Plays</option>
            <option value="title">Sort: Title A–Z</option>
            <option value="date">Sort: Release Date</option>
          </select>
        </section>

        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-primary-container/40 border border-primary rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="font-label text-label-md text-on-surface">
              {formatNumber(selectedIds.length)} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkStatus('Published')}
                className="px-3 py-1.5 rounded-full bg-surface-container border border-outline text-success font-label text-label-sm"
              >
                Publish
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatus('Featured')}
                className="px-3 py-1.5 rounded-full bg-surface-container border border-outline text-on-primary-container font-label text-label-sm"
              >
                Feature
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatus('Draft')}
                className="px-3 py-1.5 rounded-full bg-surface-container border border-outline text-warning font-label text-label-sm"
              >
                Unpublish
              </button>
              <button
                type="button"
                onClick={handleBulkDelete}
                className="px-3 py-1.5 rounded-full bg-error/15 border border-error text-error font-label text-label-sm"
              >
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Tracks Table */}
        <section className="bg-surface-container border border-outline rounded-xl overflow-x-auto">
          <table className="w-full min-w-[780px] text-start">
            <thead>
              <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={pageTracks.length > 0 && pageTracks.every((tr) => selectedIds.includes(tr.id))}
                    onChange={toggleAllVisible}
                    aria-label="Select all tracks"
                  />
                </th>
                <th className="py-3 px-4 text-start">Track</th>
                <th className="py-3 px-4 text-start">Genre / Lang</th>
                <th className="py-3 px-4 text-start">Access</th>
                <th className="py-3 px-4 text-start">Status</th>
                <th className="py-3 px-4 text-end">Plays</th>
                <th className="py-3 px-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {pageTracks.map((tr) => (
                <tr key={tr.id} className="hover:bg-surface-container-high transition-colors">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(tr.id)}
                      onChange={() => toggleSelect(tr.id)}
                      aria-label={`Select ${tr.titleEn}`}
                    />
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Artwork src={tr.coverUrl} alt={tr.titleEn} className="w-11 h-11 rounded-sm object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface truncate">
                          {lang === 'fa' ? tr.titleFa : tr.titleEn}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant truncate">
                          {tr.artistName} · {tr.albumName}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-body text-body-sm text-on-surface-variant">
                    {tr.genre} · {tr.language}
                  </td>
                  <td className="py-3 px-4 font-label text-label-sm">
                    <span className={tr.downloadAllowed ? 'text-success' : 'text-on-surface-variant'}>
                      {tr.downloadAllowed ? 'Downloadable' : 'Stream Only'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusTone(tr.status)}`}>
                      {tr.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end font-label text-label-sm tabular-nums text-on-surface">
                    {formatNumber(tr.playCount)}
                  </td>
                  <td className="py-3 px-4 text-end">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailTrack(tr)}
                        aria-label="Details"
                        className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center"
                      >
                        <Icon name="visibility" className="text-body-lg" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(tr)}
                        aria-label="Edit"
                        className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary inline-flex items-center justify-center"
                      >
                        <Icon name="edit" className="text-body-lg" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(tr)}
                        aria-label="Delete"
                        className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-error inline-flex items-center justify-center"
                      >
                        <Icon name="delete" className="text-body-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-outline flex items-center justify-between text-body-sm text-on-surface-variant">
            <span>
              Page {formatNumber(page)} of {formatNumber(totalPages)} ({formatNumber(filtered.length)} tracks)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-md border border-outline disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-md border border-outline disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        {/* Add / Edit Track Form */}
        <section
          id="add-track"
          className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              {editingId ? 'Edit Track' : 'Add New Track'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitForm} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Title (English)</span>
              <input
                type="text"
                required
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2 text-body-sm text-on-surface focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Title (Persian)</span>
              <input
                type="text"
                dir="rtl"
                required
                value={form.titleFa}
                onChange={(e) => setForm({ ...form, titleFa: e.target.value })}
                className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3 py-2 text-body-sm font-persian text-on-surface focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Artist</span>
              <select
                value={form.artistId}
                onChange={(e) => setForm({ ...form, artistId: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              >
                {db.artists.map((a) => (
                  <option key={a.id} value={a.id}>{a.nameEn}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Album</span>
              <select
                value={form.albumId}
                onChange={(e) => setForm({ ...form, albumId: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              >
                {db.albums.map((a) => (
                  <option key={a.id} value={a.id}>{a.titleEn}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Genre</span>
              <input
                type="text"
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Status</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TrackStatus })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              >
                <option value="Published">Published</option>
                <option value="Featured">Featured</option>
                <option value="Draft">Draft</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Language</span>
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value as Track['language'] })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              >
                <option value="Persian">Persian</option>
                <option value="English">English</option>
                <option value="Instrumental">Instrumental</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Duration (MM:SS)</span>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Artwork Preset</span>
              <select
                value={form.coverUrl}
                onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              >
                <option value={ASSETS.albumTehran}>Tehran Night Cover</option>
                <option value={ASSETS.albumPersianStrings}>Persian Strings Cover</option>
                <option value={ASSETS.albumSynthWave}>Synthwave Cover</option>
                <option value={ASSETS.albumVinylGold}>Vinyl Gold Cover</option>
                <option value={ASSETS.playlistNightDrive}>Night Drive Cover</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 lg:col-span-3">
              <span className="font-label text-label-sm text-on-surface-variant">Description</span>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <div className="flex flex-wrap items-center gap-6 lg:col-span-2">
              <label className="inline-flex items-center gap-2 text-body-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.downloadAllowed}
                  onChange={(e) => setForm({ ...form, downloadAllowed: e.target.checked })}
                />
                Allow Demo Download
              </label>
              <label className="inline-flex items-center gap-2 text-body-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Mark as Featured
              </label>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
              >
                {editingId ? t('save_changes') : 'Create Track'}
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* Track Details Modal */}
      <Modal
        open={Boolean(detailTrack)}
        onClose={() => setDetailTrack(null)}
        title="Track Details"
      >
        {detailTrack && (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-4">
              <Artwork src={detailTrack.coverUrl} alt={detailTrack.titleEn} className="w-20 h-20 rounded-md object-cover shrink-0" />
              <div>
                <h3 className="font-title text-title-lg text-on-surface">{detailTrack.titleEn}</h3>
                <p className="font-persian text-body-md text-on-surface-variant">{detailTrack.titleFa}</p>
                <p className="font-body text-body-sm text-on-surface-variant">{detailTrack.artistName} · {detailTrack.albumName}</p>
              </div>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">{detailTrack.description}</p>
            <div className="grid grid-cols-2 gap-3 text-body-sm">
              <div className="bg-surface-container-high p-3 rounded-lg">
                <p className="text-on-surface-variant">Quality</p>
                <p className="text-on-surface font-semibold">{detailTrack.audioQuality}</p>
              </div>
              <div className="bg-surface-container-high p-3 rounded-lg">
                <p className="text-on-surface-variant">Plays</p>
                <p className="text-on-surface font-semibold tabular-nums">{formatNumber(detailTrack.playCount)}</p>
              </div>
              <div className="bg-surface-container-high p-3 rounded-lg">
                <p className="text-on-surface-variant">Access</p>
                <p className={detailTrack.downloadAllowed ? 'text-success font-semibold' : 'text-warning font-semibold'}>
                  {detailTrack.downloadAllowed ? 'Downloadable' : 'Stream Only'}
                </p>
              </div>
              <div className="bg-surface-container-high p-3 rounded-lg">
                <p className="text-on-surface-variant">Status</p>
                <p className="text-on-surface font-semibold">{detailTrack.status}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Confirm Delete Track"
      >
        {confirmDelete && (
          <div className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-on-surface-variant">
              Remove <strong className="text-on-surface">{confirmDelete.titleEn}</strong> from the catalog?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-full border border-outline text-on-surface-variant font-label text-label-md"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  repo.deleteTrack(confirmDelete.id);
                  notify(`Deleted "${confirmDelete.titleEn}".`, 'info');
                  setConfirmDelete(null);
                }}
                className="px-5 py-2 rounded-full bg-error text-on-surface font-label text-label-md"
              >
                {t('delete')}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
