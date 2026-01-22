# SoundWave - Streaming Music Platform

## Overview
SoundWave is a Spotify-inspired streaming music platform with Free and Premium user tiers. The application features a beautiful dark theme UI, music library browsing, playlist management, and simulated audio playback.

## Current State
The MVP is fully functional with:
- Home page with featured playlists, popular artists, and new releases
- Artist pages with songs, albums, and bio
- Album pages with track listings
- Playlist management (create, view, follow)
- Search functionality across songs, albums, artists, and playlists
- Music player with play/pause, skip, shuffle, repeat controls
- Free tier restrictions (ads every 3 songs, 6 skips per hour)
- Premium subscription page with plan selection
- Liked songs collection

## Architecture

### Frontend (client/)
- **Framework**: React with TypeScript
- **Routing**: wouter
- **State Management**: React Context (PlayerContext) + TanStack Query
- **Styling**: Tailwind CSS with custom dark theme
- **UI Components**: shadcn/ui (Radix primitives)

### Backend (server/)
- **Framework**: Express.js
- **Storage**: In-memory (MemStorage class)
- **API**: RESTful endpoints under /api/*

### Shared (shared/)
- **schema.ts**: TypeScript interfaces and Zod schemas

## Key Files
- `client/src/context/PlayerContext.tsx` - Playback state, tier restrictions, queue management
- `client/src/components/MusicPlayer.tsx` - Bottom player bar with all controls
- `client/src/components/AppSidebar.tsx` - Navigation sidebar
- `client/src/pages/` - All page components
- `server/storage.ts` - Data storage with seeded sample data
- `server/routes.ts` - All API endpoints
- `client/src/index.css` - Dark theme color tokens

## API Endpoints
- GET /api/songs - All songs
- GET /api/albums - All albums
- GET /api/albums/:id - Single album
- GET /api/albums/:id/songs - Album tracks
- GET /api/artists - All artists
- GET /api/artists/:id - Single artist
- GET /api/artists/:id/songs - Artist songs
- GET /api/artists/:id/albums - Artist albums
- GET /api/playlists - All playlists
- GET /api/playlists/featured - Featured playlists
- GET /api/playlists/:id - Single playlist
- GET /api/playlists/:id/songs - Playlist songs
- POST /api/playlists - Create playlist
- POST /api/playlists/:id/follow - Follow playlist
- GET /api/search?query=X - Search all content
- GET /api/users/:id/playlists - User playlists
- POST /api/subscribe - Upgrade to premium

## Design System
- Dark theme by default (Spotify-inspired)
- Primary color: Green (#1DB954 equivalent - 141 76% 48%)
- Background: Near black (#121212 equivalent)
- Card backgrounds: Slightly elevated (#181818)
- All colors defined in CSS custom properties in index.css

## User Tiers
- **Free**: Ads every 3 songs, 6 skips per hour, standard quality
- **Premium**: No ads, unlimited skips, high quality audio

## Running the Project
The app runs with `npm run dev` which starts the Express server on port 5000 serving both the API and the Vite-built frontend.
