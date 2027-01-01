import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { AlbumCard, ArtistCard, TrackRow } from '../../components/Cards';

export const ArtistProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang, t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { playTrack } = usePlayer();
  const { notify } = useToast();

  const artist =
    db.artists.find((a) => a.id === id || a.slug === id) ??
    db.artists.find((a) => a.id === 'aria-darvish') ??
    db.artists[0];

  const artistTracks = useMemo(
    () => (artist ? db.tracks.filter((tr) => tr.artistId === artist.id && tr.status !== 'Draft') : []),
    [db.tracks, artist],
  );

  const artistAlbums = useMemo(
    () => (artist ? db.albums.filter((al) => al.artistId === artist.id) : []),
    [db.albums, artist],
  );

  const relatedArtists = useMemo(
    () => (artist ? db.artists.filter((a) => a.id !== artist.id) : []),
    [db.artists, artist],
  );

  if (!artist) {
    return (
      <div className="p-gutter-xl text-center text-on-surface-variant">
        Artist not found.
      </div>
    );
  }

  const isFollowed = db.followedArtistIds.includes(artist.id);
  const name = lang === 'fa' ? artist.nameFa : artist.nameEn;

  const handleFollow = () => {
    const nowFollowed = repo.toggleFollowArtist(artist.id);
    notify(
      nowFollowed
        ? lang === 'fa'
          ? `${name} به لیست دنبال‌شده‌ها اضافه شد.`
          : `You are now following ${artist.nameEn}.`
        : lang === 'fa'
          ? `${name} از لیست دنبال‌شده‌ها حذف شد.`
          : `Unfollowed ${artist.nameEn}.`,
      nowFollowed ? 'success' : 'info',
    );
  };

  return (
    <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl max-w-[1440px] mx-auto">
      {/* Artist Header Banner */}
      <section className="relative rounded-xl overflow-hidden border border-outline bg-surface-container">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-container/50 via-surface-container to-surface" />
        <div className="relative z-10 p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row items-center md:items-end gap-gutter-lg">
          <Artwork
            src={artist.avatarUrl}
            alt={name}
            className="w-36 h-36 md:w-44 md:h-44 rounded-full object-cover border-4 border-surface shadow-2xl shrink-0"
            fallbackIcon="person"
          />
          <div className="flex flex-col items-center md:items-start text-center md:text-start gap-gutter-sm flex-1 min-w-0">
            <div className="inline-flex items-center gap-2">
              {artist.verified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/20 text-on-primary-container font-label text-label-sm">
                  <Icon name="verified" filled className="text-body-sm text-primary" />
                  {lang === 'fa' ? 'هنرمند تاییدشده' : 'Verified Artist'}
                </span>
              )}
              <span className="font-label text-label-sm text-on-surface-variant">
                {artist.country}
              </span>
            </div>
            <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface truncate max-w-full">
              {name}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {lang === 'fa' ? artist.genreFa : artist.genre} ·{' '}
              <span className="tabular-nums">{formatNumber(artist.followers)}</span>{' '}
              {lang === 'fa' ? 'دنبال‌کننده' : 'followers'} ·{' '}
              <span className="tabular-nums">{formatNumber(artist.trackCount)}</span>{' '}
              {lang === 'fa' ? 'آهنگ' : 'tracks'}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  if (artistTracks[0]) playTrack(artistTracks[0], artistTracks);
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors"
              >
                <Icon name="play_arrow" filled className="text-title-md" />
                {t('play')}
              </button>
              <button
                type="button"
                onClick={handleFollow}
                className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full border font-label text-label-md transition-colors ${
                  isFollowed
                    ? 'bg-primary-container border-primary text-on-primary-container'
                    : 'bg-surface-container-high border-outline text-on-surface hover:border-primary'
                }`}
              >
                <Icon name={isFollowed ? 'check' : 'person_add'} className="text-title-md" />
                {isFollowed ? t('following') : t('follow')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tracks + Bio */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        <section className="lg:col-span-2 flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {t('popular_tracks')}
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            {artistTracks.map((tr, i) => (
              <TrackRow key={tr.id} track={tr} index={i} queue={artistTracks} />
            ))}
            {artistTracks.length === 0 && (
              <p className="text-body-sm text-on-surface-variant bg-surface-container border border-outline rounded-lg p-gutter-lg">
                {lang === 'fa' ? 'آهنگی ثبت نشده است.' : 'No tracks available for this artist yet.'}
              </p>
            )}
          </div>
        </section>

        <aside className="flex flex-col gap-gutter-md">
          <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface">
              {lang === 'fa' ? 'درباره هنرمند' : 'About Artist'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
              {lang === 'fa' ? artist.bioFa : artist.bio}
            </p>
            <div className="border-t border-outline pt-gutter-md grid grid-cols-2 gap-gutter-sm text-start">
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">
                  {lang === 'fa' ? 'آلبوم‌ها' : 'Albums'}
                </p>
                <p className="font-title text-title-lg text-on-surface tabular-nums">
                  {formatNumber(artist.albumCount)}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">
                  {lang === 'fa' ? 'آهنگ‌ها' : 'Tracks'}
                </p>
                <p className="font-title text-title-lg text-on-surface tabular-nums">
                  {formatNumber(artist.trackCount)}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Discography */}
      {artistAlbums.length > 0 && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'آلبوم‌ها و آثار' : 'Discography'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {artistAlbums.map((al) => (
              <AlbumCard key={al.id} album={al} />
            ))}
          </div>
        </section>
      )}

      {/* Related Artists */}
      {relatedArtists.length > 0 && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {lang === 'fa' ? 'هنرمندان مرتبط' : 'Related Artists'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {relatedArtists.map((a) => (
              <ArtistCard key={a.id} artist={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
