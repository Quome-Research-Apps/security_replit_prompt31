import { useEffect, useRef, useState } from "react";
import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1,
  Volume2, VolumeX, Heart, Maximize2, ListMusic, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { usePlayer } from "@/context/PlayerContext";
import { useToast } from "@/hooks/use-toast";

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function MusicPlayer() {
  const {
    playbackState,
    currentUser,
    togglePlay,
    skipNext,
    skipPrevious,
    setProgress,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    dismissAd,
    likeSong,
    unlikeSong,
    isLiked,
  } = usePlayer();
  const { toast } = useToast();
  const [isMuted, setIsMuted] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(0.7);
  const [adCountdown, setAdCountdown] = useState(5);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const adIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const { currentSong, isPlaying, progress, volume, shuffle, repeat, showingAd } = playbackState;

  useEffect(() => {
    if (isPlaying && currentSong && !showingAd) {
      intervalRef.current = setInterval(() => {
        setProgress(Math.min(progress + 1, currentSong.duration));
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, progress, currentSong, showingAd, setProgress]);

  useEffect(() => {
    if (currentSong && progress >= currentSong.duration) {
      skipNext();
    }
  }, [progress, currentSong, skipNext]);

  useEffect(() => {
    if (showingAd) {
      setAdCountdown(5);
      adIntervalRef.current = setInterval(() => {
        setAdCountdown(prev => {
          if (prev <= 1) {
            if (adIntervalRef.current) clearInterval(adIntervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (adIntervalRef.current) clearInterval(adIntervalRef.current);
    };
  }, [showingAd]);

  const handleSkipNext = () => {
    const success = skipNext();
    if (!success) {
      toast({
        title: "No skips remaining",
        description: "Upgrade to Premium for unlimited skips!",
        variant: "destructive",
      });
    }
  };

  const handleVolumeToggle = () => {
    if (isMuted) {
      setVolume(previousVolume);
      setIsMuted(false);
    } else {
      setPreviousVolume(volume);
      setVolume(0);
      setIsMuted(true);
    }
  };

  const handleLikeToggle = () => {
    if (!currentSong) return;
    if (isLiked(currentSong.id)) {
      unlikeSong(currentSong.id);
    } else {
      likeSong(currentSong.id);
    }
  };

  if (!currentSong) {
    return (
      <div className="h-24 bg-card border-t border-card-border flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Select a song to start playing</p>
      </div>
    );
  }

  if (showingAd) {
    return (
      <div className="h-24 bg-gradient-to-r from-amber-900/50 to-orange-900/50 border-t border-amber-600/30 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-500/20 rounded-md flex items-center justify-center">
            <span className="text-2xl font-bold text-amber-400">AD</span>
          </div>
          <div>
            <p className="font-medium text-amber-100">Advertisement</p>
            <p className="text-sm text-amber-200/70">Support artists with Premium</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-amber-200">
            {adCountdown > 0 ? `Skip in ${adCountdown}s` : ""}
          </p>
          <Button
            variant="outline"
            onClick={dismissAd}
            disabled={adCountdown > 0}
            className="border-amber-500/50 text-amber-100 hover:bg-amber-500/20"
            data-testid="button-skip-ad"
          >
            {adCountdown > 0 ? <X className="w-4 h-4" /> : "Skip Ad"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-24 bg-card border-t border-card-border flex items-center px-4 gap-4">
      <div className="flex items-center gap-3 w-72 min-w-0">
        <img
          src={currentSong.coverUrl}
          alt={currentSong.albumTitle}
          className="w-14 h-14 rounded-md object-cover"
          data-testid="img-now-playing-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate" data-testid="text-now-playing-title">
            {currentSong.title}
          </p>
          <p className="text-xs text-muted-foreground truncate" data-testid="text-now-playing-artist">
            {currentSong.artistName}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className={`shrink-0 ${isLiked(currentSong.id) ? "text-primary" : "text-muted-foreground"}`}
          onClick={handleLikeToggle}
          data-testid="button-like-song"
        >
          <Heart className={`w-4 h-4 ${isLiked(currentSong.id) ? "fill-current" : ""}`} />
        </Button>
      </div>

      <div className="flex-1 flex flex-col items-center gap-2 max-w-2xl">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleShuffle}
            className={shuffle ? "text-primary" : "text-muted-foreground"}
            data-testid="button-shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={skipPrevious}
            data-testid="button-previous"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </Button>
          <Button
            size="icon"
            className="w-9 h-9 rounded-full bg-foreground text-background hover:scale-105 transition-transform"
            onClick={togglePlay}
            data-testid="button-play-pause"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSkipNext}
            data-testid="button-next"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleRepeat}
            className={repeat !== "off" ? "text-primary" : "text-muted-foreground"}
            data-testid="button-repeat"
          >
            {repeat === "one" ? (
              <Repeat1 className="w-4 h-4" />
            ) : (
              <Repeat className="w-4 h-4" />
            )}
          </Button>
        </div>

        <div className="w-full flex items-center gap-2">
          <span className="text-xs text-muted-foreground w-10 text-right">
            {formatTime(progress)}
          </span>
          <Slider
            value={[progress]}
            max={currentSong.duration}
            step={1}
            onValueChange={([value]) => setProgress(value)}
            className="flex-1"
            data-testid="slider-progress"
          />
          <span className="text-xs text-muted-foreground w-10">
            {formatTime(currentSong.duration)}
          </span>
        </div>

        {currentUser?.tier === "free" && (
          <p className="text-xs text-muted-foreground">
            {currentUser.skipsRemaining} skips remaining
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 w-48 justify-end">
        <Button variant="ghost" size="icon" className="text-muted-foreground">
          <ListMusic className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleVolumeToggle}
          className="text-muted-foreground"
          data-testid="button-volume"
        >
          {volume === 0 || isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </Button>
        <Slider
          value={[isMuted ? 0 : volume * 100]}
          max={100}
          step={1}
          onValueChange={([value]) => {
            setVolume(value / 100);
            setIsMuted(false);
          }}
          className="w-24"
          data-testid="slider-volume"
        />
        <Button variant="ghost" size="icon" className="text-muted-foreground">
          <Maximize2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
