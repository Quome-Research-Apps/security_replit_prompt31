import { useQuery } from "@tanstack/react-query";
import { MusicCard } from "@/components/MusicCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Album, Artist, Playlist, Song } from "@shared/schema";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

interface Section {
  title: string;
  type: "album" | "artist" | "playlist";
  items: (Album | Artist | Playlist)[];
}

export function Home() {
  const { data: albums = [], isLoading: albumsLoading } = useQuery<Album[]>({
    queryKey: ["/api/albums"],
  });

  const { data: artists = [], isLoading: artistsLoading } = useQuery<Artist[]>({
    queryKey: ["/api/artists"],
  });

  const { data: playlists = [], isLoading: playlistsLoading } = useQuery<Playlist[]>({
    queryKey: ["/api/playlists/featured"],
  });

  const { data: songs = [] } = useQuery<Song[]>({
    queryKey: ["/api/songs"],
  });

  const isLoading = albumsLoading || artistsLoading || playlistsLoading;

  const sections: Section[] = [
    { title: "Featured Playlists", type: "playlist", items: playlists.slice(0, 6) },
    { title: "Popular Artists", type: "artist", items: artists.slice(0, 6) },
    { title: "New Releases", type: "album", items: albums.slice(0, 6) },
    { title: "Made For You", type: "playlist", items: playlists.slice(0, 6) },
  ];

  const getSongsForItem = (item: Album | Artist | Playlist, type: string): Song[] => {
    if (type === "album") {
      return songs.filter(s => s.albumId === item.id);
    }
    if (type === "artist") {
      return songs.filter(s => s.artistId === item.id);
    }
    if (type === "playlist") {
      const playlist = item as Playlist;
      return songs.filter(s => playlist.songIds.includes(s.id));
    }
    return [];
  };

  return (
    <div className="p-6 pb-32 overflow-y-auto h-full scrollbar-thin">
      <h1 className="text-3xl font-bold mb-6" data-testid="text-greeting">
        {getGreeting()}
      </h1>

      {isLoading ? (
        <div className="space-y-8">
          {[1, 2, 3].map((i) => (
            <div key={i}>
              <Skeleton className="h-6 w-48 mb-4" />
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                {[1, 2, 3, 4, 5, 6].map((j) => (
                  <div key={j} className="space-y-3">
                    <Skeleton className="aspect-square w-full rounded-md" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {sections.map((section) => (
            section.items.length > 0 && (
              <section key={section.title} data-testid={`section-${section.title.toLowerCase().replace(/ /g, "-")}`}>
                <h2 className="text-xl font-bold mb-4">{section.title}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                  {section.items.map((item) => (
                    <MusicCard
                      key={item.id}
                      type={section.type}
                      item={item}
                      songs={getSongsForItem(item, section.type)}
                    />
                  ))}
                </div>
              </section>
            )
          ))}
        </div>
      )}
    </div>
  );
}
