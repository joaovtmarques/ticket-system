import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { UrgencyBadge } from '@/components/ui/urgency-badge';
import { formatRelativeTime, formatTicketCode } from '@/lib/utils/format';
import { Calendar, Image, Tag, User } from 'lucide-react';

interface TicketCardProps {
  ticket: {
    id: string;
    code: number;
    title: string;
    description: string;
    urgency: string;
    status: string;
    createdAt: Date | string;
    user: { name: string; email: string };
    category: { name: string };
    _count: { images: number };
  };
  showUser?: boolean;
}

export function TicketCard({ ticket, showUser = false }: TicketCardProps) {
  return (
    <Card className="transition-all duration-200 hover:shadow-lg border border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Badge variant="outline" className="text-xs font-mono">
              {formatTicketCode(ticket.code, new Date(ticket.createdAt))}
            </Badge>
            <h3 className="font-semibold line-clamp-1 text-left">
              {ticket.title}
            </h3>
          </div>
          <div className="flex flex-col items-end space-y-2">
            <StatusBadge status={ticket.status as any} />
            <UrgencyBadge urgency={ticket.urgency as any} />
          </div>
        </div>
      </CardHeader>

      <CardContent className="py-3">
        <p className="text-sm text-muted-foreground line-clamp-1 mb-3 text-left">
          {ticket.description}
        </p>

        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
          {showUser && (
            <div className="flex items-center space-x-1">
              <User className="w-3 h-3" />
              <span className="line-clamp-1">{ticket.user.name}</span>
            </div>
          )}
          <div className="flex items-center space-x-1">
            <Tag className="w-3 h-3" />
            <span>{ticket.category.name}</span>
          </div>
          {ticket._count.images > 0 && (
            <div className="flex items-center space-x-1">
              <Image className="w-3 h-3" />
              <span>{ticket._count.images}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-3 border-t border-border/50">
        <div className="flex items-center space-x-1 text-xs text-muted-foreground">
          <Calendar className="w-3 h-3" />
          <span>{formatRelativeTime(new Date(ticket.createdAt))}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
