import { User, HomepageContent, SiteSettings, AdminNotification } from '../types/models';
import { ASSETS } from './assets';

export const INITIAL_USERS: User[] = [
  {
    id: 'kian-mehr',
    fullName: 'Kian Mehr',
    username: '@kian_music',
    email: 'kian.mehr@lordmusic.demo',
    avatarUrl: ASSETS.userAvatar,
    registeredDate: '2026-07-01',
    listeningHours: 215,
    favoriteTracks: 48,
    savedAlbums: 14,
    createdPlaylists: 12,
    followedArtists: 18,
    preferredLanguage: 'en',
    status: 'Active',
    recentHistory: ['Midnight Tehran — Aria Darvish', 'Shiraz Echoes — Ostad Bahrami'],
  },
  {
    id: 'parisa-m',
    fullName: 'Parisa Mohammadi',
    username: '@parisa_m',
    email: 'parisa.m@lordmusic.demo',
    avatarUrl: ASSETS.userAvatar,
    registeredDate: '2026-08-14',
    listeningHours: 142,
    favoriteTracks: 64,
    savedAlbums: 12,
    createdPlaylists: 8,
    followedArtists: 21,
    preferredLanguage: 'fa',
    status: 'Active',
    recentHistory: [
      'Midnight Tehran — Aria Darvish',
      'Shiraz Echoes — Ostad Bahrami',
      'Neon Horizon — Tara Kiani',
    ],
  },
  {
    id: 'reza-k',
    fullName: 'Reza Karimi',
    username: '@reza_k',
    email: 'reza.k@lordmusic.demo',
    avatarUrl: ASSETS.artistPortrait1,
    registeredDate: '2026-10-02',
    listeningHours: 88,
    favoriteTracks: 31,
    savedAlbums: 7,
    createdPlaylists: 5,
    followedArtists: 11,
    preferredLanguage: 'fa',
    status: 'Active',
    recentHistory: ['Baraneh Shab — Aria Darvish', 'Tar & Silence — Ostad Bahrami'],
  },
  {
    id: 'daniel-london',
    fullName: 'Daniel Vance',
    username: '@daniel_london',
    email: 'daniel.v@lordmusic.demo',
    avatarUrl: ASSETS.artistPortrait2,
    registeredDate: '2026-11-29',
    listeningHours: 19,
    favoriteTracks: 14,
    savedAlbums: 3,
    createdPlaylists: 2,
    followedArtists: 6,
    preferredLanguage: 'en',
    status: 'Deactivated',
    recentHistory: ['Crimson Pulse — Nora Vance', 'Velvet Horizon — Darius & The Echoes'],
  },
];

export const INITIAL_HOMEPAGE: HomepageContent = {
  hero: {
    en: {
      badge: 'LORD MUSIC PREMIERE',
      title: 'YOUR MUSIC. YOUR WORLD.',
      subtitle: 'Discover, Stream and Experience Music Without Limits.',
      primaryCta: 'Explore Music',
      primaryCtaLink: '/explore',
      secondaryCta: 'Start Listening',
      backgroundUrl: ASSETS.heroConcert,
    },
    fa: {
      badge: 'پخش ویژه LORD MUSIC',
      title: 'موسیقی تو. دنیای تو.',
      subtitle: 'کشف، پخش و تجربه موسیقی ایرانی و بین‌المللی بدون محدودیت.',
      primaryCta: 'کاوش موسیقی',
      primaryCtaLink: '/explore',
      secondaryCta: 'شروع پخش',
      backgroundUrl: ASSETS.heroConcert,
    },
  },
  sections: [
    { id: 'sec-hero', key: 'hero', label: 'Hero Section', labelFa: 'بخش هیرو اصلی', visible: true, order: 1 },
    { id: 'sec-made', key: 'made_for_you', label: 'Made For You', labelFa: 'پیشنهاد برای شما', visible: true, order: 2 },
    { id: 'sec-trending', key: 'trending', label: 'Trending Music', labelFa: 'داغ‌ترین‌های امروز', visible: true, order: 3 },
    { id: 'sec-new', key: 'new_releases', label: 'New Releases', labelFa: 'تازه‌های موسیقی', visible: true, order: 4 },
    { id: 'sec-artists', key: 'popular_artists', label: 'Popular Artists', labelFa: 'هنرمندان محبوب', visible: true, order: 5 },
    { id: 'sec-albums', key: 'featured_albums', label: 'Featured Albums', labelFa: 'آلبوم‌های برگزیده', visible: true, order: 6 },
    { id: 'sec-recent', key: 'recently_played', label: 'Recently Played & Recommended Playlists', labelFa: 'پخش‌شده‌های اخیر و پلی‌لیست‌ها', visible: true, order: 7 },
    { id: 'sec-playlists', key: 'featured_playlists', label: 'Featured Playlists', labelFa: 'پلی‌لیست‌های برگزیده', visible: true, order: 8 },
    { id: 'sec-persian', key: 'persian_music', label: 'Persian Music', labelFa: 'موسیقی ایرانی', visible: true, order: 9 },
    { id: 'sec-international', key: 'international_music', label: 'International Music', labelFa: 'موسیقی بین‌المللی', visible: true, order: 10 },
  ],
  featuredTrackIds: ['midnight-tehran', 'shiraz-echoes', 'crimson-pulse', 'nocturne-highway'],
  popularArtistIds: ['aria-darvish', 'nora-vance', 'ostad-bahrami'],
  featuredAlbumIds: ['midnight-tehran', 'nava-ye-shab', 'london-rain', 'obsidian-sessions'],
  featuredPlaylistIds: ['tehran-late-night', 'persian-deep-beats', 'acoustic-soundtrack'],
};

