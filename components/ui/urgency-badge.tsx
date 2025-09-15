import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UrgencyBadgeProps {
  urgency: 'NORMAL' | 'IMPORTANTE' | 'URGENTE' | 'URGENTISSIMO';
  className?: string;
}

export function UrgencyBadge({ urgency, className }: UrgencyBadgeProps) {
  const variants = {
    NORMAL: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400',
    IMPORTANTE: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900 dark:text-amber-200',
    URGENTE: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900 dark:text-orange-200',
    URGENTISSIMO: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200',
  };

  const labels = {
    NORMAL: 'Normal',
    IMPORTANTE: 'Importante',
    URGENTE: 'Urgente',
    URGENTISSIMO: 'Urgentíssimo',
  };

  return (
    <Badge variant="outline" className={cn(variants[urgency], className)}>
      {labels[urgency]}
    </Badge>
  );
}