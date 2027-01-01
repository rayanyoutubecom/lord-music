import React from 'react';
import { Link } from 'react-router-dom';
import { Track, Album, Artist, Playlist } from '../types/models';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { usePlayer } from '../context/PlayerContext';
import { Artwork } from './Artwork';
import { Icon } from './Icon';

export const TrackCard: React.FC<{ track: Track; queue?: Track[] }> = ({ track, queue }) => {
  const { lang } = useLanguage();
  const { db, repo } = useContent();
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const isLiked = db.likedTrackIds.includes(track.id);
  const active = currentTrack?.id === track.id && isPlaying;
  const title = lang === 'fa' ? track.titleFa : track.titleEn;
  const artist = lang === 'fa' ? track.artistNameFa : track.artistName;

  return (
    <article className="group bg-surface-container hover:bg-surface-container-high rounded-md p-gutter-md flex flex-col gap-gutter-md transition-colors duration-card-reveal">
      <div className="relative aspect-square rounded-sm overflow-hidden bg-surface-container-high">
        <Artwork src={track.coverUrl} alt={title} className="w-full h-full object-cover" />
        <button
          type="button"
          onClick={() => playTrack(track, queue)}
          aria-label={`Play ${title}`}
          className={`${
            active ? 'opacity-100 translate-y-0' : 'opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0'
          } transition-all duration-card-reveal absolute bottom-3 end-3 w-11 h-11 rounded-full bg-primary hover:bg-primary-hover text-on-primary flex items-center justify-center shadow-lg`}
        >
          <Icon name={active ? 'pause' : 'play_arrow'} filled className="text-title-lg" />
        </button>
      </div>
      <div className="flex items-start justify-between gap-gutter-sm">
        <Link to={`/track/${track.id}`} className="min-w-0">
          <h3
            className={`text-on-surface hover:text-primary truncate transition-colors ${
              lang === 'fa' ? 'font-persian text-persian-md font-semibold' : 'font-title text-title-md'
            }`}
          >
            {title}
          </h3>
          <p className="font-body text-body-sm text-on-surface-variant truncate">{artist}</p>
        </Link>
        <button
          type="button"
          onClick={() => repo.toggleLikeTrack(track.id)}
          aria-label="Favorite"
          className={`shrink-0 transition-colors ${
            isLiked ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <Icon name="favorite" filled={isLiked} className="text-title-md" />
        </button>
      </div>
    </article>
  );
};

export const TrackRow: React.FC<{ track: Track; queue?: Track[]; index?: number }> = ({
  track,
  queue,
  index,
}) => {
  const { lang, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const isLiked = db.likedTrackIds.includes(track.id);
  const active = currentTrack?.id === track.id && isPlaying;
  const title = lang === 'fa' ? track.titleFa : track.titleEn;
  const artist = lang === 'fa' ? track.artistNameFa : track.artistName;

  return (
    <div className="bg-surface-container hover:bg-surface-container-high rounded-md p-gutter-sm flex items-center justify-between gap-gutter-md transition-colors">
      <div className="flex items-center gap-gutter-md min-w-0">
        {typeof index === 'number' && (
          <span className="font-label text-label-md text-on-surface-variant w-5 text-center tabular-nums shrink-0">
            {formatNumber(index + 1)}
          </span>
        )}
        <Artwork
          src={track.coverUrl}
          alt={title}
          className="w-14 h-14 rounded-sm object-cover shrink-0"
        />
        <div className="min-w-0">
          <Link
            to={`/track/${track.id}`}
            className={`text-on-surface hover:text-primary block truncate ${
              lang === 'fa' ? 'font-persian text-persian-md' : 'font-title text-title-md'
            }`}
          >
            {title}
          </Link>
          <Link
            to={`/artist/${track.artistId}`}
            className={`text-on-surface-variant hover:text-on-surface block truncate ${
              lang === 'fa' ? 'font-persian text-persian-sm' : 'font-body text-body-sm'
            }`}
          >
            {artist}
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={() => repo.toggleLikeTrack(track.id)}
          aria-label="Favorite"
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
            isLiked ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <Icon name="favorite" filled={isLiked} className="text-title-md" />
        </button>
        <button
          type="button"
          onClick={() => playTrack(track, queue)}
          aria-label={`Play ${title}`}
          className="w-10 h-10 rounded-full bg-primary hover:bg-primary-hover text-on-primary flex items-center justify-center transition-colors"
        >
          <Icon name={active ? 'pause' : 'play_arrow'} filled className="text-title-md" />
        </button>
      </div>
    </div>
  );
};

export const ArtistCard: React.FC<{ artist: Artist }> = ({ artist }) => {
  const { lang } = useLanguage();
  return (
    <Link
      to={`/artist/${artist.id}`}
      className="group bg-surface-container hover:bg-surface-container-high rounded-md p-gutter-md flex items-center gap-gutter-md transition-colors"
    >
      <Artwork
        src={artist.avatarUrl}
        alt={lang === 'fa' ? artist.nameFa : artist.nameEn}
        className="w-20 h-20 rounded-full object-cover border-2 border-outline group-hover:border-primary transition-colors shrink-0"
        fallbackIcon="person"
      />
      <div className="min-w-0">
        <h3 className="font-title text-title-md text-on-surface truncate">
          {lang === 'fa' ? artist.nameFa : artist.nameEn}
        </h3>
        <p className="font-body text-body-sm text-on-surface-variant truncate">
          {lang === 'fa' ? artist.genreFa : artist.genre}
        </p>
      </div>
    </Link>
  );
};

export const AlbumCard: React.FC<{ album: Album }> = ({ album }) => {
  const { lang, formatNumber } = useLanguage();
  const title = lang === 'fa' ? album.titleFa : album.titleEn;

  return (
    <Link
      to={`/album/${album.id}`}
      className="bg-surface-container hover:bg-surface-container-high rounded-md p-gutter-md flex flex-col gap-gutter-sm transition-colors"
    >
      <Artwork
        src={album.coverUrl}
        alt={title}
        className="w-full aspect-square rounded-sm object-cover"
        fallbackIcon="album"
      />
      <span className="font-label text-label-sm text-on-primary-container uppercase">
        {album.categoryTag}
      </span>
      <h3 className={lang === 'fa' ? 'font-persian text-persian-md text-on-surface truncate' : 'font-title text-title-md text-on-surface truncate'}>
        {title}
      </h3>
      <p className="font-body text-body-sm text-on-surface-variant truncate">
        {album.artistName} · {formatNumber(album.trackIds.length)} {lang === 'fa' ? 'ترک' : 'Tracks'}
      </p>
    </Link>
  );
};

export const PlaylistCard: React.FC<{ playlist: Playlist }> = ({ playlist }) => {
  const { lang, formatNumber } = useLanguage();
  const title = lang === 'fa' ? playlist.titleFa : playlist.titleEn;
  return (
    <Link
      to={`/playlist/${playlist.id}`}
      className="bg-surface-container hover:bg-surface-container-high border border-outline rounded-md p-gutter-md flex items-center justify-between gap-gutter-md transition-colors"
    >
      <div className="flex items-center gap-gutter-md min-w-0">
        <Artwork
          src={playlist.coverUrl}
          alt={title}
          className="w-16 h-16 rounded-sm object-cover shrink-0"
          fallbackIcon="queue_music"
        />
        <div className="min-w-0">
          <h3 className="font-title text-title-md text-on-surface truncate">{title}</h3>
          <p className="font-body text-body-sm text-on-surface-variant truncate">
            {playlist.badge ?? 'Playlist'} · {formatNumber(playlist.trackIds.length)} {lang === 'fa' ? 'ترک' : 'Tracks'}
          </p>
        </div>
      </div>
      <Icon name="play_circle" filled className="text-title-lg text-primary shrink-0" />
    </Link>
  );
};
