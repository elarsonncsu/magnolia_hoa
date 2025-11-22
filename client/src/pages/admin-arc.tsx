import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Hammer } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

type ArcRequest = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  user: {
    firstName: string | null;
    lastName: string | null;
  };
  unit?: {
    address: string;
  };
};

export default function AdminArc() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: arcRequests = [], isLoading } = useQuery<ArcRequest[]>({
    queryKey: ["/api/admin/arc"],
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

  const pendingCount = arcRequests.filter(r => r.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">ARC Requests</h1>
        <p className="text-muted-foreground mt-2">
          Review and manage architectural review requests
        </p>
      </div>

      {pendingCount > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Hammer className="h-5 w-5 text-primary" />
            <p className="text-sm">
              <strong>{pendingCount}</strong> {pendingCount === 1 ? "request" : "requests"} awaiting review
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {arcRequests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No ARC requests submitted yet</p>
            </CardContent>
          </Card>
        ) : (
          arcRequests.map((request) => (
            <Link key={request.id} href={`/admin/arc/${request.id}`}>
              <Card className="hover-elevate active-elevate-2 cursor-pointer" data-testid={`arc-card-${request.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-lg">{request.title}</h3>
                        <StatusBadge status={request.status} />
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {request.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        <span>
                          {request.user.firstName} {request.user.lastName}
                        </span>
                        {request.unit && <span>{request.unit.address}</span>}
                        <span>
                          {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