export const INITIAL_SETTINGS: SiteSettings = {
  brandName: 'LORD MUSIC',
  supportEmail: 'support@lordmusic.demo',
  defaultLanguage: 'en',
  enableDownloadsDemo: true,
  maintenanceMode: false,
  footerTextEn: '© 2026 LORD MUSIC — Online Music Streaming, Discovery & Archive (Frontend Demo).',
  footerTextFa: '© ۲۰۲۶ LORD MUSIC — پلتفرم پخش، کشف و آرشیو موسیقی (نسخه نمایشی).',
  seo: {
    siteTitleEn: 'LORD MUSIC — Stream & Discover Persian & Global Music',
    siteTitleFa: 'LORD MUSIC — پخش و آرشیو موسیقی ایرانی و بین‌المللی',
    metaDescriptionEn: 'Discover, stream, and explore Persian and international tracks, albums, and curated playlists on LORD MUSIC.',
    metaDescriptionFa: 'کشف، پخش آنلاین و آرشیو کامل موسیقی ایرانی و بین‌المللی در پلتفرم LORD MUSIC.',
    keywords: 'LORD MUSIC, Persian music, electronic, traditional, streaming, albums, playlists',
    ogImageUrl: ASSETS.heroConcert,
    robotsIndex: true,
  },
};

export const ADMIN_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'n1',
    icon: 'cloud_done',
    tone: 'success',
    title: 'Music Upload Status',
    message: '3 FLAC masters processed cleanly.',
  },
  {
    id: 'n2',
    icon: 'image_not_supported',
    tone: 'warning',
    title: 'Missing Artwork',
    message: '2 draft tracks need cover images.',
  },
  {
    id: 'n3',
    icon: 'edit_note',
    tone: 'warning',
    title: 'Incomplete Metadata',
    message: '4 tracks missing Persian title or slug.',
  },
  {
    id: 'n4',
    icon: 'unpublished',
    tone: 'error',
    title: 'Unpublished Tracks',
    message: '7 tracks waiting in Draft queue.',
  },
];

export const ADMIN_KPI_METRICS = [
  { label: 'Total Tracks', labelFa: 'کل آهنگ‌ها', value: '14,820', delta: '+124 this week', tone: 'success', highlight: false },
  { label: 'Total Albums', labelFa: 'کل آلبوم‌ها', value: '1,240', delta: '+18 this month', tone: 'success', highlight: false },
  { label: 'Total Artists', labelFa: 'کل هنرمندان', value: '685', delta: 'Persian & Global', tone: 'muted', highlight: false },
  { label: 'Total Users', labelFa: 'کل کاربران', value: '48,910', delta: '+4.2% growth', tone: 'success', highlight: false },
  { label: 'Total Playlists', labelFa: 'کل پلی‌لیست‌ها', value: '3,410', delta: '92 Editorial', tone: 'muted', highlight: false },
  { label: 'Total Plays', labelFa: 'کل پخش‌ها', value: '2,418,900', delta: '+14.8% vs last mo', tone: 'success', highlight: true },
  { label: 'Daily Plays', labelFa: 'پخش روزانه', value: '64,320', delta: 'Peak at 22:00', tone: 'muted', highlight: false },
  { label: 'Monthly Plays', labelFa: 'پخش ماهانه', value: '1,842,000', delta: '+9.1% MoM', tone: 'success', highlight: false },
] as const;

export const INITIAL_LIKED_TRACK_IDS = ['shiraz-echoes', 'baraneh-shab', 'midnight-tehran'];
export const INITIAL_SAVED_ALBUM_IDS = ['midnight-tehran'];
export const INITIAL_SAVED_PLAYLIST_IDS = ['tehran-late-night'];
export const INITIAL_FOLLOWED_ARTIST_IDS = ['ostad-bahrami'];
export const INITIAL_DOWNLOADED_TRACK_IDS = ['midnight-tehran', 'shiraz-echoes', 'crimson-reflections'];
export const INITIAL_HISTORY = [
  { trackId: 'midnight-tehran', playedAt: '10 mins ago' },
  { trackId: 'shiraz-echoes', playedAt: '1 hour ago' },
];
