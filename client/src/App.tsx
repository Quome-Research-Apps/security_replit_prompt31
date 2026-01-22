import { useState } from "react";
import { Switch, Route } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PlayerProvider, usePlayer } from "@/context/PlayerContext";
import { AppSidebar } from "@/components/AppSidebar";
import { MusicPlayer } from "@/components/MusicPlayer";
import { CreatePlaylistDialog } from "@/components/CreatePlaylistDialog";
import { Home } from "@/pages/Home";
import { Search } from "@/pages/Search";
import { Library } from "@/pages/Library";
import { Artist } from "@/pages/Artist";
import { Album } from "@/pages/Album";
import { Playlist } from "@/pages/Playlist";
import { LikedSongs } from "@/pages/LikedSongs";
import { Premium } from "@/pages/Premium";
import NotFound from "@/pages/not-found";
import type { Playlist as PlaylistType } from "@shared/schema";

function AppContent() {
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const { currentUser } = usePlayer();

  const { data: playlists = [] } = useQuery<PlaylistType[]>({
    queryKey: ["/api/users", currentUser?.id, "playlists"],
    enabled: !!currentUser,
  });

  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full flex-col">
        <div className="flex flex-1 overflow-hidden">
          <AppSidebar
            playlists={playlists}
            onCreatePlaylist={() => setShowCreatePlaylist(true)}
          />
          <main className="flex-1 overflow-hidden bg-background">
            <div className="h-full flex flex-col">
              <header className="flex items-center gap-2 p-4 sticky top-0 z-10">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
              </header>
              <div className="flex-1 overflow-hidden">
                <Switch>
                  <Route path="/" component={Home} />
                  <Route path="/search" component={Search} />
                  <Route path="/library" component={Library} />
                  <Route path="/artist/:id" component={Artist} />
                  <Route path="/album/:id" component={Album} />
                  <Route path="/playlist/:id" component={Playlist} />
                  <Route path="/liked" component={LikedSongs} />
                  <Route path="/premium" component={Premium} />
                  <Route component={NotFound} />
                </Switch>
              </div>
            </div>
          </main>
        </div>
        <MusicPlayer />
      </div>
      <CreatePlaylistDialog
        open={showCreatePlaylist}
        onOpenChange={setShowCreatePlaylist}
      />
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PlayerProvider>
          <AppContent />
        </PlayerProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
