import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Track } from '../types/models';
import { useContent } from './ContentContext';

interface PlayerContextValue {
  currentTrack: Track | null;
  isPlaying: boolean;
  progressSec: number;
  durationSec: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: boolean;
  queue: Track[];
  expandedOpen: boolean;
  queueOpen: boolean;
  playTrack: (track: Track, newQueue?: Track[]) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (sec: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  setExpandedOpen: (open: boolean) => void;
  setQueueOpen: (open: boolean) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function formatDuration(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export { formatDuration };

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { db, repo } = useContent();
  const [currentTrackId, setCurrentTrackId] = useState<string>(
    () => db.tracks[0]?.id ?? 'midnight-tehran',
  );
  const [queueIds, setQueueIds] = useState<string[]>(() =>
    db.tracks.slice(0, 6).map((t) => t.id),
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressSec, setProgressSec] = useState(84); // 01:24 initial matching Stitch screen
  const [volume, setVolumeState] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [expandedOpen, setExpandedOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  const currentTrack =
    db.tracks.find((t) => t.id === currentTrackId) ?? db.tracks[0] ?? null;
  const durationSec = currentTrack?.durationSec ?? 222;

  const queue = queueIds
    .map((id) => db.tracks.find((t) => t.id === id))
    .filter((t): t is Track => Boolean(t));

  // Optional subtle ambient Web Audio tone so play/pause/volume respond authentically in demo mode
  const stopSynth = useCallback(() => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Already stopped
      }
    });
    oscNodesRef.current = [];
  }, []);

  const startSynth = useCallback(
    (seedStr: string) => {
      stopSynth();
      try {
        const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const master = ctx.createGain();
        const level = isMuted ? 0 : (volume / 100) * 0.025;
        master.gain.setValueAtTime(level, ctx.currentTime);
        master.connect(ctx.destination);
        gainNodeRef.current = master;

        const charSum = seedStr.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        const roots = [146.83, 164.81, 174.61, 196.0, 220.0];
        const root = roots[charSum % roots.length];
        const freqs = [root, root * 1.2, root * 1.5];

        oscNodesRef.current = freqs.map((freq, idx) => {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          oscGain.gain.setValueAtTime(idx === 0 ? 0.5 : 0.2, ctx.currentTime);
          osc.connect(oscGain);
          oscGain.connect(master);
          osc.start();
          return osc;
        });
      } catch {
        // Ignore audio errors if blocked by browser autoplay policy
      }
    },
    [isMuted, stopSynth, volume],
  );

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      const level = isMuted ? 0 : (volume / 100) * 0.025;
      gainNodeRef.current.gain.setTargetAtTime(level, audioCtxRef.current.currentTime, 0.05);
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && currentTrack) {
      startSynth(currentTrack.id);
    } else {
      stopSynth();
    }
    return () => stopSynth();
  }, [isPlaying, currentTrack?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (shuffle && queue.length > 1) {
      const others = queue.filter((t) => t.id !== currentTrackId);
      const pick = others[Math.floor(Math.random() * others.length)];
      if (pick) {
        setCurrentTrackId(pick.id);
        setProgressSec(0);
        repo.recordPlay(pick.id);
      }
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrackId);
    const next = queue[(idx + 1) % queue.length];
    if (next) {
      setCurrentTrackId(next.id);
      setProgressSec(0);
      repo.recordPlay(next.id);
    }
  }, [queue, shuffle, currentTrackId, repo]);

  const prevTrack = useCallback(() => {
    if (progressSec > 5) {
      setProgressSec(0);
      return;
    }
    if (queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrackId);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) {
      setCurrentTrackId(prev.id);
      setProgressSec(0);
    }
  }, [progressSec, queue, currentTrackId]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgressSec((prev) => {
        if (prev + 1 >= durationSec) {
          if (repeat) return 0;
          nextTrack();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, durationSec, repeat, nextTrack]);

  const playTrack = useCallback(
    (track: Track, newQueue?: Track[]) => {
      if (newQueue && newQueue.length > 0) {
        setQueueIds(newQueue.map((t) => t.id));
      } else if (!queueIds.includes(track.id)) {
        setQueueIds((prev) => [track.id, ...prev]);
      }
      if (currentTrackId === track.id) {
        setIsPlaying((p) => !p);
      } else {
        setCurrentTrackId(track.id);
        setProgressSec(0);
        setIsPlaying(true);
        repo.recordPlay(track.id);
      }
    },
    [currentTrackId, queueIds, repo],
  );

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);
  const seek = useCallback((sec: number) => setProgressSec(Math.max(0, Math.min(durationSec, sec))), [durationSec]);
  const setVolume = useCallback((vol: number) => {
    setVolumeState(Math.max(0, Math.min(100, vol)));
    if (vol > 0) setIsMuted(false);
  }, []);
  const toggleMute = useCallback(() => setIsMuted((m) => !m), []);
  const toggleShuffle = useCallback(() => setShuffle((s) => !s), []);
  const toggleRepeat = useCallback(() => setRepeat((r) => !r), []);
  const addToQueue = useCallback((track: Track) => {
    setQueueIds((prev) => (prev.includes(track.id) ? prev : [...prev, track.id]));
  }, []);
  const removeFromQueue = useCallback((trackId: string) => {
    setQueueIds((prev) => prev.filter((id) => id !== trackId));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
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
        playTrack,
        togglePlay,
        nextTrack,
        prevTrack,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        addToQueue,
        removeFromQueue,
        setExpandedOpen,
        setQueueOpen,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return ctx;
}
