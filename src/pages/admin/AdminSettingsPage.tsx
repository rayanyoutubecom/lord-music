import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Modal } from '../../components/Modal';
import { Icon } from '../../components/Icon';
import { Language } from '../../types/models';

export const AdminSettingsPage: React.FC = () => {
  const { openMobileMenu } = useOutletContext<{ openMobileMenu: () => void }>();
  const { t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const [settings, setSettings] = useState(db.settings);
  const [resetOpen, setResetOpen] = useState(false);

  const totalPlays = db.tracks.reduce((sum, tr) => sum + tr.playCount, 0);
  const downloadableCount = db.tracks.filter((tr) => tr.downloadAllowed).length;

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    repo.updateSettings({
      brandName: settings.brandName,
      supportEmail: settings.supportEmail,
      defaultLanguage: settings.defaultLanguage,
      enableDownloadsDemo: settings.enableDownloadsDemo,
      maintenanceMode: settings.maintenanceMode,
      footerTextEn: settings.footerTextEn,
      footerTextFa: settings.footerTextFa,
    });
    notify('General platform settings saved.', 'success');
  };

  const handleSaveSeo = (e: React.FormEvent) => {
    e.preventDefault();
    repo.updateSettings({ seo: settings.seo });
    notify('SEO metadata saved.', 'success');
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={t('admin_settings_title')}
        subtitle={t('admin_settings_sub')}
        onOpenMenu={openMobileMenu}
      />

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        {/* Analytics Section */}
        <section id="analytics" className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2">
            <Icon name="monitoring" className="text-primary text-title-lg" />
            <h2 className="font-headline text-headline-md text-on-surface">Live Catalog Analytics</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
            {[
              { label: 'Total Catalog Plays', value: totalPlays },
              { label: 'Tracks in Catalog', value: db.tracks.length },
              { label: 'Downloadable (Demo)', value: downloadableCount },
              { label: 'Active Listeners', value: db.users.filter((u) => u.status === 'Active').length },
            ].map((item) => (
              <div key={item.label} className="bg-surface-container-high border border-outline rounded-lg p-gutter-md">
                <p className="font-label text-label-sm text-on-surface-variant">{item.label}</p>
                <p className="font-display text-headline-md text-on-surface tabular-nums mt-1">
                  {formatNumber(item.value)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* General Settings */}
        <section id="general" className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Icon name="settings" className="text-primary text-title-lg" />
              <h2 className="font-headline text-headline-md text-on-surface">General Settings</h2>
            </div>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="px-4 py-1.5 rounded-full border border-error text-error font-label text-label-sm hover:bg-error/10 transition-colors"
            >
              Reset Demo Data
            </button>
          </div>
          <form onSubmit={handleSaveGeneral} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Brand Name</span>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Support Email</span>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Default Language</span>
              <select
                value={settings.defaultLanguage}
                onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value as Language })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              >
                <option value="en">English (LTR)</option>
                <option value="fa">Persian (RTL)</option>
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-6 pt-5">
              <label className="inline-flex items-center gap-2 text-body-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableDownloadsDemo}
                  onChange={(e) => setSettings({ ...settings, enableDownloadsDemo: e.target.checked })}
                />
                Enable Demo Downloads
              </label>
              <label className="inline-flex items-center gap-2 text-body-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                />
                Maintenance Mode Banner
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Footer Copy (English)</span>
              <input
                type="text"
                value={settings.footerTextEn}
                onChange={(e) => setSettings({ ...settings, footerTextEn: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Footer Copy (Persian)</span>
              <input
                type="text"
                dir="rtl"
                value={settings.footerTextFa}
                onChange={(e) => setSettings({ ...settings, footerTextFa: e.target.value })}
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm font-persian text-on-surface"
              />
            </label>
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
              >
                {t('save_changes')}
              </button>
            </div>
          </form>
        </section>

        {/* SEO Settings */}
        <section id="seo" className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2">
            <Icon name="travel_explore" className="text-primary text-title-lg" />
            <h2 className="font-headline text-headline-md text-on-surface">SEO &amp; OpenGraph Settings</h2>
          </div>
          <form onSubmit={handleSaveSeo} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Site Title (English)</span>
              <input
                type="text"
                value={settings.seo.siteTitleEn}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, siteTitleEn: e.target.value } })
                }
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Site Title (Persian)</span>
              <input
                type="text"
                dir="rtl"
                value={settings.seo.siteTitleFa}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, siteTitleFa: e.target.value } })
                }
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm font-persian text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Meta Description (EN)</span>
              <textarea
                rows={2}
                value={settings.seo.metaDescriptionEn}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, metaDescriptionEn: e.target.value } })
                }
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Meta Description (FA)</span>
              <textarea
                rows={2}
                dir="rtl"
                value={settings.seo.metaDescriptionFa}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, metaDescriptionFa: e.target.value } })
                }
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm font-persian text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5 md:col-span-2">
              <span className="font-label text-label-sm text-on-surface-variant">Keywords</span>
              <input
                type="text"
                value={settings.seo.keywords}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, keywords: e.target.value } })
                }
                className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
            <label className="inline-flex items-center gap-2 text-body-sm text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={settings.seo.robotsIndex}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, robotsIndex: e.target.checked } })
                }
              />
              Allow Search Engine Indexing (robots index, follow)
            </label>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
              >
                Save SEO
              </button>
            </div>
          </form>
        </section>
      </main>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Demo Data"
      >
        <div className="flex flex-col gap-gutter-md">
          <p className="font-body text-body-md text-on-surface-variant">
            Restore all tracks, albums, artists, playlists, users, homepage edits, and settings to the default seed data?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="px-4 py-2 rounded-full border border-outline text-on-surface-variant font-label text-label-md"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                repo.resetToDefaults();
                setSettings(repo.getSettings());
                setResetOpen(false);
                notify('Demo catalog restored to default seed data.', 'success');
              }}
              className="px-5 py-2 rounded-full bg-error text-on-surface font-label text-label-md"
            >
              Reset All Data
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
