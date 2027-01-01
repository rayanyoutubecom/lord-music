import React from 'react';
import { Link } from 'react-router-dom';
import { usePlayer, formatDuration } from '../context/PlayerContext';
import { useContent } from '../context/ContentContext';
import { useLanguage } from '../context/LanguageContext';
import { Artwork } from './Artwork';
import { Icon } from './Icon';

export const MusicPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    progressSec,
    durationSec,
    volume,
    isMuted,
    shuffle,
    repeat,
    queue,
    expandedOpen,
    queueOpen,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    playTrack,
    removeFromQueue,
    setExpandedOpen,
    setQueueOpen,
  } = usePlayer();
  const { db, repo } = useContent();
  const { lang, formatNumber, t } = useLanguage();

  if (!currentTrack) return null;

  const isLiked = db.likedTrackIds.includes(currentTrack.id);
  const title = lang === 'fa' ? currentTrack.titleFa : currentTrack.titleEn;
  const artist = lang === 'fa' ? currentTrack.artistNameFa : currentTrack.artistName;
  const progressPercent = durationSec > 0 ? Math.min(100, (progressSec / durationSec) * 100) : 0;

  return (
    <>
      {/* Global Fixed Bottom Mini Music Player */}
      <div
        id="global-player"
        className="fixed bottom-0 inset-x-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline px-gutter-md lg:px-gutter-lg py-3"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-gutter-md">
          {/* Track Info */}
          <div className="flex items-center gap-gutter-sm min-w-0 flex-1 md:flex-none md:w-1/3">
            <button
              type="button"
              onClick={() => setExpandedOpen(true)}
              aria-label="Open Expanded Player"
              className="shrink-0 rounded-sm overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Artwork
                src={currentTrack.coverUrl}
                alt={title}
                className="w-12 h-12 rounded-sm object-cover shrink-0"
              />
            </button>
            <div className="min-w-0">
              <Link
                to={`/track/${currentTrack.id}`}
                className={`block truncate hover:text-primary transition-colors ${
                  lang === 'fa' ? 'font-persian text-persian-md' : 'font-title text-title-md'
                } text-on-surface`}
              >
                {title}
              </Link>
              <Link
                to={`/artist/${currentTrack.artistId}`}
                className={`block truncate hover:text-on-surface transition-colors ${
                  lang === 'fa' ? 'font-persian text-persian-sm' : 'font-body text-body-sm'
                } text-on-surface-variant`}
              >
                {artist}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => repo.toggleLikeTrack(currentTrack.id)}
              aria-label="Like current track"
              className={`hidden sm:flex w-8 h-8 rounded-full items-center justify-center shrink-0 transition-colors ${
                isLiked ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <Icon name="favorite" filled={isLiked} className="text-title-md" />
            </button>
          </div>

          {/* Center Controls & Progress */}
          <div className="flex flex-col items-center gap-gutter-xs shrink-0 md:w-full md:max-w-md">
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Shuffle"
                className={`hidden sm:inline-flex transition-colors ${
                  shuffle ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Icon name="shuffle" className="text-title-md" />
              </button>
              <button
                type="button"
                onClick={prevTrack}
                aria-label="Previous"
                className="text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <Icon name="skip_previous" className="text-title-lg" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? t('pause') : t('play')}
                className="w-10 h-10 rounded-full bg-primary hover:bg-primary-hover text-on-primary flex items-center justify-center transition-transform hover:scale-105 shrink-0"
              >
                <Icon name={isPlaying ? 'pause' : 'play_arrow'} filled className="text-title-lg" />
              </button>
              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next"
                className="text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <Icon name="skip_next" className="text-title-lg" />
              </button>
              <button
                type="button"
                onClick={toggleRepeat}
                aria-label="Repeat"
                className={`hidden sm:inline-flex transition-colors ${
                  repeat ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Icon name="repeat" className="text-title-md" />
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-gutter-sm w-full">
              <span className="font-body text-label-sm text-on-surface-variant tabular-nums w-10 text-end">
                {formatNumber(formatDuration(progressSec))}
              </span>
              <input
                type="range"
                aria-label="Track progress"
                min={0}
                max={durationSec}
                value={progressSec}
                onChange={(e) => seek(Number(e.target.value))}
                className="lm-slider flex-1"
                style={{
                  background: `linear-gradient(to right, #E5092F ${progressPercent}%, #222222 ${progressPercent}%)`,
                }}
              />
              <span className="font-body text-label-sm text-on-surface-variant tabular-nums w-10">
                {formatNumber(formatDuration(durationSec))}
              </span>
            </div>
          </div>

          {/* Volume, Queue & Expand */}
          <div className="hidden md:flex items-center justify-end gap-gutter-sm w-1/3">
            <button
              type="button"
              onClick={() => setQueueOpen(!queueOpen)}
              aria-label={t('queue')}
              className={`transition-colors ${
                queueOpen ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Icon name="queue_music" className="text-title-md" />
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label="Toggle Mute"
              className="text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <Icon
                name={isMuted || volume === 0 ? 'volume_off' : volume < 45 ? 'volume_down' : 'volume_up'}
                className="text-title-md"
              />
            </button>
            <input
              type="range"
              aria-label="Volume"
              min={0}
              max={100}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="lm-slider w-20"
              style={{
                background: `linear-gradient(to right, #FFFFFF ${isMuted ? 0 : volume}%, #222222 ${isMuted ? 0 : volume}%)`,
              }}
            />
            <button
              type="button"
              onClick={() => setExpandedOpen(true)}
              aria-label="Expand Full Screen Player"
              className="text-on-surface-variant hover:text-primary transition-colors"
            >
              <Icon name="open_in_full" className="text-title-md" />
            </button>
          </div>
        </div>
      </div>

      {/* Queue Slide-Over Drawer */}
      {queueOpen && (
        <div
          className="fixed inset-y-0 end-0 z-50 w-full max-w-sm bg-surface-container border-s border-outline p-gutter-lg pb-28 flex flex-col gap-gutter-md shadow-2xl overflow-y-auto"
          role="dialog"
          aria-label="Playback Queue"
        >
          <div className="flex items-center justify-between border-b border-outline pb-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">{t('queue')}</h2>
            <button
              type="button"
              onClick={() => setQueueOpen(false)}
              aria-label="Close Queue"
              className="w-8 h-8 rounded-DEFAULT bg-surface border border-outline text-on-surface flex items-center justify-center"
            >
              <Icon name="close" className="text-title-md" />
            </button>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            {queue.map((track) => {
              const active = track.id === currentTrack.id;
              return (
                <div
                  key={track.id}
                  className={`p-2 rounded-md flex items-center justify-between gap-gutter-sm ${
                    active
                      ? 'bg-surface-container-high border border-primary/50'
                      : 'hover:bg-surface-container-high'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => playTrack(track)}
                    className="flex items-center gap-gutter-sm min-w-0 text-start flex-1"
                  >
                    <Artwork
                      src={track.coverUrl}
                      alt={track.titleEn}
                      className="w-10 h-10 rounded-sm object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className={`truncate text-body-md ${active ? 'text-primary font-semibold' : 'text-on-surface'}`}>
                        {lang === 'fa' ? track.titleFa : track.titleEn}
                      </p>
                      <p className="truncate text-body-sm text-on-surface-variant">
                        {lang === 'fa' ? track.artistNameFa : track.artistName}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromQueue(track.id)}
                    aria-label="Remove from queue"
                    className="text-on-surface-variant hover:text-error p-1 shrink-0"
                  >
                    <Icon name="close" className="text-body-lg" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Expanded Full-Screen Player Overlay */}
      {expandedOpen && (
        <div
          id="expanded-player"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded Music Player"
          className="fixed inset-0 z-50 bg-surface/95 backdrop-blur-md flex flex-col items-center justify-center p-gutter-lg md:p-gutter-xl gap-gutter-lg overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setExpandedOpen(false)}
            aria-label="Close Full Screen Player"
            className="absolute top-6 end-6 w-11 h-11 rounded-full bg-surface-container border border-outline text-on-surface hover:border-primary flex items-center justify-center"
          >
            <Icon name="close_fullscreen" className="text-title-lg" />
          </button>

          <Artwork
            src={currentTrack.coverUrl}
            alt={title}
            className="w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-xl object-cover border border-outline shadow-2xl"
          />

          <div className="text-center flex flex-col gap-gutter-xs max-w-md">
            <h2
              className={`text-on-surface ${
                lang === 'fa' ? 'font-persian text-headline-lg' : 'font-display text-headline-lg'
              }`}
            >
              {title}
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant">
              {artist} · {currentTrack.albumName}
            </p>
            <p className="text-label-sm text-on-primary-container">
              {currentTrack.audioQuality} · Demo Web Audio Preview
            </p>
          </div>

          <div className="w-full max-w-md flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="text-label-sm text-on-surface-variant tabular-nums w-12 text-end">
                {formatNumber(formatDuration(progressSec))}
              </span>
              <input
                type="range"
                aria-label="Seek expanded player"
                min={0}
                max={durationSec}
                value={progressSec}
                onChange={(e) => seek(Number(e.target.value))}
                className="lm-slider flex-1"
                style={{
                  background: `linear-gradient(to right, #E5092F ${progressPercent}%, #222222 ${progressPercent}%)`,
                }}
              />
              <span className="text-label-sm text-on-surface-variant tabular-nums w-12">
                {formatNumber(formatDuration(durationSec))}
              </span>
            </div>

            <div className="flex items-center justify-center gap-gutter-lg">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Shuffle"
                className={shuffle ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'}
              >
                <Icon name="shuffle" className="text-title-lg" />
              </button>
              <button
                type="button"
                onClick={prevTrack}
                aria-label="Previous"
                className="text-on-surface-variant hover:text-on-surface"
              >
                <Icon name="skip_previous" className="text-headline-md" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? t('pause') : t('play')}
                className="w-16 h-16 rounded-full bg-primary hover:bg-primary-hover text-on-primary flex items-center justify-center transition-transform hover:scale-105"
              >
                <Icon name={isPlaying ? 'pause' : 'play_arrow'} filled className="text-headline-md" />
              </button>
              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next"
                className="text-on-surface-variant hover:text-on-surface"
              >
                <Icon name="skip_next" className="text-headline-md" />
              </button>
              <button
                type="button"
                onClick={toggleRepeat}
                aria-label="Repeat"
                className={repeat ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'}
              >
                <Icon name="repeat" className="text-title-lg" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
