import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Play, Shuffle, Heart, MoreHorizontal, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { MusicCard } from "@/components/MusicCard";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlayer } from "@/context/PlayerContext";
import type { Artist as ArtistType, Song, Album } from "@shared/schema";

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

export function Artist() {
  const { id } = useParams<{ id: string }>();
  const { playSong } = usePlayer();

  const { data: artist, isLoading: artistLoading } = useQuery<ArtistType>({
    queryKey: ["/api/artists", id],
  });

  const { data: songs = [], isLoading: songsLoading } = useQuery<Song[]>({
    queryKey: ["/api/artists", id, "songs"],
  });

  const { data: albums = [], isLoading: albumsLoading } = useQuery<Album[]>({
    queryKey: ["/api/artists", id, "albums"],
  });

  const isLoading = artistLoading || songsLoading || albumsLoading;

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
        <div className="relative h-80 bg-gradient-to-b from-muted to-background">
          <div className="absolute bottom-6 left-6 flex items-end gap-6">
            <Skeleton className="w-48 h-48 rounded-full" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-12 w-64" />
              <Skeleton className="h-4 w-40" />
            </div>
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

  if (!artist) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Artist not found</p>
      </div>
    );
  }

  return (
    <div className="pb-32 overflow-y-auto h-full scrollbar-thin">
      <div 
        className="relative h-80 bg-gradient-to-b from-primary/30 to-background"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), hsl(var(--background))), url(${artist.imageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute bottom-6 left-6 flex items-end gap-6">
          <img
            src={artist.imageUrl}
            alt={artist.name}
            className="w-48 h-48 rounded-full object-cover shadow-2xl"
            data-testid="img-artist-avatar"
          />
          <div className="text-white">
            {artist.verified && (
              <div className="flex items-center gap-1 mb-2">
                <CheckCircle className="w-5 h-5 text-primary fill-primary" />
                <span className="text-sm font-medium">Verified Artist</span>
              </div>
            )}
            <h1 className="text-5xl font-bold mb-2" data-testid="text-artist-name">
              {artist.name}
            </h1>
            <p className="text-lg opacity-90">
              {formatNumber(artist.monthlyListeners)} monthly listeners
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-4 mb-8">
          <Button
            size="lg"
            className="rounded-full w-14 h-14"
            onClick={handlePlayAll}
            data-testid="button-play-all"
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="rounded-full"
            onClick={handleShuffle}
            data-testid="button-shuffle-all"
          >
            <Shuffle className="w-5 h-5 mr-2" />
            Shuffle
          </Button>
          <Button variant="ghost" size="icon" data-testid="button-follow-artist">
            <Heart className="w-6 h-6" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="w-6 h-6" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {artist.genres.map((genre) => (
            <Badge key={genre} variant="secondary">
              {genre}
            </Badge>
          ))}
        </div>

        <section className="mb-8">
          <h2 className="text-xl font-bold mb-4">Popular</h2>
          <SongRowHeader showAlbum />
          {songs.slice(0, 5).map((song, index) => (
            <SongRow
              key={song.id}
              song={song}
              index={index}
              allSongs={songs}
              showAlbum
            />
          ))}
        </section>

        {albums.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4">Discography</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {albums.map((album) => (
                <MusicCard
                  key={album.id}
                  type="album"
                  item={album}
                  songs={songs.filter(s => s.albumId === album.id)}
                />
              ))}
            </div>
          </section>
        )}

        {artist.bio && (
          <section>
            <h2 className="text-xl font-bold mb-4">About</h2>
            <div className="bg-card rounded-md p-6 max-w-2xl">
              <p className="text-muted-foreground leading-relaxed">
                {artist.bio}
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
