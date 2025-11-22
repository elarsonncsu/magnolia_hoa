import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  status: string;
  className?: string;
};

const statusConfig: Record<string, { variant: "default" | "secondary" | "outline" | "destructive"; label: string }> = {
  submitted: { variant: "secondary", label: "Submitted" },
  in_progress: { variant: "default", label: "In Progress" },
  resolved: { variant: "outline", label: "Resolved" },
  open: { variant: "destructive", label: "Open" },
  pending: { variant: "secondary", label: "Pending Review" },
  approved: { variant: "outline", label: "Approved" },
  denied: { variant: "destructive", label: "Denied" },
  more_info_needed: { variant: "secondary", label: "More Info Needed" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || { variant: "secondary" as const, label: status };
  
  return (
    <Badge 
      variant={config.variant} 
      className={cn("rounded-full text-xs", className)}
      data-testid={`badge-status-${status}`}
    >
      {config.label}
    </Badge>
  );
}
