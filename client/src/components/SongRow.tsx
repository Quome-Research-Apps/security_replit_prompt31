import { Play, Pause, MoreHorizontal, Heart, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePlayer } from "@/context/PlayerContext";
import type { Song } from "@shared/schema";
import { Link } from "wouter";

interface SongRowProps {
  song: Song;
  index: number;
  allSongs?: Song[];
  showAlbum?: boolean;
  showCover?: boolean;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function SongRow({ song, index, allSongs = [], showAlbum = true, showCover = true }: SongRowProps) {
  const { playbackState, playSong, togglePlay, addToQueue, likeSong, unlikeSong, isLiked } = usePlayer();
  const isCurrentSong = playbackState.currentSong?.id === song.id;
  const isPlaying = isCurrentSong && playbackState.isPlaying;

  const handlePlay = () => {
    if (isCurrentSong) {
      togglePlay();
    } else {
      playSong(song, allSongs);
    }
  };

  const handleLikeToggle = () => {
    if (isLiked(song.id)) {
      unlikeSong(song.id);
    } else {
      likeSong(song.id);
    }
  };

  return (
    <div
      className={`group grid gap-4 px-4 py-2 rounded-md hover-elevate cursor-pointer ${
        isCurrentSong ? "bg-muted/50" : ""
      }`}
      style={{
        gridTemplateColumns: showCover
          ? showAlbum
            ? "16px 1fr 1fr 40px 80px 40px"
            : "16px 1fr 40px 80px 40px"
          : showAlbum
            ? "16px 1fr 1fr 40px 80px 40px"
            : "16px 1fr 40px 80px 40px",
      }}
      onClick={handlePlay}
      data-testid={`song-row-${song.id}`}
    >
      <div className="flex items-center justify-center">
        <span
          className={`text-sm group-hover:hidden ${
            isCurrentSong ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {index + 1}
        </span>
        <button
          className="hidden group-hover:flex items-center justify-center text-foreground"
          data-testid={`button-play-${song.id}`}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-3 min-w-0">
        {showCover && (
          <img
            src={song.coverUrl}
            alt={song.albumTitle}
            className="w-10 h-10 rounded object-cover"
          />
        )}
        <div className="min-w-0">
          <p
            className={`text-sm font-medium truncate ${
              isCurrentSong ? "text-primary" : ""
            }`}
            data-testid={`text-song-title-${song.id}`}
          >
            {song.title}
          </p>
          <Link
            href={`/artist/${song.artistId}`}
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-muted-foreground hover:underline hover:text-foreground truncate block"
          >
            {song.artistName}
          </Link>
        </div>
      </div>

      {showAlbum && (
        <div className="flex items-center min-w-0">
          <Link
            href={`/album/${song.albumId}`}
            onClick={(e) => e.stopPropagation()}
            className="text-sm text-muted-foreground hover:underline hover:text-foreground truncate"
          >
            {song.albumTitle}
          </Link>
        </div>
      )}

      <div className="flex items-center justify-center">
        <Button
          variant="ghost"
          size="icon"
          className={`opacity-0 group-hover:opacity-100 ${
            isLiked(song.id) ? "text-primary opacity-100" : "text-muted-foreground"
          }`}
          onClick={(e) => {
            e.stopPropagation();
            handleLikeToggle();
          }}
          data-testid={`button-like-${song.id}`}
        >
          <Heart className={`w-4 h-4 ${isLiked(song.id) ? "fill-current" : ""}`} />
        </Button>
      </div>

      <div className="flex items-center text-muted-foreground text-sm">
        {formatDuration(song.duration)}
      </div>

      <div className="flex items-center justify-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 text-muted-foreground"
              data-testid={`button-more-${song.id}`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                addToQueue(song);
              }}
              data-testid={`menu-add-to-queue-${song.id}`}
            >
              Add to queue
            </DropdownMenuItem>
            <DropdownMenuItem data-testid={`menu-add-to-playlist-${song.id}`}>
              Add to playlist
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/artist/${song.artistId}`}>Go to artist</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/album/${song.albumId}`}>Go to album</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function SongRowHeader({ showAlbum = true }: { showAlbum?: boolean }) {
  return (
    <div
      className="grid gap-4 px-4 py-2 border-b border-border text-muted-foreground text-xs font-medium uppercase tracking-wider"
      style={{
        gridTemplateColumns: showAlbum
          ? "16px 1fr 1fr 40px 80px 40px"
          : "16px 1fr 40px 80px 40px",
      }}
    >
      <div className="text-center">#</div>
      <div>Title</div>
      {showAlbum && <div>Album</div>}
      <div />
      <div className="flex items-center justify-center">
        <Clock3 className="w-4 h-4" />
      </div>
      <div />
    </div>
  );
}
