import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPlaylistSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/artists", async (req, res) => {
    const artists = await storage.getArtists();
    res.json(artists);
  });

  app.get("/api/artists/:id", async (req, res) => {
    const artist = await storage.getArtist(req.params.id);
    if (!artist) {
      return res.status(404).json({ error: "Artist not found" });
    }
    res.json(artist);
  });

  app.get("/api/artists/:id/songs", async (req, res) => {
    const songs = await storage.getArtistSongs(req.params.id);
    res.json(songs);
  });

  app.get("/api/artists/:id/albums", async (req, res) => {
    const albums = await storage.getArtistAlbums(req.params.id);
    res.json(albums);
  });

  app.get("/api/albums", async (req, res) => {
    const albums = await storage.getAlbums();
    res.json(albums);
  });

  app.get("/api/albums/:id", async (req, res) => {
    const album = await storage.getAlbum(req.params.id);
    if (!album) {
      return res.status(404).json({ error: "Album not found" });
    }
    res.json(album);
  });

  app.get("/api/albums/:id/songs", async (req, res) => {
    const songs = await storage.getAlbumSongs(req.params.id);
    res.json(songs);
  });

  app.get("/api/songs", async (req, res) => {
    const songs = await storage.getSongs();
    res.json(songs);
  });

  app.get("/api/songs/:id", async (req, res) => {
    const song = await storage.getSong(req.params.id);
    if (!song) {
      return res.status(404).json({ error: "Song not found" });
    }
    res.json(song);
  });

  app.get("/api/playlists", async (req, res) => {
    const playlists = await storage.getPlaylists();
    res.json(playlists);
  });

  app.get("/api/playlists/featured", async (req, res) => {
    const playlists = await storage.getFeaturedPlaylists();
    res.json(playlists);
  });

  app.get("/api/playlists/:id", async (req, res) => {
    const playlist = await storage.getPlaylist(req.params.id);
    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }
    res.json(playlist);
  });

  app.get("/api/playlists/:id/songs", async (req, res) => {
    const playlist = await storage.getPlaylist(req.params.id);
    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }
    const songs = await storage.getSongsByIds(playlist.songIds);
    res.json(songs);
  });

  app.post("/api/playlists", async (req, res) => {
    try {
      const data = insertPlaylistSchema.parse(req.body);
      const userId = "user-1";
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }
      const playlist = await storage.createPlaylist(userId, user.username, data);
      res.status(201).json(playlist);
    } catch (error) {
      res.status(400).json({ error: "Invalid playlist data" });
    }
  });

  app.patch("/api/playlists/:id", async (req, res) => {
    const playlist = await storage.updatePlaylist(req.params.id, req.body);
    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }
    res.json(playlist);
  });

  app.post("/api/playlists/:id/songs", async (req, res) => {
    const { songId } = req.body;
    const playlist = await storage.getPlaylist(req.params.id);
    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }
    if (!playlist.songIds.includes(songId)) {
      const updated = await storage.updatePlaylist(req.params.id, {
        songIds: [...playlist.songIds, songId],
      });
      res.json(updated);
    } else {
      res.json(playlist);
    }
  });

  app.delete("/api/playlists/:id/songs/:songId", async (req, res) => {
    const playlist = await storage.getPlaylist(req.params.id);
    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }
    const updated = await storage.updatePlaylist(req.params.id, {
      songIds: playlist.songIds.filter(id => id !== req.params.songId),
    });
    res.json(updated);
  });

  app.post("/api/playlists/:id/follow", async (req, res) => {
    await storage.followPlaylist(req.params.id);
    const playlist = await storage.getPlaylist(req.params.id);
    res.json(playlist);
  });

  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.get("/api/users/:id/playlists", async (req, res) => {
    const playlists = await storage.getUserPlaylists(req.params.id);
    res.json(playlists);
  });

  app.patch("/api/users/:id", async (req, res) => {
    const user = await storage.updateUser(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.get("/api/search", async (req, res) => {
    const queryParam = req.query.query || req.query.q || "";
    const query = Array.isArray(queryParam) ? queryParam[0] : queryParam;
    
    if (!query || typeof query !== "string" || query.trim() === "") {
      return res.json({ songs: [], albums: [], artists: [], playlists: [] });
    }
    
    const results = await storage.search(query.trim());
    res.json(results);
  });

  app.post("/api/subscribe", async (req, res) => {
    const { planId } = req.body;
    const userId = "user-1";
    
    const user = await storage.updateUser(userId, {
      tier: "premium",
      skipsRemaining: Infinity,
    });
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json({ success: true, user });
  });

  return httpServer;
}
