import type { 
  User, Artist, Album, Song, Playlist, Genre, InsertPlaylist, SearchResults 
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(username: string, email: string): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getArtists(): Promise<Artist[]>;
  getArtist(id: string): Promise<Artist | undefined>;
  getArtistSongs(artistId: string): Promise<Song[]>;
  getArtistAlbums(artistId: string): Promise<Album[]>;
  
  getAlbums(): Promise<Album[]>;
  getAlbum(id: string): Promise<Album | undefined>;
  getAlbumSongs(albumId: string): Promise<Song[]>;
  
  getSongs(): Promise<Song[]>;
  getSong(id: string): Promise<Song | undefined>;
  getSongsByIds(ids: string[]): Promise<Song[]>;
  
  getPlaylists(): Promise<Playlist[]>;
  getFeaturedPlaylists(): Promise<Playlist[]>;
  getPlaylist(id: string): Promise<Playlist | undefined>;
  getUserPlaylists(userId: string): Promise<Playlist[]>;
  createPlaylist(userId: string, username: string, data: InsertPlaylist): Promise<Playlist>;
  updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined>;
  followPlaylist(playlistId: string): Promise<void>;
  
  search(query: string): Promise<SearchResults>;
}

const coverImages = [
  "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1446057032654-9d8885db76c6?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=300&h=300&fit=crop",
];

