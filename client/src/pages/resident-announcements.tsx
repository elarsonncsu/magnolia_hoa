import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Megaphone } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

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

export default function ResidentAnnouncements() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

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
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Announcements</h1>
        <p className="text-muted-foreground mt-2">
          Stay updated with community news
        </p>
      </div>

      <div className="space-y-4">
        {announcements.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <Megaphone className="h-8 w-8 text-primary" />
                </div>
              </div>
              <div>
                <p className="text-muted-foreground">No announcements yet</p>
                <p className="text-sm text-muted-foreground mt-1">Check back later for community updates</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          announcements.map((announcement) => (
            <Card key={announcement.id} data-testid={`announcement-card-${announcement.id}`}>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-semibold text-lg">{announcement.title}</h3>
                  <Badge variant="secondary" className="shrink-0 text-xs">
                    {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                  </Badge>
                </div>
                <p className="text-sm text-foreground whitespace-pre-wrap">
                  {announcement.content}
                </p>
                <p className="text-xs text-muted-foreground">
                  Posted by {announcement.author.firstName} {announcement.author.lastName}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
