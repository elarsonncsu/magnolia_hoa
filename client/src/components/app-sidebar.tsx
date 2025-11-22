import { Home, Inbox, AlertTriangle, Hammer, Megaphone, FileText, Users, Settings, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";

const adminMenuItems = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: Home,
  },
  {
    title: "Inbox",
    url: "/admin/inbox",
    icon: Inbox,
  },
  {
    title: "Violations",
    url: "/admin/violations",
    icon: AlertTriangle,
  },
  {
    title: "ARC Requests",
    url: "/admin/arc",
    icon: Hammer,
  },
  {
    title: "Announcements",
    url: "/admin/announcements",
    icon: Megaphone,
  },
  {
    title: "Documents",
    url: "/admin/documents",
    icon: FileText,
  },
  {
    title: "Directory",
    url: "/admin/directory",
    icon: Users,
  },
  {
    title: "Settings",
    url: "/admin/settings",
    icon: Settings,
  },
];

const residentMenuItems = [
  {
    title: "Home",
    url: "/",
    icon: Home,
  },
  {
    title: "My Requests",
    url: "/requests",
    icon: Inbox,
  },
  {
    title: "Violations",
    url: "/violations",
    icon: AlertTriangle,
  },
  {
    title: "ARC Requests",
    url: "/arc",
    icon: Hammer,
  },
  {
    title: "Announcements",
    url: "/announcements",
    icon: Megaphone,
  },
  {
    title: "Documents",
    url: "/documents",
    icon: FileText,
  },
];

export function AppSidebar() {
  const { user, isAdmin } = useAuth();
  const [location] = useLocation();
  
  const menuItems = isAdmin ? adminMenuItems : residentMenuItems;

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-lg font-bold">M</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold">Magnolia</h2>
            <p className="text-xs text-muted-foreground">
              {isAdmin ? "Admin Portal" : "Resident Portal"}
            </p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.url}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback className="text-xs">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <a href="/api/logout" data-testid="link-logout">
            <SidebarMenuButton size="sm">
              <LogOut className="h-4 w-4" />
            </SidebarMenuButton>
          </a>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
