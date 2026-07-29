import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { requestNotificationPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Image, Platform } from 'react-native';
import { trackById, tracks } from '../data/catalog';
import type { RepeatMode, Track, UserPlaylist } from '../types';

const STORAGE_KEY = '@resonate/state/v1';

type Settings = {
  dataSaver: boolean;
  normalize: boolean;
  autoplay: boolean;
  explicit: boolean;
  highQuality: boolean;
  gapless: boolean;
};

type PersistedState = {
  liked: string[];
  downloads: Record<string, string>;
  history: string[];
  playlists: UserPlaylist[];
  settings: Settings;
};

type PlayerContextValue = {
  currentTrack: Track | null;
  isPlaying: boolean;
  isBuffering: boolean;
  position: number;
  duration: number;
  queue: string[];
  liked: Set<string>;
  downloads: Record<string, string>;
  downloading: Set<string>;
  history: string[];
  playlists: UserPlaylist[];
  shuffle: boolean;
  repeat: RepeatMode;
  sleepEndsAt: number | null;
  settings: Settings;
  toast: string | null;
  playTrack: (trackId: string, contextIds?: string[]) => void;
  playCollection: (trackIds: string[], shuffled?: boolean) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  toggleLike: (trackId: string) => void;
  toggleDownload: (trackId: string) => Promise<void>;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setSleepTimer: (minutes: number | null) => void;
  createPlaylist: (name: string) => UserPlaylist;
  addToPlaylist: (playlistId: string, trackId: string) => void;
  addToQueue: (trackId: string) => void;
  deletePlaylist: (playlistId: string) => void;
  updateSetting: (key: keyof Settings, value: boolean) => void;
  showToast: (message: string) => void;
};

