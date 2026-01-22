import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Play, Shuffle, Heart, MoreHorizontal, Pencil, Globe, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { usePlayer } from "@/context/PlayerContext";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Playlist as PlaylistType, Song } from "@shared/schema";

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours} hr ${mins} min`;
  }
  return `${mins} min`;
}

export function Playlist() {
  const { id } = useParams<{ id: string }>();
  const { playSong, currentUser } = usePlayer();

  const { data: playlist, isLoading: playlistLoading } = useQuery<PlaylistType>({
    queryKey: ["/api/playlists", id],
  });

  const { data: songs = [], isLoading: songsLoading } = useQuery<Song[]>({
    queryKey: ["/api/playlists", id, "songs"],
  });

  const followMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/playlists/${id}/follow`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/playlists", id] });
    },
  });

  const isLoading = playlistLoading || songsLoading;
  const totalDuration = songs.reduce((acc, song) => acc + song.duration, 0);
  const isOwner = playlist?.ownerId === currentUser?.id;

  const handlePlayAll = () => {
    if (songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  const handleShuffle = () => {
    if (songs.length > 0) {
      const shuffled = [...songs].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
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
            <Skeleton className="h-4 w-full max-w-md" />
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

  if (!playlist) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Playlist not found</p>
      </div>
    );
  }

  return (
    <div className="pb-32 overflow-y-auto h-full scrollbar-thin">
      <div 
        className="flex gap-6 p-6 pb-8"
        style={{
          background: `linear-gradient(to bottom, hsl(var(--primary) / 0.15), hsl(var(--background)))`,
        }}
      >
        {playlist.coverUrl ? (
          <img
            src={playlist.coverUrl}
            alt={playlist.name}
            className="w-56 h-56 rounded-md object-cover shadow-2xl flex-shrink-0"
            data-testid="img-playlist-cover"
          />
        ) : (
          <div className="w-56 h-56 rounded-md bg-gradient-to-br from-primary/40 to-primary/10 shadow-2xl flex-shrink-0 flex items-center justify-center">
            <span className="text-6xl font-bold text-primary/60">
              {playlist.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <div className="flex flex-col justify-end flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium">Playlist</span>
            {playlist.isPublic ? (
              <Badge variant="secondary" className="gap-1">
                <Globe className="w-3 h-3" />
                Public
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <Lock className="w-3 h-3" />
                Private
              </Badge>
            )}
          </div>
          <h1 className="text-4xl font-bold mb-3 truncate" data-testid="text-playlist-name">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="text-muted-foreground mb-3 line-clamp-2">
              {playlist.description}
            </p>
          )}
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">{playlist.ownerName}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">
              {playlist.followerCount.toLocaleString()} followers
            </span>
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
            disabled={songs.length === 0}
            data-testid="button-play-playlist"
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="rounded-full"
            onClick={handleShuffle}
            disabled={songs.length === 0}
            data-testid="button-shuffle-playlist"
          >
            <Shuffle className="w-5 h-5 mr-2" />
            Shuffle
          </Button>
          {!isOwner && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => followMutation.mutate()}
              data-testid="button-follow-playlist"
            >
              <Heart className="w-6 h-6" />
            </Button>
          )}
          {isOwner && (
            <Button variant="ghost" size="icon" data-testid="button-edit-playlist">
              <Pencil className="w-5 h-5" />
            </Button>
          )}
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="w-6 h-6" />
          </Button>
        </div>

        {songs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg mb-2">
              This playlist is empty
            </p>
            <p className="text-muted-foreground text-sm">
              Start adding songs to enjoy your playlist
            </p>
          </div>
        ) : (
          <div>
            <SongRowHeader />
            {songs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                allSongs={songs}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
