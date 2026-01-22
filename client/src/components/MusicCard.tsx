import { Play } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { usePlayer } from "@/context/PlayerContext";
import type { Album, Artist, Playlist, Song } from "@shared/schema";

interface MusicCardProps {
  type: "album" | "artist" | "playlist";
  item: Album | Artist | Playlist;
  songs?: Song[];
}

export function MusicCard({ type, item, songs = [] }: MusicCardProps) {
  const { playSong } = usePlayer();
  
  const getLink = () => {
    switch (type) {
      case "album":
        return `/album/${item.id}`;
      case "artist":
        return `/artist/${item.id}`;
      case "playlist":
        return `/playlist/${item.id}`;
    }
  };

  const getImageUrl = () => {
    if (type === "artist") {
      return (item as Artist).imageUrl;
    }
    if (type === "album") {
      return (item as Album).coverUrl;
    }
    return (item as Playlist).coverUrl;
  };

  const getSubtitle = () => {
    switch (type) {
      case "album":
        const album = item as Album;
        return album.artistName;
      case "artist":
        return "Artist";
      case "playlist":
        const playlist = item as Playlist;
        return `By ${playlist.ownerName}`;
    }
  };

  const getName = () => {
    if (type === "album") return (item as Album).title;
    if (type === "artist") return (item as Artist).name;
    return (item as Playlist).name;
  };

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  return (
    <Link href={getLink()} data-testid={`card-${type}-${item.id}`}>
      <div className="group p-4 bg-card rounded-md hover-elevate cursor-pointer transition-colors">
        <div className="relative mb-4">
          <img
            src={getImageUrl()}
            alt={getName()}
            className={`w-full aspect-square object-cover ${
              type === "artist" ? "rounded-full" : "rounded-md"
            } shadow-lg`}
          />
          <Button
            size="icon"
            className="absolute right-2 bottom-2 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
            onClick={handlePlay}
            data-testid={`button-play-card-${item.id}`}
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </Button>
        </div>
        <h3 className="font-semibold text-sm truncate mb-1" data-testid={`text-card-title-${item.id}`}>
          {getName()}
        </h3>
        <p className="text-xs text-muted-foreground truncate">
          {getSubtitle()}
        </p>
      </div>
    </Link>
  );
}
