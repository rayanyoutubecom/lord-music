import {
  AppDatabase,
  Track,
  Album,
  Artist,
  Playlist,
  Category,
  User,
  HomepageContent,
  SiteSettings,
} from '../types/models';
import { INITIAL_TRACKS } from '../content/tracks';
import {
  INITIAL_ARTISTS,
  INITIAL_ALBUMS,
  INITIAL_PLAYLISTS,
  INITIAL_CATEGORIES,
} from '../content/catalog';
import {
  INITIAL_USERS,
  INITIAL_HOMEPAGE,
  INITIAL_SETTINGS,
  INITIAL_LIKED_TRACK_IDS,
  INITIAL_SAVED_ALBUM_IDS,
  INITIAL_SAVED_PLAYLIST_IDS,
  INITIAL_FOLLOWED_ARTIST_IDS,
  INITIAL_DOWNLOADED_TRACK_IDS,
  INITIAL_HISTORY,
} from '../content/site';

export const STORAGE_KEY = 'lordmusic_repo_v1';

export type RepositoryListener = (db: AppDatabase) => void;

export interface ContentRepository {
  getSnapshot(): AppDatabase;
  subscribe(listener: RepositoryListener): () => void;
  resetToDefaults(): void;

  // Tracks
  listTracks(): Track[];
  getTrack(id: string): Track | undefined;
  createTrack(data: Omit<Track, 'id'> & { id?: string }): Track;
  updateTrack(id: string, patch: Partial<Track>): Track | undefined;
  deleteTrack(id: string): void;
  bulkUpdateTracks(ids: string[], patch: Partial<Track>): void;
  bulkDeleteTracks(ids: string[]): void;

  // Albums
  listAlbums(): Album[];
  getAlbum(id: string): Album | undefined;
  createAlbum(data: Omit<Album, 'id'> & { id?: string }): Album;
  updateAlbum(id: string, patch: Partial<Album>): Album | undefined;
  deleteAlbum(id: string): void;

  // Artists
  listArtists(): Artist[];
  getArtist(id: string): Artist | undefined;
  createArtist(data: Omit<Artist, 'id'> & { id?: string }): Artist;
  updateArtist(id: string, patch: Partial<Artist>): Artist | undefined;
  deleteArtist(id: string): void;

  // Playlists
  listPlaylists(): Playlist[];
  getPlaylist(id: string): Playlist | undefined;
  createPlaylist(data: Omit<Playlist, 'id'> & { id?: string }): Playlist;
  updatePlaylist(id: string, patch: Partial<Playlist>): Playlist | undefined;
  deletePlaylist(id: string): void;

  // Categories
  listCategories(): Category[];
  createCategory(data: Omit<Category, 'id'> & { id?: string }): Category;
  updateCategory(id: string, patch: Partial<Category>): Category | undefined;
  deleteCategory(id: string): void;

  // Users
  listUsers(): User[];
  updateUser(id: string, patch: Partial<User>): User | undefined;
  deleteUser(id: string): void;
  setCurrentUser(id: string): void;

  // Homepage & Site Settings
  getHomepage(): HomepageContent;
  updateHomepage(patch: Partial<HomepageContent>): void;
  getSettings(): SiteSettings;
  updateSettings(patch: Partial<SiteSettings>): void;

  // User interactions
  toggleLikeTrack(trackId: string): boolean;
  toggleSaveAlbum(albumId: string): boolean;
  toggleSavePlaylist(playlistId: string): boolean;
  toggleFollowArtist(artistId: string): boolean;
  recordDownload(trackId: string): void;
  recordPlay(trackId: string): void;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

export function createSeedDatabase(): AppDatabase {
  return {
    tracks: structuredClone(INITIAL_TRACKS),
    albums: structuredClone(INITIAL_ALBUMS),
    artists: structuredClone(INITIAL_ARTISTS),
    playlists: structuredClone(INITIAL_PLAYLISTS),
    categories: structuredClone(INITIAL_CATEGORIES),
    users: structuredClone(INITIAL_USERS),
    homepage: structuredClone(INITIAL_HOMEPAGE),
    settings: structuredClone(INITIAL_SETTINGS),
    likedTrackIds: [...INITIAL_LIKED_TRACK_IDS],
    savedAlbumIds: [...INITIAL_SAVED_ALBUM_IDS],
    savedPlaylistIds: [...INITIAL_SAVED_PLAYLIST_IDS],
    followedArtistIds: [...INITIAL_FOLLOWED_ARTIST_IDS],
    downloadedTrackIds: [...INITIAL_DOWNLOADED_TRACK_IDS],
    listeningHistory: structuredClone(INITIAL_HISTORY),
    currentUserId: 'kian-mehr',
  };
}

/**
 * In-memory ContentRepository backed by localStorage.
 * Designed so a future remote backend implementation can swap in without UI changes.
 */
export class LocalStorageContentRepository implements ContentRepository {
  private db: AppDatabase;
  private listeners = new Set<RepositoryListener>();

