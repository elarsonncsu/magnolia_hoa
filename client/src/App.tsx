import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminInbox from "@/pages/admin-inbox";
import AdminViolations from "@/pages/admin-violations";
import AdminArc from "@/pages/admin-arc";
import AdminAnnouncements from "@/pages/admin-announcements";
import AdminDocuments from "@/pages/admin-documents";
import AdminDirectory from "@/pages/admin-directory";
import AdminSettings from "@/pages/admin-settings";
import ResidentHome from "@/pages/resident-home";
import ResidentRequests from "@/pages/resident-requests";
import ResidentViolations from "@/pages/resident-violations";
import ResidentArc from "@/pages/resident-arc";
import ResidentAnnouncements from "@/pages/resident-announcements";
import ResidentDocuments from "@/pages/resident-documents";

function Router() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <span className="text-3xl font-bold">M</span>
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  return (
    <Switch>
      {isAdmin ? (
        <>
          {/* Admin Routes */}
          <Route path="/" component={AdminDashboard} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route path="/admin/requests" component={AdminInbox} />
          <Route path="/admin/inbox" component={AdminInbox} />
          <Route path="/admin/violations" component={AdminViolations} />
          <Route path="/admin/arc" component={AdminArc} />
          <Route path="/admin/announcements" component={AdminAnnouncements} />
          <Route path="/admin/documents" component={AdminDocuments} />
          <Route path="/admin/directory" component={AdminDirectory} />
          <Route path="/admin/settings" component={AdminSettings} />
        </>
      ) : (
        <>
          {/* Resident Routes */}
          <Route path="/" component={ResidentHome} />
          <Route path="/requests" component={ResidentRequests} />
          <Route path="/violations" component={ResidentViolations} />
          <Route path="/arc" component={ResidentArc} />
          <Route path="/announcements" component={ResidentAnnouncements} />
          <Route path="/documents" component={ResidentDocuments} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  // Custom sidebar width for Magnolia
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  if (isLoading || !isAuthenticated) {
    return <Router />;
  }

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 border-b px-6 py-3 flex-wrap">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-6">
            <div className="mx-auto max-w-7xl">
              <Router />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
