import { useQuery } from "@tanstack/react-query";
import { Play, Shuffle, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlayer } from "@/context/PlayerContext";
import type { Song } from "@shared/schema";

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours} hr ${mins} min`;
  }
  return `${mins} min`;
}

export function LikedSongs() {
  const { playSong, currentUser } = usePlayer();

  const { data: allSongs = [], isLoading } = useQuery<Song[]>({
    queryKey: ["/api/songs"],
  });

  const likedSongs = allSongs.filter(song => 
    currentUser?.likedSongIds.includes(song.id)
  );

  const totalDuration = likedSongs.reduce((acc, song) => acc + song.duration, 0);

  const handlePlayAll = () => {
    if (likedSongs.length > 0) {
      playSong(likedSongs[0], likedSongs);
    }
  };

  const handleShuffle = () => {
    if (likedSongs.length > 0) {
      const shuffled = [...likedSongs].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    }
  };

  return (
    <div className="pb-32 overflow-y-auto h-full scrollbar-thin">
      <div 
        className="flex gap-6 p-6 pb-8"
        style={{
          background: `linear-gradient(135deg, hsl(280, 65%, 25%) 0%, hsl(var(--background)) 100%)`,
        }}
      >
        <div className="w-56 h-56 rounded-md bg-gradient-to-br from-indigo-600 to-purple-500 shadow-2xl flex-shrink-0 flex items-center justify-center">
          <Heart className="w-24 h-24 text-white fill-white" />
        </div>
        <div className="flex flex-col justify-end">
          <span className="text-sm font-medium mb-2">Playlist</span>
          <h1 className="text-4xl font-bold mb-4" data-testid="text-liked-songs-title">
            Liked Songs
          </h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{currentUser?.username}</span>
            <span>•</span>
            <span>
              {likedSongs.length} songs, {formatDuration(totalDuration)}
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
            disabled={likedSongs.length === 0}
            data-testid="button-play-liked"
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="rounded-full"
            onClick={handleShuffle}
            disabled={likedSongs.length === 0}
            data-testid="button-shuffle-liked"
          >
            <Shuffle className="w-5 h-5 mr-2" />
            Shuffle
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : likedSongs.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Songs you like will appear here</h2>
            <p className="text-muted-foreground">
              Save songs by tapping the heart icon
            </p>
          </div>
        ) : (
          <div>
            <SongRowHeader />
            {likedSongs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                allSongs={likedSongs}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
