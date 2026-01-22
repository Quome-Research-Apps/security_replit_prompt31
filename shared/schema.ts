import { z } from "zod";

export const genres = [
  "Pop", "Rock", "Hip-Hop", "R&B", "Jazz", "Classical", 
  "Electronic", "Country", "Latin", "Indie", "Metal", "Folk"
] as const;

export type Genre = typeof genres[number];

export interface Artist {
  id: string;
  name: string;
  imageUrl: string;
  bio: string;
  monthlyListeners: number;
  verified: boolean;
  genres: Genre[];
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  coverUrl: string;
  releaseYear: number;
  genre: Genre;
  trackCount: number;
}

export interface Song {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  coverUrl: string;
  duration: number;
  audioUrl: string;
  genre: Genre;
  playCount: number;
  trackNumber: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  ownerId: string;
  ownerName: string;
  isPublic: boolean;
  songIds: string[];
  followerCount: number;
  createdAt: string;
}

export type UserTier = "free" | "premium";

export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
  tier: UserTier;
  skipsRemaining: number;
  lastSkipReset: string;
  followedPlaylistIds: string[];
  likedSongIds: string[];
  followedArtistIds: string[];
}

export interface PlaybackState {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  progress: number;
  volume: number;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  showingAd: boolean;
}

export const insertPlaylistSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(true),
  songIds: z.array(z.string()).default([]),
});

export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;

export const insertUserSchema = z.object({
  username: z.string().min(3).max(30),
  email: z.string().email(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;

export interface SearchResults {
  songs: Song[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
}
