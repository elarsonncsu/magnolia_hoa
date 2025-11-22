import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

type Violation = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
};

export default function ResidentViolations() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: violations = [], isLoading } = useQuery<Violation[]>({
    queryKey: ["/api/violations"],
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
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Violations</h1>
        <p className="text-muted-foreground mt-2">
          View and respond to violation notices
        </p>
      </div>

      <div className="space-y-4">
        {violations.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-muted p-4">
                  <AlertTriangle className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div>
                <p className="text-muted-foreground">No violations</p>
                <p className="text-sm text-muted-foreground mt-1">You're all clear!</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          violations.map((violation) => (
            <Link key={violation.id} href={`/violations/${violation.id}`}>
              <Card className="hover-elevate active-elevate-2 cursor-pointer" data-testid={`violation-card-${violation.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-lg">{violation.title}</h3>
                        <StatusBadge status={violation.status} />
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {violation.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(violation.createdAt), { addSuffix: true })}
                      </p>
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