const artistImages = [
  "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1529518969858-8baa65152fc8?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1518911710364-17ec553bde5d?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=300&h=300&fit=crop",
];

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private artists: Map<string, Artist>;
  private albums: Map<string, Album>;
  private songs: Map<string, Song>;
  private playlists: Map<string, Playlist>;

  constructor() {
    this.users = new Map();
    this.artists = new Map();
    this.albums = new Map();
    this.songs = new Map();
    this.playlists = new Map();
    
    this.seedData();
  }

  private seedData() {
    const artistsData: Omit<Artist, "id">[] = [
      { name: "Luna Eclipse", imageUrl: artistImages[0], bio: "Electronic music producer known for atmospheric soundscapes and pulsing beats.", monthlyListeners: 2500000, verified: true, genres: ["Electronic", "Pop"] },
      { name: "The Midnight Runners", imageUrl: artistImages[1], bio: "Indie rock band from Brooklyn with a retro-modern sound.", monthlyListeners: 1800000, verified: true, genres: ["Rock", "Indie"] },
      { name: "Sophia Rivers", imageUrl: artistImages[2], bio: "R&B vocalist with smooth vocals and heartfelt lyrics.", monthlyListeners: 3200000, verified: true, genres: ["R&B", "Pop"] },
      { name: "Urban Pulse", imageUrl: artistImages[3], bio: "Hip-hop collective pushing boundaries with innovative production.", monthlyListeners: 4100000, verified: true, genres: ["Hip-Hop", "R&B"] },
      { name: "Classical Dreams", imageUrl: artistImages[4], bio: "Modern classical ensemble blending traditional and contemporary.", monthlyListeners: 900000, verified: false, genres: ["Classical"] },
      { name: "Desert Sun", imageUrl: artistImages[5], bio: "Country-folk duo telling stories of the American heartland.", monthlyListeners: 1500000, verified: true, genres: ["Country", "Folk"] },
    ];

    artistsData.forEach((artist, i) => {
      const id = `artist-${i + 1}`;
      this.artists.set(id, { ...artist, id });
    });

    const albumsData: { artistIndex: number; title: string; genre: Genre; year: number; coverIndex: number }[] = [
      { artistIndex: 0, title: "Neon Nights", genre: "Electronic", year: 2024, coverIndex: 0 },
      { artistIndex: 0, title: "Digital Dreams", genre: "Electronic", year: 2023, coverIndex: 1 },
      { artistIndex: 1, title: "Sunset Boulevard", genre: "Rock", year: 2024, coverIndex: 2 },
      { artistIndex: 1, title: "City Lights", genre: "Indie", year: 2022, coverIndex: 3 },
      { artistIndex: 2, title: "Velvet Skies", genre: "R&B", year: 2024, coverIndex: 4 },
      { artistIndex: 2, title: "Golden Hour", genre: "Pop", year: 2023, coverIndex: 5 },
      { artistIndex: 3, title: "Street Symphony", genre: "Hip-Hop", year: 2024, coverIndex: 6 },
      { artistIndex: 4, title: "Moonlit Sonatas", genre: "Classical", year: 2024, coverIndex: 7 },
      { artistIndex: 5, title: "Open Roads", genre: "Country", year: 2023, coverIndex: 0 },
    ];

    albumsData.forEach((album, i) => {
      const id = `album-${i + 1}`;
      const artist = this.artists.get(`artist-${album.artistIndex + 1}`)!;
      this.albums.set(id, {
        id,
        title: album.title,
        artistId: artist.id,
        artistName: artist.name,
        coverUrl: coverImages[album.coverIndex],
        releaseYear: album.year,
        genre: album.genre,
        trackCount: 0,
      });
    });

    const songsData: { albumIndex: number; title: string; trackNumber: number; duration: number; playCount: number }[] = [
      { albumIndex: 0, title: "Electric Dreams", trackNumber: 1, duration: 234, playCount: 5200000 },
      { albumIndex: 0, title: "Midnight Pulse", trackNumber: 2, duration: 198, playCount: 4800000 },
      { albumIndex: 0, title: "Neon Lights", trackNumber: 3, duration: 245, playCount: 3900000 },
      { albumIndex: 0, title: "Synthwave Paradise", trackNumber: 4, duration: 312, playCount: 2100000 },
      { albumIndex: 1, title: "Binary Stars", trackNumber: 1, duration: 267, playCount: 1800000 },
      { albumIndex: 1, title: "Cloud Nine", trackNumber: 2, duration: 223, playCount: 1500000 },
      { albumIndex: 2, title: "Boulevard Dreams", trackNumber: 1, duration: 256, playCount: 3400000 },
      { albumIndex: 2, title: "Midnight Drive", trackNumber: 2, duration: 289, playCount: 2900000 },
      { albumIndex: 2, title: "Summer Nights", trackNumber: 3, duration: 234, playCount: 2400000 },
      { albumIndex: 3, title: "City Glow", trackNumber: 1, duration: 278, playCount: 1900000 },
      { albumIndex: 3, title: "Neon Streets", trackNumber: 2, duration: 245, playCount: 1600000 },
      { albumIndex: 4, title: "Velvet Touch", trackNumber: 1, duration: 234, playCount: 4500000 },
      { albumIndex: 4, title: "Midnight Whispers", trackNumber: 2, duration: 298, playCount: 3800000 },
      { albumIndex: 4, title: "Silk and Satin", trackNumber: 3, duration: 267, playCount: 2900000 },
      { albumIndex: 5, title: "Golden Sunset", trackNumber: 1, duration: 245, playCount: 3200000 },
      { albumIndex: 5, title: "Summer Love", trackNumber: 2, duration: 223, playCount: 2800000 },
      { albumIndex: 6, title: "Street Life", trackNumber: 1, duration: 256, playCount: 5600000 },
      { albumIndex: 6, title: "Urban Dreams", trackNumber: 2, duration: 289, playCount: 4900000 },
      { albumIndex: 6, title: "City Anthem", trackNumber: 3, duration: 312, playCount: 4200000 },
      { albumIndex: 6, title: "Night Rider", trackNumber: 4, duration: 234, playCount: 3800000 },
      { albumIndex: 7, title: "Moonlight Sonata Reimagined", trackNumber: 1, duration: 456, playCount: 890000 },
      { albumIndex: 7, title: "Nocturne in Blue", trackNumber: 2, duration: 389, playCount: 720000 },
      { albumIndex: 8, title: "Open Highway", trackNumber: 1, duration: 234, playCount: 1400000 },
      { albumIndex: 8, title: "Dusty Roads", trackNumber: 2, duration: 256, playCount: 1200000 },
      { albumIndex: 8, title: "Country Sunrise", trackNumber: 3, duration: 278, playCount: 980000 },
    ];

    songsData.forEach((song, i) => {
      const id = `song-${i + 1}`;
      const album = this.albums.get(`album-${song.albumIndex + 1}`)!;
      this.songs.set(id, {
        id,
        title: song.title,
        artistId: album.artistId,
        artistName: album.artistName,
        albumId: album.id,
        albumTitle: album.title,
        coverUrl: album.coverUrl,
        duration: song.duration,
        audioUrl: "",
        genre: album.genre,
        playCount: song.playCount,
        trackNumber: song.trackNumber,
      });
    });

    this.albums.forEach((album) => {
      const trackCount = Array.from(this.songs.values()).filter(s => s.albumId === album.id).length;
      this.albums.set(album.id, { ...album, trackCount });
    });

    const playlistsData: Omit<Playlist, "id" | "createdAt">[] = [
      { 
        name: "Today's Top Hits", 
        description: "The biggest songs right now, updated every day.", 
        coverUrl: coverImages[0], 
        ownerId: "soundwave", 
        ownerName: "SoundWave",
        isPublic: true, 
        songIds: ["song-1", "song-12", "song-17", "song-7", "song-15"], 
        followerCount: 32500000 
      },
      { 
        name: "Chill Vibes", 
        description: "Relax and unwind with these smooth tracks.", 
        coverUrl: coverImages[4], 
        ownerId: "soundwave", 
        ownerName: "SoundWave",
        isPublic: true, 
        songIds: ["song-13", "song-21", "song-22", "song-5", "song-6"], 
        followerCount: 18900000 
      },
      { 
        name: "Workout Energy", 
        description: "Power up your workout with high-energy tracks.", 
        coverUrl: coverImages[6], 
        ownerId: "soundwave", 
        ownerName: "SoundWave",
        isPublic: true, 
        songIds: ["song-17", "song-18", "song-19", "song-20", "song-1", "song-2"], 
        followerCount: 15600000 
      },
      { 
        name: "Late Night Drive", 
        description: "Perfect soundtrack for midnight cruising.", 
        coverUrl: coverImages[3], 
        ownerId: "soundwave", 
        ownerName: "SoundWave",
        isPublic: true, 
        songIds: ["song-8", "song-10", "song-11", "song-3", "song-4"], 
        followerCount: 12400000 
      },
      { 
        name: "Acoustic Sessions", 
        description: "Stripped back and beautiful acoustic versions.", 
        coverUrl: coverImages[5], 
        ownerId: "soundwave", 
        ownerName: "SoundWave",
        isPublic: true, 
        songIds: ["song-23", "song-24", "song-25", "song-14", "song-16"], 
        followerCount: 8700000 
      },
    ];

    playlistsData.forEach((playlist, i) => {
      const id = `playlist-${i + 1}`;
      this.playlists.set(id, { 
        ...playlist, 
        id,
        createdAt: new Date().toISOString(),
      });
    });

    const defaultUser: User = {
      id: "user-1",
      username: "musiclover",
      email: "user@example.com",
      avatarUrl: "",
      tier: "free",
      skipsRemaining: 6,
      lastSkipReset: new Date().toISOString(),
      followedPlaylistIds: ["playlist-1", "playlist-2"],
      likedSongIds: ["song-1", "song-12", "song-17"],
      followedArtistIds: ["artist-1", "artist-3"],
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(username: string, email: string): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      username,
      email,
      avatarUrl: "",
      tier: "free",
      skipsRemaining: 6,
      lastSkipReset: new Date().toISOString(),
      followedPlaylistIds: [],
      likedSongIds: [],
      followedArtistIds: [],
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async getArtists(): Promise<Artist[]> {
    return Array.from(this.artists.values());
  }

  async getArtist(id: string): Promise<Artist | undefined> {
    return this.artists.get(id);
  }

  async getArtistSongs(artistId: string): Promise<Song[]> {
    return Array.from(this.songs.values())
      .filter(s => s.artistId === artistId)
      .sort((a, b) => b.playCount - a.playCount);
  }

  async getArtistAlbums(artistId: string): Promise<Album[]> {
    return Array.from(this.albums.values())
      .filter(a => a.artistId === artistId)
      .sort((a, b) => b.releaseYear - a.releaseYear);
  }

  async getAlbums(): Promise<Album[]> {
    return Array.from(this.albums.values())
      .sort((a, b) => b.releaseYear - a.releaseYear);
  }

  async getAlbum(id: string): Promise<Album | undefined> {
    return this.albums.get(id);
  }

  async getAlbumSongs(albumId: string): Promise<Song[]> {
    return Array.from(this.songs.values())
      .filter(s => s.albumId === albumId)
      .sort((a, b) => a.trackNumber - b.trackNumber);
  }

  async getSongs(): Promise<Song[]> {
    return Array.from(this.songs.values());
  }

  async getSong(id: string): Promise<Song | undefined> {
    return this.songs.get(id);
  }

  async getSongsByIds(ids: string[]): Promise<Song[]> {
    return ids.map(id => this.songs.get(id)).filter((s): s is Song => !!s);
  }

  async getPlaylists(): Promise<Playlist[]> {
    return Array.from(this.playlists.values());
  }

  async getFeaturedPlaylists(): Promise<Playlist[]> {
    return Array.from(this.playlists.values())
      .filter(p => p.ownerId === "soundwave")
      .sort((a, b) => b.followerCount - a.followerCount);
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    return this.playlists.get(id);
  }

  async getUserPlaylists(userId: string): Promise<Playlist[]> {
    return Array.from(this.playlists.values())
      .filter(p => p.ownerId === userId || (this.users.get(userId)?.followedPlaylistIds.includes(p.id)));
  }

  async createPlaylist(userId: string, username: string, data: InsertPlaylist): Promise<Playlist> {
    const id = randomUUID();
    const playlist: Playlist = {
      id,
      name: data.name,
      description: data.description || "",
      coverUrl: "",
      ownerId: userId,
      ownerName: username,
      isPublic: data.isPublic,
      songIds: data.songIds || [],
      followerCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.playlists.set(id, playlist);
    return playlist;
  }

  async updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined> {
    const playlist = this.playlists.get(id);
    if (!playlist) return undefined;
    const updated = { ...playlist, ...updates };
    this.playlists.set(id, updated);
    return updated;
  }

  async followPlaylist(playlistId: string): Promise<void> {
    const playlist = this.playlists.get(playlistId);
    if (playlist) {
      this.playlists.set(playlistId, {
        ...playlist,
        followerCount: playlist.followerCount + 1,
      });
    }
  }

  async search(query: string): Promise<SearchResults> {
    const q = query.toLowerCase();
    
    const songs = Array.from(this.songs.values())
      .filter(s => 
        s.title.toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q) ||
        s.albumTitle.toLowerCase().includes(q)
      );

    const albums = Array.from(this.albums.values())
      .filter(a => 
        a.title.toLowerCase().includes(q) ||
        a.artistName.toLowerCase().includes(q)
      );

    const artists = Array.from(this.artists.values())
      .filter(a => a.name.toLowerCase().includes(q));

    const playlists = Array.from(this.playlists.values())
      .filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );

    return { songs, albums, artists, playlists };
  }
}

export const storage = new MemStorage();
