import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Song, PlaybackState, User } from "@shared/schema";

interface PlayerContextType {
  playbackState: PlaybackState;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  skipNext: () => boolean;
  skipPrevious: () => void;
  setProgress: (progress: number) => void;
  setVolume: (volume: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (song: Song) => void;
  dismissAd: () => void;
  likeSong: (songId: string) => void;
  unlikeSong: (songId: string) => void;
  isLiked: (songId: string) => boolean;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

const SKIPS_PER_HOUR = 6;
const AD_FREQUENCY = 3;

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    currentSong: null,
    queue: [],
    isPlaying: false,
    progress: 0,
    volume: 0.7,
    shuffle: false,
    repeat: "off",
    showingAd: false,
  });

  const [currentUser, setCurrentUser] = useState<User | null>({
    id: "user-1",
    username: "musiclover",
    email: "user@example.com",
    avatarUrl: "",
    tier: "free",
    skipsRemaining: SKIPS_PER_HOUR,
    lastSkipReset: new Date().toISOString(),
    followedPlaylistIds: [],
    likedSongIds: [],
    followedArtistIds: [],
  });

  const [songsPlayedSinceAd, setSongsPlayedSinceAd] = useState(0);

  const playSong = useCallback((song: Song, queue: Song[] = []) => {
    const shouldShowAd = currentUser?.tier === "free" && songsPlayedSinceAd >= AD_FREQUENCY;
    
    if (shouldShowAd) {
      setPlaybackState(prev => ({
        ...prev,
        showingAd: true,
        currentSong: song,
        queue: queue.filter(s => s.id !== song.id),
        isPlaying: false,
        progress: 0,
      }));
      setSongsPlayedSinceAd(0);
    } else {
      setPlaybackState(prev => ({
        ...prev,
        currentSong: song,
        queue: queue.filter(s => s.id !== song.id),
        isPlaying: true,
        progress: 0,
        showingAd: false,
      }));
      setSongsPlayedSinceAd(prev => prev + 1);
    }
  }, [currentUser?.tier, songsPlayedSinceAd]);

  const togglePlay = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      isPlaying: !prev.isPlaying,
    }));
  }, []);

  const skipNext = useCallback((): boolean => {
    if (currentUser?.tier === "free" && currentUser.skipsRemaining <= 0) {
      return false;
    }

    if (currentUser?.tier === "free") {
      setCurrentUser(prev => prev ? {
        ...prev,
        skipsRemaining: prev.skipsRemaining - 1,
      } : null);
    }

    setPlaybackState(prev => {
      if (prev.queue.length === 0) {
        if (prev.repeat === "one" && prev.currentSong) {
          return { ...prev, progress: 0, isPlaying: true };
        }
        if (prev.repeat === "all" && prev.currentSong) {
          return { ...prev, progress: 0, isPlaying: true };
        }
        return { ...prev, isPlaying: false, progress: 0 };
      }

      let nextIndex = 0;
      if (prev.shuffle) {
        nextIndex = Math.floor(Math.random() * prev.queue.length);
      }

      const nextSong = prev.queue[nextIndex];
      const newQueue = [...prev.queue];
      newQueue.splice(nextIndex, 1);

      if (prev.repeat === "all" && prev.currentSong) {
        newQueue.push(prev.currentSong);
      }

      return {
        ...prev,
        currentSong: nextSong,
        queue: newQueue,
        progress: 0,
        isPlaying: true,
      };
    });

    return true;
  }, [currentUser]);

  const skipPrevious = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      progress: 0,
    }));
  }, []);

  const setProgress = useCallback((progress: number) => {
    setPlaybackState(prev => ({
      ...prev,
      progress,
    }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setPlaybackState(prev => ({
      ...prev,
      volume,
    }));
  }, []);

  const toggleShuffle = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      shuffle: !prev.shuffle,
    }));
  }, []);

  const toggleRepeat = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      repeat: prev.repeat === "off" ? "all" : prev.repeat === "all" ? "one" : "off",
    }));
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setPlaybackState(prev => ({
      ...prev,
      queue: [...prev.queue, song],
    }));
  }, []);

  const dismissAd = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      showingAd: false,
      isPlaying: true,
    }));
  }, []);

  const likeSong = useCallback((songId: string) => {
    setCurrentUser(prev => prev ? {
      ...prev,
      likedSongIds: [...prev.likedSongIds, songId],
    } : null);
  }, []);

  const unlikeSong = useCallback((songId: string) => {
    setCurrentUser(prev => prev ? {
      ...prev,
      likedSongIds: prev.likedSongIds.filter(id => id !== songId),
    } : null);
  }, []);

  const isLiked = useCallback((songId: string): boolean => {
    return currentUser?.likedSongIds.includes(songId) ?? false;
  }, [currentUser?.likedSongIds]);

  return (
    <PlayerContext.Provider value={{
      playbackState,
      currentUser,
      setCurrentUser,
      playSong,
      togglePlay,
      skipNext,
      skipPrevious,
      setProgress,
      setVolume,
      toggleShuffle,
      toggleRepeat,
      addToQueue,
      dismissAd,
      likeSong,
      unlikeSong,
      isLiked,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used within PlayerProvider");
  }
  return context;
}
