import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { MusicCard } from "@/components/MusicCard";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import type { SearchResults, Song, Genre } from "@shared/schema";
import { genres } from "@shared/schema";

const genreColors: Record<Genre, string> = {
  Pop: "from-pink-500 to-rose-600",
  Rock: "from-red-600 to-orange-700",
  "Hip-Hop": "from-purple-600 to-violet-700",
  "R&B": "from-blue-500 to-indigo-600",
  Jazz: "from-amber-500 to-yellow-600",
  Classical: "from-slate-500 to-gray-600",
  Electronic: "from-cyan-500 to-teal-600",
  Country: "from-orange-500 to-amber-600",
  Latin: "from-red-500 to-pink-600",
  Indie: "from-emerald-500 to-green-600",
  Metal: "from-gray-700 to-zinc-800",
  Folk: "from-lime-600 to-green-700",
};

export function Search() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const { data: results, isLoading } = useQuery<SearchResults>({
    queryKey: [`/api/search?query=${encodeURIComponent(query)}`],
    enabled: query.length > 0,
  });

  const { data: allSongs = [] } = useQuery<Song[]>({
    queryKey: ["/api/songs"],
  });

  const hasResults = results && (
    results.songs.length > 0 ||
    results.albums.length > 0 ||
    results.artists.length > 0 ||
    results.playlists.length > 0
  );

  return (
    <div className="p-6 pb-32 overflow-y-auto h-full scrollbar-thin">
      <div className="max-w-md mb-8">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="What do you want to listen to?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 h-12 bg-card border-none text-base"
            data-testid="input-search"
          />
        </div>
      </div>

      {query.length === 0 ? (
        <div>
          <h2 className="text-xl font-bold mb-4">Browse All</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {genres.map((genre) => (
              <div
                key={genre}
                className={`relative h-40 rounded-md overflow-hidden bg-gradient-to-br ${genreColors[genre]} hover-elevate cursor-pointer`}
                data-testid={`card-genre-${genre.toLowerCase()}`}
              >
                <span className="absolute bottom-4 left-4 text-xl font-bold text-white">
                  {genre}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : !hasResults ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            No results found for "{query}"
          </p>
          <p className="text-muted-foreground text-sm mt-2">
            Please try a different search term
          </p>
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            <TabsTrigger value="songs" data-testid="tab-songs">Songs</TabsTrigger>
            <TabsTrigger value="artists" data-testid="tab-artists">Artists</TabsTrigger>
            <TabsTrigger value="albums" data-testid="tab-albums">Albums</TabsTrigger>
            <TabsTrigger value="playlists" data-testid="tab-playlists">Playlists</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-8">
            {results.songs.length > 0 && (
              <section>
                <h3 className="text-lg font-bold mb-4">Songs</h3>
                <div>
                  <SongRowHeader />
                  {results.songs.slice(0, 4).map((song, index) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      index={index}
                      allSongs={results.songs}
                    />
                  ))}
                </div>
              </section>
            )}

            {results.artists.length > 0 && (
              <section>
                <h3 className="text-lg font-bold mb-4">Artists</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                  {results.artists.slice(0, 6).map((artist) => (
                    <MusicCard
                      key={artist.id}
                      type="artist"
                      item={artist}
                      songs={allSongs.filter(s => s.artistId === artist.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {results.albums.length > 0 && (
              <section>
                <h3 className="text-lg font-bold mb-4">Albums</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                  {results.albums.slice(0, 6).map((album) => (
                    <MusicCard
                      key={album.id}
                      type="album"
                      item={album}
                      songs={allSongs.filter(s => s.albumId === album.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {results.playlists.length > 0 && (
              <section>
                <h3 className="text-lg font-bold mb-4">Playlists</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                  {results.playlists.slice(0, 6).map((playlist) => (
                    <MusicCard
                      key={playlist.id}
                      type="playlist"
                      item={playlist}
                      songs={allSongs.filter(s => playlist.songIds.includes(s.id))}
                    />
                  ))}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="songs">
            <SongRowHeader />
            {results.songs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                allSongs={results.songs}
              />
            ))}
          </TabsContent>

          <TabsContent value="artists">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {results.artists.map((artist) => (
                <MusicCard
                  key={artist.id}
                  type="artist"
                  item={artist}
                  songs={allSongs.filter(s => s.artistId === artist.id)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="albums">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {results.albums.map((album) => (
                <MusicCard
                  key={album.id}
                  type="album"
                  item={album}
                  songs={allSongs.filter(s => s.albumId === album.id)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="playlists">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {results.playlists.map((playlist) => (
                <MusicCard
                  key={playlist.id}
                  type="playlist"
                  item={playlist}
                  songs={allSongs.filter(s => playlist.songIds.includes(s.id))}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