  constructor() {
    this.db = this.load();
  }

  private load(): AppDatabase {
    const seed = createSeedDatabase();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seed;
      const parsed = JSON.parse(raw) as Partial<AppDatabase>;
      return {
        ...seed,
        ...parsed,
        homepage: parsed.homepage
          ? {
              ...seed.homepage,
              ...parsed.homepage,
              hero: {
                en: { ...seed.homepage.hero.en, ...(parsed.homepage.hero?.en ?? {}) },
                fa: { ...seed.homepage.hero.fa, ...(parsed.homepage.hero?.fa ?? {}) },
              },
            }
          : seed.homepage,
        settings: parsed.settings
          ? {
              ...seed.settings,
              ...parsed.settings,
              seo: { ...seed.settings.seo, ...(parsed.settings.seo ?? {}) },
            }
          : seed.settings,
      };
    } catch {
      return seed;
    }
  }

  private commit(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch {
      // Ignore storage quota errors gracefully in demo mode
    }
    const snapshot = this.getSnapshot();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  getSnapshot(): AppDatabase {
    return this.db;
  }

  subscribe(listener: RepositoryListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  resetToDefaults(): void {
    this.db = createSeedDatabase();
    this.commit();
  }

  // Tracks
  listTracks(): Track[] {
    return this.db.tracks;
  }

  getTrack(id: string): Track | undefined {
    return this.db.tracks.find((t) => t.id === id || t.slug === id);
  }

  createTrack(data: Omit<Track, 'id'> & { id?: string }): Track {
    const id = data.id || `${slugify(data.titleEn || data.titleFa)}-${Date.now().toString(36).slice(-4)}`;
    const track: Track = { ...data, id };
    this.db = { ...this.db, tracks: [track, ...this.db.tracks] };
    this.commit();
    return track;
  }

  updateTrack(id: string, patch: Partial<Track>): Track | undefined {
    const idx = this.db.tracks.findIndex((t) => t.id === id);
    if (idx === -1) return undefined;
    const updated = { ...this.db.tracks[idx], ...patch };
    const tracks = [...this.db.tracks];
    tracks[idx] = updated;
    this.db = { ...this.db, tracks };
    this.commit();
    return updated;
  }

  deleteTrack(id: string): void {
    this.db = {
      ...this.db,
      tracks: this.db.tracks.filter((t) => t.id !== id),
      likedTrackIds: this.db.likedTrackIds.filter((x) => x !== id),
      downloadedTrackIds: this.db.downloadedTrackIds.filter((x) => x !== id),
      homepage: {
        ...this.db.homepage,
        featuredTrackIds: this.db.homepage.featuredTrackIds.filter((x) => x !== id),
      },
    };
    this.commit();
  }

  bulkUpdateTracks(ids: string[], patch: Partial<Track>): void {
    const set = new Set(ids);
    this.db = {
      ...this.db,
      tracks: this.db.tracks.map((t) => (set.has(t.id) ? { ...t, ...patch } : t)),
    };
    this.commit();
  }

  bulkDeleteTracks(ids: string[]): void {
    const set = new Set(ids);
    this.db = {
      ...this.db,
      tracks: this.db.tracks.filter((t) => !set.has(t.id)),
      likedTrackIds: this.db.likedTrackIds.filter((x) => !set.has(x)),
      homepage: {
        ...this.db.homepage,
        featuredTrackIds: this.db.homepage.featuredTrackIds.filter((x) => !set.has(x)),
      },
    };
    this.commit();
  }

  // Albums
  listAlbums(): Album[] {
    return this.db.albums;
  }

  getAlbum(id: string): Album | undefined {
    return this.db.albums.find((a) => a.id === id || a.slug === id);
  }

  createAlbum(data: Omit<Album, 'id'> & { id?: string }): Album {
    const id = data.id || `${slugify(data.titleEn || data.titleFa)}-${Date.now().toString(36).slice(-4)}`;
    const album: Album = { ...data, id };
    this.db = { ...this.db, albums: [album, ...this.db.albums] };
    this.commit();
    return album;
  }

  updateAlbum(id: string, patch: Partial<Album>): Album | undefined {
    const idx = this.db.albums.findIndex((a) => a.id === id);
    if (idx === -1) return undefined;
    const updated = { ...this.db.albums[idx], ...patch };
    const albums = [...this.db.albums];
    albums[idx] = updated;
    this.db = { ...this.db, albums };
    this.commit();
    return updated;
  }

  deleteAlbum(id: string): void {
    this.db = {
      ...this.db,
      albums: this.db.albums.filter((a) => a.id !== id),
      savedAlbumIds: this.db.savedAlbumIds.filter((x) => x !== id),
      homepage: {
        ...this.db.homepage,
        featuredAlbumIds: this.db.homepage.featuredAlbumIds.filter((x) => x !== id),
      },
    };
    this.commit();
  }

  // Artists
  listArtists(): Artist[] {
    return this.db.artists;
  }

  getArtist(id: string): Artist | undefined {
    return this.db.artists.find((a) => a.id === id || a.slug === id);
  }

  createArtist(data: Omit<Artist, 'id'> & { id?: string }): Artist {
    const id = data.id || `${slugify(data.nameEn || data.nameFa)}-${Date.now().toString(36).slice(-4)}`;
    const artist: Artist = { ...data, id };
    this.db = { ...this.db, artists: [...this.db.artists, artist] };
    this.commit();
    return artist;
  }

  updateArtist(id: string, patch: Partial<Artist>): Artist | undefined {
    const idx = this.db.artists.findIndex((a) => a.id === id);
    if (idx === -1) return undefined;
    const updated = { ...this.db.artists[idx], ...patch };
    const artists = [...this.db.artists];
    artists[idx] = updated;
    this.db = { ...this.db, artists };
    this.commit();
    return updated;
  }

  deleteArtist(id: string): void {
    this.db = {
      ...this.db,
      artists: this.db.artists.filter((a) => a.id !== id),
      followedArtistIds: this.db.followedArtistIds.filter((x) => x !== id),
      homepage: {
        ...this.db.homepage,
        popularArtistIds: this.db.homepage.popularArtistIds.filter((x) => x !== id),
      },
    };
    this.commit();
  }

  // Playlists
  listPlaylists(): Playlist[] {
    return this.db.playlists;
  }

  getPlaylist(id: string): Playlist | undefined {
    return this.db.playlists.find((p) => p.id === id);
  }

  createPlaylist(data: Omit<Playlist, 'id'> & { id?: string }): Playlist {
    const id = data.id || `${slugify(data.titleEn || data.titleFa)}-${Date.now().toString(36).slice(-4)}`;
    const playlist: Playlist = { ...data, id };
    this.db = { ...this.db, playlists: [playlist, ...this.db.playlists] };
    this.commit();
    return playlist;
  }

  updatePlaylist(id: string, patch: Partial<Playlist>): Playlist | undefined {
    const idx = this.db.playlists.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    const updated = { ...this.db.playlists[idx], ...patch };
    const playlists = [...this.db.playlists];
    playlists[idx] = updated;
    this.db = { ...this.db, playlists };
    this.commit();
    return updated;
  }

  deletePlaylist(id: string): void {
    this.db = {
      ...this.db,
      playlists: this.db.playlists.filter((p) => p.id !== id),
      savedPlaylistIds: this.db.savedPlaylistIds.filter((x) => x !== id),
      homepage: {
        ...this.db.homepage,
        featuredPlaylistIds: this.db.homepage.featuredPlaylistIds.filter((x) => x !== id),
      },
    };
    this.commit();
  }

  // Categories
  listCategories(): Category[] {
    return this.db.categories;
  }

  createCategory(data: Omit<Category, 'id'> & { id?: string }): Category {
    const id = data.id || `${slugify(data.nameEn || data.nameFa)}-${Date.now().toString(36).slice(-4)}`;
    const category: Category = { ...data, id };
    this.db = { ...this.db, categories: [...this.db.categories, category] };
    this.commit();
    return category;
  }

  updateCategory(id: string, patch: Partial<Category>): Category | undefined {
    const idx = this.db.categories.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    const updated = { ...this.db.categories[idx], ...patch };
    const categories = [...this.db.categories];
    categories[idx] = updated;
    this.db = { ...this.db, categories };
    this.commit();
    return updated;
  }

  deleteCategory(id: string): void {
    this.db = {
      ...this.db,
      categories: this.db.categories.filter((c) => c.id !== id),
    };
    this.commit();
  }

  // Users
  listUsers(): User[] {
    return this.db.users;
  }

  updateUser(id: string, patch: Partial<User>): User | undefined {
    const idx = this.db.users.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    const updated = { ...this.db.users[idx], ...patch };
    const users = [...this.db.users];
    users[idx] = updated;
    this.db = { ...this.db, users };
    this.commit();
    return updated;
  }

  deleteUser(id: string): void {
    this.db = {
      ...this.db,
      users: this.db.users.filter((u) => u.id !== id),
    };
    this.commit();
  }

  setCurrentUser(id: string): void {
    this.db = { ...this.db, currentUserId: id };
    this.commit();
  }

  // Homepage & Settings
  getHomepage(): HomepageContent {
    return this.db.homepage;
  }

  updateHomepage(patch: Partial<HomepageContent>): void {
    this.db = {
      ...this.db,
      homepage: {
        ...this.db.homepage,
        ...patch,
        hero: patch.hero
          ? {
              en: { ...this.db.homepage.hero.en, ...patch.hero.en },
              fa: { ...this.db.homepage.hero.fa, ...patch.hero.fa },
            }
          : this.db.homepage.hero,
      },
    };
    this.commit();
  }

  getSettings(): SiteSettings {
    return this.db.settings;
  }

  updateSettings(patch: Partial<SiteSettings>): void {
    this.db = {
      ...this.db,
      settings: {
        ...this.db.settings,
        ...patch,
        seo: patch.seo ? { ...this.db.settings.seo, ...patch.seo } : this.db.settings.seo,
      },
    };
    this.commit();
  }

  // Interactions
  toggleLikeTrack(trackId: string): boolean {
    const exists = this.db.likedTrackIds.includes(trackId);
    const likedTrackIds = exists
      ? this.db.likedTrackIds.filter((id) => id !== trackId)
      : [trackId, ...this.db.likedTrackIds];
    this.db = { ...this.db, likedTrackIds };
    this.commit();
    return !exists;
  }

  toggleSaveAlbum(albumId: string): boolean {
    const exists = this.db.savedAlbumIds.includes(albumId);
    const savedAlbumIds = exists
      ? this.db.savedAlbumIds.filter((id) => id !== albumId)
      : [albumId, ...this.db.savedAlbumIds];
    this.db = { ...this.db, savedAlbumIds };
    this.commit();
    return !exists;
  }

  toggleSavePlaylist(playlistId: string): boolean {
    const exists = this.db.savedPlaylistIds.includes(playlistId);
    const savedPlaylistIds = exists
      ? this.db.savedPlaylistIds.filter((id) => id !== playlistId)
      : [playlistId, ...this.db.savedPlaylistIds];
    this.db = { ...this.db, savedPlaylistIds };
    this.commit();
    return !exists;
  }

  toggleFollowArtist(artistId: string): boolean {
    const exists = this.db.followedArtistIds.includes(artistId);
    const followedArtistIds = exists
      ? this.db.followedArtistIds.filter((id) => id !== artistId)
      : [artistId, ...this.db.followedArtistIds];
    this.db = { ...this.db, followedArtistIds };
    this.commit();
    return !exists;
  }

  recordDownload(trackId: string): void {
    if (!this.db.downloadedTrackIds.includes(trackId)) {
      this.db = {
        ...this.db,
        downloadedTrackIds: [trackId, ...this.db.downloadedTrackIds],
      };
      this.commit();
    }
  }

  recordPlay(trackId: string): void {
    const nextHistory = [
      { trackId, playedAt: 'Just now' },
      ...this.db.listeningHistory.filter((h) => h.trackId !== trackId),
    ].slice(0, 12);
    const tracks = this.db.tracks.map((t) =>
      t.id === trackId ? { ...t, playCount: t.playCount + 1 } : t,
    );
    this.db = { ...this.db, listeningHistory: nextHistory, tracks };
    this.commit();
  }
}

export const contentRepository: ContentRepository = new LocalStorageContentRepository();
