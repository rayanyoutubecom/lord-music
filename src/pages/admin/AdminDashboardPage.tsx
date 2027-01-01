import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { ADMIN_KPI_METRICS, ADMIN_NOTIFICATIONS } from '../../content/site';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';

const DAILY_PLAYS = [
  { day: 'Mon', val: 48 },
  { day: 'Tue', val: 62 },
  { day: 'Wed', val: 58 },
  { day: 'Thu', val: 76 },
  { day: 'Fri', val: 92 },
  { day: 'Sat', val: 85 },
  { day: 'Sun', val: 68 },
];

const USER_GROWTH = [
  { label: 'Jul', val: 38 },
  { label: 'Aug', val: 48 },
  { label: 'Sep', val: 59 },
  { label: 'Oct', val: 71 },
  { label: 'Nov', val: 83 },
  { label: 'Dec', val: 96 },
];

const GENRE_BARS = [
  { name: 'Persian Pop', pct: 84 },
  { name: 'Electronic', pct: 72 },
  { name: 'Traditional', pct: 61 },
  { name: 'Synthwave', pct: 48 },
  { name: 'Acoustic', pct: 39 },
];

export const AdminDashboardPage: React.FC = () => {
  const { openMobileMenu } = useOutletContext<{ openMobileMenu: () => void }>();
  const { lang, t, formatNumber } = useLanguage();
  const { db } = useContent();

  const topTracks = [...db.tracks]
    .sort((a, b) => b.playCount - a.playCount)
    .slice(0, 5);

  const toneClasses = {
    success: 'text-success',
    warning: 'text-warning',
    error: 'text-error',
    muted: 'text-on-surface-variant',
  } as const;

  const recentActivity = [
    { icon: 'upload_file', title: 'Track Published', desc: '"Midnight Tehran" moved to Featured', time: '14 mins ago' },
    { icon: 'album', title: 'Album Updated', desc: '"Nava-ye Shab" tracklist reordered', time: '1 hour ago' },
    { icon: 'person_add', title: 'New Listener', desc: 'Parisa Mohammadi registered (FA)', time: '3 hours ago' },
    { icon: 'view_quilt', title: 'Homepage Edited', desc: 'Persian Hero banner headline updated', time: 'Yesterday' },
  ];

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={t('admin_dash_title')}
        subtitle={t('admin_dash_sub')}
        onOpenMenu={openMobileMenu}
        actions={
          <div className="flex items-center gap-2">
            <Link
              to="/admin/music#add-track"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors"
            >
              <Icon name="add" className="text-title-md" />
              {lang === 'fa' ? 'افزودن آهنگ' : 'Add Track'}
            </Link>
            <Link
              to="/admin/homepage"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container border border-outline hover:border-primary text-on-surface font-label text-label-md transition-colors"
            >
              <Icon name="view_quilt" className="text-title-md" />
              {lang === 'fa' ? 'ویرایش خانه' : 'Edit Homepage'}
            </Link>
          </div>
        }
      />

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        {/* 8 KPI Metrics */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
          {ADMIN_KPI_METRICS.map((kpi) => (
            <div
              key={kpi.label}
              className={`rounded-xl p-gutter-md border flex flex-col gap-2 ${
                kpi.highlight
                  ? 'bg-primary-container/30 border-primary'
                  : 'bg-surface-container border-outline'
              }`}
            >
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'fa' ? kpi.labelFa : kpi.label}
              </span>
              <span className="font-display text-headline-md text-on-surface tabular-nums">
                {formatNumber(kpi.value)}
              </span>
              <span className={`font-label text-label-sm ${toneClasses[kpi.tone]}`}>
                {kpi.delta}
              </span>
            </div>
          ))}
        </section>

        {/* Charts Row 1 */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {/* Daily Plays Bar Chart */}
          <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                {lang === 'fa' ? 'پخش روزانه (هفته جاری)' : 'Daily Plays (Last 7 Days)'}
              </h2>
              <span className="font-label text-label-sm text-success">+12.4%</span>
            </div>
            <div className="h-48 flex items-end justify-between gap-2 pt-4">
              {DAILY_PLAYS.map((bar) => (
                <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div
                    className="w-full max-w-[40px] rounded-t-md bg-primary/85 hover:bg-primary transition-colors"
                    style={{ height: `${bar.val}%` }}
                    title={`${bar.day}: ${bar.val}K`}
                  />
                  <span className="font-label text-label-sm text-on-surface-variant">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Plays SVG Line Chart */}
          <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                {lang === 'fa' ? 'روند پخش ماهانه' : 'Monthly Plays Trend'}
              </h2>
              <span className="font-label text-label-sm text-success">+9.1% MoM</span>
            </div>
            <div className="h-48 w-full flex items-center">
              <svg viewBox="0 0 420 150" className="w-full h-full overflow-visible" aria-label="Monthly Plays Chart">
                <defs>
                  <linearGradient id="lmLineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E5092F" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#E5092F" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[30, 65, 100, 135].map((y) => (
                  <line key={y} x1="0" y1={y} x2="420" y2={y} stroke="#313030" strokeDasharray="4 4" />
                ))}
                <path
                  d="M 10 120 L 80 100 L 150 108 L 220 75 L 290 60 L 360 35 L 410 22 L 410 140 L 10 140 Z"
                  fill="url(#lmLineFill)"
                />
                <path
                  d="M 10 120 L 80 100 L 150 108 L 220 75 L 290 60 L 360 35 L 410 22"
                  fill="none"
                  stroke="#E5092F"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {[
                  [10, 120],
                  [80, 100],
                  [150, 108],
                  [220, 75],
                  [290, 60],
                  [360, 35],
                  [410, 22],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="4.5" fill="#E5092F" stroke="#0B0B0B" strokeWidth="2" />
                ))}
              </svg>
            </div>
          </div>
        </section>

        {/* Charts Row 2 */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {/* User Growth */}
          <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface">
              {lang === 'fa' ? 'رشد کاربران' : 'User Growth'}
            </h2>
            <div className="h-44 flex items-end justify-between gap-3 pt-4">
              {USER_GROWTH.map((item) => (
                <div key={item.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div
                    className="w-full rounded-t-md bg-surface-container-high border border-primary/60 hover:bg-primary-container transition-colors"
                    style={{ height: `${item.val}%` }}
                  />
                  <span className="font-label text-label-sm text-on-surface-variant">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Popular Genres */}
          <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface">
              {lang === 'fa' ? 'سبک‌های محبوب' : 'Popular Genres'}
            </h2>
            <div className="flex flex-col gap-3">
              {GENRE_BARS.map((g) => (
                <div key={g.name} className="flex flex-col gap-1">
                  <div className="flex justify-between font-label text-label-sm">
                    <span className="text-on-surface">{g.name}</span>
                    <span className="text-on-surface-variant tabular-nums">{formatNumber(g.pct)}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${g.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Split: Top Tracks + Notifications */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <div className="lg:col-span-2 bg-surface-container border border-outline rounded-xl overflow-x-auto">
            <div className="p-gutter-md border-b border-outline flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                {lang === 'fa' ? 'برترین آهنگ‌ها' : 'Top Tracks'}
              </h2>
              <Link to="/admin/music" className="font-label text-label-sm text-primary hover:underline">
                {t('view_all')}
              </Link>
            </div>
            <table className="w-full min-w-[540px] text-start">
              <thead>
                <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                  <th className="py-3 px-4 text-start">#</th>
                  <th className="py-3 px-4 text-start">{lang === 'fa' ? 'عنوان' : 'Track'}</th>
                  <th className="py-3 px-4 text-start">{lang === 'fa' ? 'سبک' : 'Genre'}</th>
                  <th className="py-3 px-4 text-end">{lang === 'fa' ? 'پخش‌ها' : 'Plays'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {topTracks.map((tr, idx) => (
                  <tr key={tr.id} className="hover:bg-surface-container-high transition-colors">
                    <td className="py-3 px-4 font-label text-label-sm text-on-surface-variant tabular-nums">
                      {formatNumber(idx + 1)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Artwork src={tr.coverUrl} alt={tr.titleEn} className="w-10 h-10 rounded-sm object-cover shrink-0" />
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
                      {lang === 'fa' ? tr.genreFa : tr.genre}
                    </td>
                    <td className="py-3 px-4 text-end font-label text-label-md text-on-surface tabular-nums">
                      {formatNumber(tr.playCount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-surface-container border border-outline rounded-xl p-gutter-md flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface px-1">
              {lang === 'fa' ? 'اعلان‌های سیستم' : 'Notifications'}
            </h2>
            {ADMIN_NOTIFICATIONS.map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-lg bg-surface-container-high border border-outline flex items-start gap-3"
              >
                <Icon name={n.icon} className={`text-title-lg shrink-0 ${toneClasses[n.tone]}`} />
                <div className="min-w-0">
                  <p className="font-title text-body-md text-on-surface font-semibold">{n.title}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {recentActivity.map((item) => (
            <div
              key={item.title}
              className="bg-surface-container border border-outline rounded-xl p-gutter-md flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <Icon name={item.icon} className="text-title-lg text-primary" />
                <span className="font-label text-label-sm text-on-surface-variant">{item.time}</span>
              </div>
              <p className="font-title text-title-md text-on-surface">{item.title}</p>
              <p className="font-body text-body-sm text-on-surface-variant">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};
