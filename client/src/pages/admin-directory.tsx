import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Unit = {
  id: string;
  address: string;
  unitNumber: string | null;
  owner?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    profileImageUrl: string | null;
  };
  tenant?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    profileImageUrl: string | null;
  };
};

export default function AdminDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: units = [], isLoading } = useQuery<Unit[]>({
    queryKey: ["/api/admin/units"],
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

  const filteredUnits = units.filter((unit) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      unit.address.toLowerCase().includes(searchLower) ||
      unit.owner?.firstName?.toLowerCase().includes(searchLower) ||
      unit.owner?.lastName?.toLowerCase().includes(searchLower) ||
      unit.tenant?.firstName?.toLowerCase().includes(searchLower) ||
      unit.tenant?.lastName?.toLowerCase().includes(searchLower)
    );
  });

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Directory</h1>
        <p className="text-muted-foreground mt-2">
          Manage residents and units
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search units or residents..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
          data-testid="input-search-directory"
        />
      </div>

      <div className="space-y-4">
        {filteredUnits.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No units found</p>
            </CardContent>
          </Card>
        ) : (
          filteredUnits.map((unit) => (
            <Card key={unit.id} data-testid={`unit-card-${unit.id}`}>
              <CardContent className="p-6 space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{unit.address}</h3>
                  {unit.unitNumber && (
                    <p className="text-sm text-muted-foreground">Unit {unit.unitNumber}</p>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Owner */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">Owner</Badge>
                    </div>
                    {unit.owner ? (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={unit.owner.profileImageUrl || undefined} />
                          <AvatarFallback>
                            {unit.owner.firstName?.[0]}{unit.owner.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {unit.owner.firstName} {unit.owner.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            {unit.owner.email}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No owner assigned</p>
                    )}
                  </div>

                  {/* Tenant */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">Tenant</Badge>
                    </div>
                    {unit.tenant ? (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={unit.tenant.profileImageUrl || undefined} />
                          <AvatarFallback>
                            {unit.tenant.firstName?.[0]}{unit.tenant.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {unit.tenant.firstName} {unit.tenant.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            {unit.tenant.email}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No tenant</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
