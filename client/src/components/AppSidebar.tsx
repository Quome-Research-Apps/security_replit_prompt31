import { Link, useLocation } from "wouter";
import { Home, Search, Library, Plus, Heart, Crown, Music2 } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePlayer } from "@/context/PlayerContext";
import type { Playlist } from "@shared/schema";

interface AppSidebarProps {
  playlists: Playlist[];
  onCreatePlaylist: () => void;
}

const mainNavItems = [
  { title: "Home", icon: Home, path: "/" },
  { title: "Search", icon: Search, path: "/search" },
  { title: "Your Library", icon: Library, path: "/library" },
];

export function AppSidebar({ playlists, onCreatePlaylist }: AppSidebarProps) {
  const [location] = useLocation();
  const { currentUser } = usePlayer();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/" data-testid="link-home-logo">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Music2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">SoundWave</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.path}
                    data-testid={`nav-${item.title.toLowerCase().replace(" ", "-")}`}
                  >
                    <Link href={item.path}>
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-4 mx-2 p-4 bg-card rounded-md">
          <div className="space-y-3">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
              onClick={onCreatePlaylist}
              data-testid="button-create-playlist"
            >
              <div className="w-6 h-6 rounded-sm bg-muted-foreground flex items-center justify-center">
                <Plus className="w-4 h-4 text-sidebar" />
              </div>
              <span className="text-sm font-medium">Create Playlist</span>
            </Button>
            <SidebarMenuButton
              asChild
              isActive={location === "/liked"}
              data-testid="nav-liked-songs"
            >
              <Link href="/liked" className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-sm bg-gradient-to-br from-indigo-600 to-purple-500 flex items-center justify-center">
                  <Heart className="w-3.5 h-3.5 text-white fill-white" />
                </div>
                <span className="text-sm font-medium">Liked Songs</span>
              </Link>
            </SidebarMenuButton>
          </div>
        </div>

        <div className="mt-2 border-t border-sidebar-border" />

        <ScrollArea className="flex-1 px-2 mt-2">
          <div className="space-y-1 pb-4">
            {playlists.map((playlist) => (
              <SidebarMenuButton
                key={playlist.id}
                asChild
                isActive={location === `/playlist/${playlist.id}`}
                className="w-full"
                data-testid={`nav-playlist-${playlist.id}`}
              >
                <Link href={`/playlist/${playlist.id}`}>
                  <span className="text-sm text-muted-foreground truncate">
                    {playlist.name}
                  </span>
                </Link>
              </SidebarMenuButton>
            ))}
          </div>
        </ScrollArea>
      </SidebarContent>

      {currentUser?.tier === "free" && (
        <SidebarFooter className="p-4">
          <Link href="/premium" data-testid="link-upgrade-premium">
            <div className="p-4 bg-gradient-to-br from-primary/20 to-primary/5 rounded-md border border-primary/20 hover-elevate cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-5 h-5 text-primary" />
                <span className="font-semibold text-sm">Go Premium</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Ad-free music, unlimited skips, and more.
              </p>
            </div>
          </Link>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