const defaultSettings: Settings = {
  dataSaver: false,
  normalize: true,
  autoplay: true,
  explicit: true,
  highQuality: true,
  gapless: true,
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const player = useAudioPlayer(null, { updateInterval: 500, keepAudioSessionActive: true });
  const status = useAudioPlayerStatus(player);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [queue, setQueue] = useState<string[]>(tracks.map((track) => track.id));
  const [liked, setLiked] = useState<Set<string>>(new Set(['neon-tides', 'golden-hour', 'quiet-mornings']));
  const [downloads, setDownloads] = useState<Record<string, string>>({});
  const [downloading, setDownloading] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<UserPlaylist[]>([
    { id: 'my-night-list', name: 'Midnight favorites', trackIds: ['after-dark', 'neon-tides'], createdAt: Date.now() },
  ]);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishedRef = useRef(false);
  const shouldAutoPlay = useRef(false);
  const notificationRequested = useRef(false);

  const currentTrack = currentId ? trackById[currentId] : null;

  const showToast = useCallback((message: string) => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      shouldPlayInBackground: true,
      allowsRecording: false,
      shouldRouteThroughEarpiece: false,
    }).catch(() => undefined);

    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!value) return;
        const saved = JSON.parse(value) as Partial<PersistedState>;
        if (saved.liked) setLiked(new Set(saved.liked));
        if (saved.downloads) setDownloads(saved.downloads);
        if (saved.history) setHistory(saved.history);
        if (saved.playlists) setPlaylists(saved.playlists);
        if (saved.settings) setSettings({ ...defaultSettings, ...saved.settings });
      })
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const state: PersistedState = {
      liked: [...liked],
      downloads,
      history,
      playlists,
      settings,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [downloads, history, hydrated, liked, playlists, settings]);

  useEffect(() => {
    if (!currentTrack) return;
    const source = downloads[currentTrack.id] ?? currentTrack.audioUrl;
    player.replace(source);
    player.loop = repeat === 'one';
    const artworkUrl = Image.resolveAssetSource(currentTrack.artwork)?.uri;
    player.setActiveForLockScreen(true, {
      title: currentTrack.title,
      artist: currentTrack.artist,
      albumTitle: currentTrack.album,
      artworkUrl,
    });
    if (shouldAutoPlay.current) player.play();
    // Download state must not replace and restart a song that is already playing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId]); // The player source only changes with the selected song.

  useEffect(() => {
    player.loop = repeat === 'one';
  }, [player, repeat]);

  const next = useCallback(() => {
    if (!queue.length) return;
    if (shuffle && queue.length > 1) {
      const choices = queue.filter((id) => id !== currentId);
      const id = choices[Math.floor(Math.random() * choices.length)];
      shouldAutoPlay.current = true;
      setCurrentId(id);
      setHistory((items) => [id, ...items.filter((item) => item !== id)].slice(0, 30));
      return;
    }
    const index = currentId ? queue.indexOf(currentId) : -1;
    if (index < queue.length - 1) {
      const id = queue[index + 1];
      shouldAutoPlay.current = true;
      setCurrentId(id);
      setHistory((items) => [id, ...items.filter((item) => item !== id)].slice(0, 30));
    } else if (repeat === 'all' || settings.autoplay) {
      const id = queue[0];
      shouldAutoPlay.current = true;
      setCurrentId(id);
      setHistory((items) => [id, ...items.filter((item) => item !== id)].slice(0, 30));
    } else {
      player.pause();
    }
  }, [currentId, player, queue, repeat, settings.autoplay, shuffle]);

  useEffect(() => {
    if (status.didJustFinish && !finishedRef.current && repeat !== 'one') {
      finishedRef.current = true;
      next();
    }
    if (!status.didJustFinish) finishedRef.current = false;
  }, [next, repeat, status.didJustFinish]);

  useEffect(() => {
    if (!sleepEndsAt) return;
    const remaining = sleepEndsAt - Date.now();
    if (remaining <= 0) {
      player.pause();
      setSleepEndsAt(null);
      showToast('Sleep timer ended');
      return;
    }
    const timer = setTimeout(() => {
      player.pause();
      setSleepEndsAt(null);
      showToast('Sleep timer ended');
    }, remaining);
    return () => clearTimeout(timer);
  }, [player, showToast, sleepEndsAt]);

  const playTrack = useCallback((trackId: string, contextIds?: string[]) => {
    if (!trackById[trackId]) return;
    if (Platform.OS === 'android' && !notificationRequested.current) {
      notificationRequested.current = true;
      requestNotificationPermissionsAsync().catch(() => undefined);
    }
    if (contextIds?.length) setQueue(contextIds);
    shouldAutoPlay.current = true;
    if (currentId === trackId) {
      player.seekTo(0).then(() => player.play()).catch(() => undefined);
    } else {
      setCurrentId(trackId);
    }
    setHistory((items) => [trackId, ...items.filter((item) => item !== trackId)].slice(0, 30));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }, [currentId, player]);

  const playCollection = useCallback((trackIds: string[], shuffled = false) => {
    if (!trackIds.length) return;
    const validIds = trackIds.filter((id) => trackById[id]);
    setQueue(validIds);
    setShuffle(shuffled);
    const first = shuffled ? validIds[Math.floor(Math.random() * validIds.length)] : validIds[0];
    playTrack(first, validIds);
  }, [playTrack]);

  const togglePlay = useCallback(() => {
    if (!currentId) {
      playTrack(queue[0] ?? tracks[0].id, queue);
      return;
    }
    if (status.playing) player.pause();
    else player.play();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }, [currentId, playTrack, player, queue, status.playing]);

  const previous = useCallback(() => {
    if (status.currentTime > 4) {
      player.seekTo(0).catch(() => undefined);
      return;
    }
    const index = currentId ? queue.indexOf(currentId) : 0;
    const id = queue[index > 0 ? index - 1 : queue.length - 1];
    if (id) playTrack(id, queue);
  }, [currentId, playTrack, player, queue, status.currentTime]);

  const seek = useCallback((seconds: number) => {
    player.seekTo(Math.max(0, Math.min(seconds, status.duration || 0))).catch(() => undefined);
  }, [player, status.duration]);

  const toggleLike = useCallback((trackId: string) => {
    setLiked((existing) => {
      const nextLikes = new Set(existing);
      if (nextLikes.has(trackId)) {
        nextLikes.delete(trackId);
        showToast('Removed from Liked songs');
      } else {
        nextLikes.add(trackId);
        showToast('Added to Liked songs');
      }
      return nextLikes;
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  }, [showToast]);

  const toggleDownload = useCallback(async (trackId: string) => {
    const track = trackById[trackId];
    if (!track) return;
    if (downloads[trackId]) {
      try {
        const existing = new File(downloads[trackId]);
        if (existing.exists) existing.delete();
      } catch {
        // The state can still be cleared if Android already removed the file.
      }
      setDownloads((items) => {
        const updated = { ...items };
        delete updated[trackId];
        return updated;
      });
      showToast('Download removed');
      return;
    }
    setDownloading((items) => new Set(items).add(trackId));
    showToast(`Downloading ${track.title}…`);
    try {
      const folder = new Directory(Paths.document, 'resonate-downloads');
      if (!folder.exists) folder.create({ idempotent: true, intermediates: true });
      const destination = new File(folder, `${trackId}.mp3`);
      const file = await File.downloadFileAsync(track.audioUrl, destination, { idempotent: true });
      setDownloads((items) => ({ ...items, [trackId]: file.uri }));
      showToast('Ready to listen offline');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    } catch {
      showToast('Download failed — check your connection');
    } finally {
      setDownloading((items) => {
        const updated = new Set(items);
        updated.delete(trackId);
        return updated;
      });
    }
  }, [downloads, showToast]);

  const toggleShuffle = useCallback(() => {
    setShuffle((value) => !value);
    Haptics.selectionAsync().catch(() => undefined);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((value) => (value === 'off' ? 'all' : value === 'all' ? 'one' : 'off'));
    Haptics.selectionAsync().catch(() => undefined);
  }, []);

  const setSleepTimer = useCallback((minutes: number | null) => {
    setSleepEndsAt(minutes ? Date.now() + minutes * 60_000 : null);
    showToast(minutes ? `Music will stop in ${minutes} minutes` : 'Sleep timer turned off');
  }, [showToast]);

  const createPlaylist = useCallback((name: string) => {
    const playlist = { id: `playlist-${Date.now()}`, name, trackIds: [], createdAt: Date.now() };
    setPlaylists((items) => [playlist, ...items]);
    showToast(`Created “${name}”`);
    return playlist;
  }, [showToast]);

  const addToPlaylist = useCallback((playlistId: string, trackId: string) => {
    let playlistName = 'playlist';
    setPlaylists((items) => items.map((playlist) => {
      if (playlist.id !== playlistId) return playlist;
      playlistName = playlist.name;
      if (playlist.trackIds.includes(trackId)) return playlist;
      return { ...playlist, trackIds: [...playlist.trackIds, trackId] };
    }));
    showToast(`Added to ${playlistName}`);
  }, [showToast]);

  const addToQueue = useCallback((trackId: string) => {
    if (!trackById[trackId]) return;
    setQueue((items) => [...items.filter((id) => id !== trackId), trackId]);
    showToast('Added to the end of your queue');
  }, [showToast]);

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((items) => items.filter((playlist) => playlist.id !== playlistId));
    showToast('Playlist deleted');
  }, [showToast]);

  const updateSetting = useCallback((key: keyof Settings, value: boolean) => {
    setSettings((current) => ({ ...current, [key]: value }));
  }, []);

  const value: PlayerContextValue = {
    currentTrack,
    isPlaying: status.playing,
    isBuffering: status.isBuffering,
    position: status.currentTime,
    duration: status.duration || currentTrack?.duration || 0,
    queue,
    liked,
    downloads,
    downloading,
    history,
    playlists,
    shuffle,
    repeat,
    sleepEndsAt,
    settings,
    toast,
    playTrack,
    playCollection,
    togglePlay,
    next,
    previous,
    seek,
    toggleLike,
    toggleDownload,
    toggleShuffle,
    cycleRepeat,
    setSleepTimer,
    createPlaylist,
    addToPlaylist,
    addToQueue,
    deletePlaylist,
    updateSetting,
    showToast,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error('usePlayer must be used inside PlayerProvider');
  return value;
}
