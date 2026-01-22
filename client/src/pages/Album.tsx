import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Play, Heart, MoreHorizontal, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlayer } from "@/context/PlayerContext";
import type { Album as AlbumType, Song } from "@shared/schema";

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours} hr ${mins} min`;
  }
  return `${mins} min`;
}

export function Album() {
  const { id } = useParams<{ id: string }>();
  const { playSong } = usePlayer();

  const { data: album, isLoading: albumLoading } = useQuery<AlbumType>({
    queryKey: ["/api/albums", id],
  });

  const { data: songs = [], isLoading: songsLoading } = useQuery<Song[]>({
    queryKey: ["/api/albums", id, "songs"],
  });

  const isLoading = albumLoading || songsLoading;
  const totalDuration = songs.reduce((acc, song) => acc + song.duration, 0);

  const handlePlayAll = () => {
    if (songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  if (isLoading) {
    return (
      <div className="pb-32 overflow-y-auto h-full scrollbar-thin">
        <div className="flex gap-6 p-6 bg-gradient-to-b from-muted/50 to-background">
          <Skeleton className="w-56 h-56 rounded-md flex-shrink-0" />
          <div className="flex flex-col justify-end space-y-3">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Album not found</p>
      </div>
    );
  }

  return (
    <div className="pb-32 overflow-y-auto h-full scrollbar-thin">
      <div 
        className="flex gap-6 p-6 pb-8"
        style={{
          background: `linear-gradient(to bottom, hsl(var(--muted) / 0.5), hsl(var(--background)))`,
        }}
      >
        <img
          src={album.coverUrl}
          alt={album.title}
          className="w-56 h-56 rounded-md object-cover shadow-2xl flex-shrink-0"
          data-testid="img-album-cover"
        />
        <div className="flex flex-col justify-end">
          <span className="text-sm font-medium mb-2">Album</span>
          <h1 className="text-4xl font-bold mb-4" data-testid="text-album-title">
            {album.title}
          </h1>
          <div className="flex items-center gap-2 text-sm">
            <Link
              href={`/artist/${album.artistId}`}
              className="font-semibold hover:underline"
              data-testid="link-album-artist"
            >
              {album.artistName}
            </Link>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">{album.releaseYear}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">
              {songs.length} songs, {formatDuration(totalDuration)}
            </span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <Button
            size="lg"
            className="rounded-full w-14 h-14"
            onClick={handlePlayAll}
            data-testid="button-play-album"
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </Button>
          <Button variant="ghost" size="icon" data-testid="button-like-album">
            <Heart className="w-6 h-6" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="w-6 h-6" />
          </Button>
        </div>

        <div>
          <SongRowHeader showAlbum={false} />
          {songs.map((song, index) => (
            <SongRow
              key={song.id}
              song={song}
              index={index}
              allSongs={songs}
              showAlbum={false}
              showCover={false}
            />
          ))}
        </div>

        <div className="mt-8 text-sm text-muted-foreground">
          <p>{album.releaseYear} • {album.genre}</p>
        </div>
      </div>
    </div>
  );
}
