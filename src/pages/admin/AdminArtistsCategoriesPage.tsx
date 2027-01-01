import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { ASSETS } from '../../content/assets';
import { Artist, Category, EntityStatus } from '../../types/models';

const EMPTY_ARTIST = {
  nameEn: '',
  nameFa: '',
  genre: 'Electronic',
  genreFa: 'الکترونیک',
  country: 'Iran',
  bio: '',
  bioFa: '',
  avatarUrl: ASSETS.artistPortrait1 as string,
  status: 'Active' as EntityStatus,
  verified: true,
};

const EMPTY_CAT = {
  nameEn: '',
  nameFa: '',
  slug: '',
  description: '',
  status: 'Active' as EntityStatus,
};

export const AdminArtistsCategoriesPage: React.FC = () => {
  const { openMobileMenu } = useOutletContext<{ openMobileMenu: () => void }>();
  const { t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const [editingArtistId, setEditingArtistId] = useState<string | null>(null);
  const [artistForm, setArtistForm] = useState(EMPTY_ARTIST);

  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState(EMPTY_CAT);

  const handleSaveArtist = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingArtistId) {
      repo.updateArtist(editingArtistId, artistForm);
      notify(`Updated artist "${artistForm.nameEn}".`, 'success');
    } else {
      repo.createArtist({
        ...artistForm,
        socialUrl: '#',
        followers: 0,
        trackCount: 0,
        albumCount: 0,
        slug: artistForm.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        seoTitle: `${artistForm.nameEn} | LORD MUSIC`,
      });
      notify(`Added artist "${artistForm.nameEn}".`, 'success');
    }
    setEditingArtistId(null);
    setArtistForm(EMPTY_ARTIST);
  };

  const handleEditArtist = (a: Artist) => {
    setEditingArtistId(a.id);
    setArtistForm({
      nameEn: a.nameEn,
      nameFa: a.nameFa,
      genre: a.genre,
      genreFa: a.genreFa,
      country: a.country,
      bio: a.bio,
      bioFa: a.bioFa,
      avatarUrl: a.avatarUrl,
      status: a.status,
      verified: a.verified,
    });
  };

  const handleSaveCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCatId) {
      repo.updateCategory(editingCatId, catForm);
      notify(`Updated category "${catForm.nameEn}".`, 'success');
    } else {
      repo.createCategory({
        ...catForm,
        slug: catForm.slug || catForm.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        order: db.categories.length + 1,
        trackCount: 0,
        seoTitle: `${catForm.nameEn} Music | LORD MUSIC`,
        metaDescription: catForm.description,
      });
      notify(`Added category "${catForm.nameEn}".`, 'success');
    }
    setEditingCatId(null);
    setCatForm(EMPTY_CAT);
  };

  const handleEditCat = (c: Category) => {
    setEditingCatId(c.id);
    setCatForm({
      nameEn: c.nameEn,
      nameFa: c.nameFa,
      slug: c.slug,
      description: c.description,
      status: c.status,
    });
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={t('admin_ac_title')}
        subtitle={t('admin_ac_sub')}
        onOpenMenu={openMobileMenu}
      />

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        {/* Section A: Artists */}
        <section id="artists" className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <div className="lg:col-span-2 bg-surface-container border border-outline rounded-xl overflow-x-auto">
            <div className="p-gutter-md border-b border-outline">
              <h2 className="font-title text-title-lg text-on-surface">Artists</h2>
            </div>
            <table className="w-full min-w-[560px] text-start">
              <thead>
                <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                  <th className="py-3 px-4 text-start">Artist</th>
                  <th className="py-3 px-4 text-start">Genre</th>
                  <th className="py-3 px-4 text-start">Followers</th>
                  <th className="py-3 px-4 text-start">Status</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {db.artists.map((a) => (
                  <tr key={a.id} className="hover:bg-surface-container-high transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Artwork src={a.avatarUrl} alt={a.nameEn} className="w-11 h-11 rounded-full object-cover shrink-0" />
                        <div>
                          <p className="font-title text-title-md text-on-surface flex items-center gap-1">
                            {a.nameEn}
                            {a.verified && <Icon name="verified" filled className="text-body-sm text-primary" />}
                          </p>
                          <p className="font-persian text-body-sm text-on-surface-variant">{a.nameFa}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-body text-body-sm text-on-surface-variant">{a.genre}</td>
                    <td className="py-3 px-4 font-label text-label-sm tabular-nums">{formatNumber(a.followers)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${a.status === 'Active' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditArtist(a)}
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary inline-flex items-center justify-center"
                        >
                          <Icon name="edit" className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            repo.deleteArtist(a.id);
                            notify(`Deleted artist "${a.nameEn}".`, 'info');
                          }}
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
          </div>

          <form
            onSubmit={handleSaveArtist}
            className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm self-start"
          >
            <h2 className="font-title text-title-lg text-on-surface">
              {editingArtistId ? 'Edit Artist' : 'Add Artist'}
            </h2>
            <input
              type="text"
              required
              placeholder="Name (English)"
              value={artistForm.nameEn}
              onChange={(e) => setArtistForm({ ...artistForm, nameEn: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <input
              type="text"
              dir="rtl"
              required
              placeholder="نام هنرمند (فارسی)"
              value={artistForm.nameFa}
              onChange={(e) => setArtistForm({ ...artistForm, nameFa: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm font-persian text-on-surface"
            />
            <input
              type="text"
              placeholder="Genre"
              value={artistForm.genre}
              onChange={(e) => setArtistForm({ ...artistForm, genre: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <input
              type="text"
              placeholder="Country"
              value={artistForm.country}
              onChange={(e) => setArtistForm({ ...artistForm, country: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <textarea
              rows={2}
              placeholder="Bio (English)"
              value={artistForm.bio}
              onChange={(e) => setArtistForm({ ...artistForm, bio: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <div className="flex justify-end gap-2 pt-1">
              {editingArtistId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingArtistId(null);
                    setArtistForm(EMPTY_ARTIST);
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
                {editingArtistId ? t('save_changes') : 'Add Artist'}
              </button>
            </div>
          </form>
        </section>

        {/* Section B: Categories */}
        <section id="categories" className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <div className="lg:col-span-2 bg-surface-container border border-outline rounded-xl overflow-x-auto">
            <div className="p-gutter-md border-b border-outline">
              <h2 className="font-title text-title-lg text-on-surface">
                Music Categories ({formatNumber(db.categories.length)})
              </h2>
            </div>
            <table className="w-full min-w-[540px] text-start">
              <thead>
                <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                  <th className="py-3 px-4 text-start">#</th>
                  <th className="py-3 px-4 text-start">Category</th>
                  <th className="py-3 px-4 text-start">Tracks</th>
                  <th className="py-3 px-4 text-start">Status</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {db.categories.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-container-high transition-colors">
                    <td className="py-3 px-4 font-label text-label-sm text-on-surface-variant tabular-nums">
                      {formatNumber(c.order)}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-title text-title-md text-on-surface">{c.nameEn}</p>
                      <p className="font-persian text-body-sm text-on-surface-variant">{c.nameFa}</p>
                    </td>
                    <td className="py-3 px-4 font-label text-label-sm tabular-nums">{formatNumber(c.trackCount)}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          repo.updateCategory(c.id, {
                            status: c.status === 'Active' ? 'Hidden' : 'Active',
                          })
                        }
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${c.status === 'Active' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}
                      >
                        {c.status}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditCat(c)}
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary inline-flex items-center justify-center"
                        >
                          <Icon name="edit" className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            repo.deleteCategory(c.id);
                            notify(`Deleted category "${c.nameEn}".`, 'info');
                          }}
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
          </div>

          <form
            onSubmit={handleSaveCat}
            className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm self-start"
          >
            <h2 className="font-title text-title-lg text-on-surface">
              {editingCatId ? 'Edit Category' : 'Category Settings'}
            </h2>
            <input
              type="text"
              required
              placeholder="Name (English)"
              value={catForm.nameEn}
              onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <input
              type="text"
              dir="rtl"
              required
              placeholder="نام دسته‌بندی (فارسی)"
              value={catForm.nameFa}
              onChange={(e) => setCatForm({ ...catForm, nameFa: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm font-persian text-on-surface"
            />
            <input
              type="text"
              placeholder="Slug (e.g. jazz)"
              value={catForm.slug}
              onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
            />
            <div className="flex justify-end gap-2 pt-1">
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatForm(EMPTY_CAT);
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
                {editingCatId ? t('save_changes') : 'Add Category'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};
