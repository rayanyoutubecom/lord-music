export type Language = 'en' | 'fa';

export type TrackStatus = 'Published' | 'Draft' | 'Featured';
export type VisibilityStatus = 'Public' | 'Unlisted' | 'Private';
export type EntityStatus = 'Active' | 'Hidden';
export type UserStatus = 'Active' | 'Deactivated';

export interface BilingualText {
  en: string;
  fa: string;
}

export interface Track {
  id: string;
  titleEn: string;
  titleFa: string;
  artistId: string;
  artistName: string;
  artistNameFa: string;
  albumId: string;
  albumName: string;
  genre: string;
  genreFa: string;
  language: 'Persian' | 'English' | 'Instrumental';
  description: string;
  coverUrl: string;
  audioRef: string;
  audioQuality: string;
  duration: string;
  durationSec: number;
  releaseDate: string;
  playCount: number;
  downloadAllowed: boolean;
  status: TrackStatus;
  featured: boolean;
  trending?: boolean;
  isNewRelease?: boolean;
  slug: string;
  seoTitle: string;
  isrc?: string;
}

export interface Album {
  id: string;
  titleEn: string;
  titleFa: string;
  artistId: string;
  artistName: string;
  releaseDate: string;
  genre: string;
  visibility: VisibilityStatus;
  description: string;
  coverUrl: string;
  trackIds: string[];
  featured: boolean;
  status: 'Published' | 'Draft';
  categoryTag: 'Featured Album' | 'Persian Music' | 'International Music';
  slug: string;
  seoTitle: string;
  metaDescription: string;
}

export interface Artist {
  id: string;
  nameEn: string;
  nameFa: string;
  genre: string;
  genreFa: string;
  country: string;
  bio: string;
  bioFa: string;
  avatarUrl: string;
  socialUrl: string;
  followers: number;
  trackCount: number;
  albumCount: number;
  verified: boolean;
  slug: string;
  status: EntityStatus;
  seoTitle: string;
  popular?: boolean;
}

export interface Playlist {
  id: string;
  titleEn: string;
  titleFa: string;
  creator: string;
  description: string;
  coverUrl: string;
  trackIds: string[];
  duration: string;
  visibility: VisibilityStatus;
  featured: boolean;
  status: 'Published' | 'Draft';
  badge?: string;
}

export interface Category {
  id: string;
  order: number;
  nameEn: string;
  nameFa: string;
  slug: string;
  description: string;
  trackCount: number;
  status: EntityStatus;
  seoTitle: string;
  metaDescription: string;
}

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  avatarUrl: string;
  registeredDate: string;
  listeningHours: number;
  favoriteTracks: number;
  savedAlbums: number;
  createdPlaylists: number;
  followedArtists: number;
  preferredLanguage: Language;
  status: UserStatus;
  recentHistory: string[];
}

export interface HeroContent {
  badge: string;
  title: string;
  subtitle: string;
  primaryCta: string;
  primaryCtaLink: string;
  secondaryCta: string;
  backgroundUrl: string;
}

export interface HomepageSection {
  id: string;
  key:
    | 'hero'
    | 'made_for_you'
    | 'trending'
    | 'new_releases'
    | 'popular_artists'
    | 'featured_albums'
    | 'featured_playlists'
    | 'persian_music'
    | 'international_music'
    | 'recently_played';
  label: string;
  labelFa: string;
  visible: boolean;
  order: number;
}

export interface HomepageContent {
  hero: Record<Language, HeroContent>;
  sections: HomepageSection[];
  featuredTrackIds: string[];
  popularArtistIds: string[];
  featuredAlbumIds: string[];
  featuredPlaylistIds: string[];
}

export interface SEOSettings {
  siteTitleEn: string;
  siteTitleFa: string;
  metaDescriptionEn: string;
  metaDescriptionFa: string;
  keywords: string;
  ogImageUrl: string;
  robotsIndex: boolean;
}

export interface SiteSettings {
  brandName: string;
  supportEmail: string;
  defaultLanguage: Language;
  enableDownloadsDemo: boolean;
  maintenanceMode: boolean;
  footerTextEn: string;
  footerTextFa: string;
  seo: SEOSettings;
}

export interface AdminNotification {
  id: string;
  icon: string;
  tone: 'success' | 'warning' | 'error';
  title: string;
  message: string;
}

export interface AppDatabase {
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
  categories: Category[];
  users: User[];
  homepage: HomepageContent;
  settings: SiteSettings;
  likedTrackIds: string[];
  savedAlbumIds: string[];
  savedPlaylistIds: string[];
  followedArtistIds: string[];
  downloadedTrackIds: string[];
  listeningHistory: { trackId: string; playedAt: string }[];
  currentUserId: string;
}
