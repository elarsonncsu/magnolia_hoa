import { formatDistanceToNow } from "date-fns";
import { MessageSquare, FileText, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type TimelineItem = {
  id: string;
  type: "comment" | "status_change" | "created" | "updated";
  content: string;
  user?: {
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
  createdAt: Date | string;
};

type TimelineProps = {
  items: TimelineItem[];
  className?: string;
};

const iconMap = {
  comment: MessageSquare,
  status_change: AlertCircle,
  created: FileText,
  updated: Clock,
};

export function Timeline({ items, className }: TimelineProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {items.map((item, index) => {
        const Icon = iconMap[item.type] || FileText;
        const isLast = index === items.length - 1;
        
        return (
          <div key={item.id} className="relative flex gap-4" data-testid={`timeline-item-${item.id}`}>
            {/* Connector line */}
            {!isLast && (
              <div className="absolute left-5 top-10 h-full w-px bg-border" />
            )}
            
            {/* Icon */}
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card border">
              <Icon className="h-4 w-4 text-muted-foreground" />
            </div>
            
            {/* Content */}
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  {item.user && (
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={item.user.profileImageUrl || undefined} />
                        <AvatarFallback className="text-xs">
                          {item.user.firstName?.[0]}{item.user.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">
                        {item.user.firstName} {item.user.lastName}
                      </span>
                    </div>
                  )}
                  <p className="text-sm text-foreground">{item.content}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
