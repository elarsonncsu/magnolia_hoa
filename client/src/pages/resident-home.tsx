import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Megaphone, FileText, Inbox, AlertTriangle, Hammer } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  author: {
    firstName: string | null;
    lastName: string | null;
  };
};

export default function ResidentHome() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements"],
    enabled: !authLoading && isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Welcome back, {user?.firstName}!</h1>
        <p className="text-muted-foreground mt-2">
          Stay connected with your community
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/requests">
          <Card className="hover-elevate active-elevate-2 cursor-pointer">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Plus className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-base">New Request</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Submit maintenance, questions, or concerns
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/arc">
          <Card className="hover-elevate active-elevate-2 cursor-pointer">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Hammer className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-base">ARC Request</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Request approval for home modifications
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/documents">
          <Card className="hover-elevate active-elevate-2 cursor-pointer">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-base">Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Access community rules and bylaws
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Announcements */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              Community Announcements
            </CardTitle>
            <CardDescription>Latest updates from your HOA</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/announcements" data-testid="link-view-all-announcements">
              View All
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {announcements.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No announcements yet. Check back later!
            </p>
          ) : (
            <div className="space-y-4">
              {announcements.slice(0, 3).map((announcement) => (
                <div
                  key={announcement.id}
                  className="rounded-lg border p-4 space-y-2"
                  data-testid={`announcement-${announcement.id}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-medium">{announcement.title}</h3>
                    <Badge variant="secondary" className="shrink-0">
                      {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {announcement.content}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Posted by {announcement.author.firstName} {announcement.author.lastName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* My Activity Summary */}
      <div className="grid gap-6 md:grid-cols-3">
        <Link href="/requests">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Requests</CardTitle>
              <Inbox className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">View</div>
              <p className="text-xs text-muted-foreground mt-1">Track your submissions</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/violations">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Violations</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">View</div>
              <p className="text-xs text-muted-foreground mt-1">Check notices</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/arc">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ARC Status</CardTitle>
              <Hammer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">View</div>
              <p className="text-xs text-muted-foreground mt-1">Check approvals</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
