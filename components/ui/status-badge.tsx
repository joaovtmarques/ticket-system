import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'EM_ANALISE' | 'EM_ANDAMENTO' | 'RESOLVIDO' | 'NAO_RESOLVIDO';
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants = {
    EM_ANALISE: 'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200',
    EM_ANDAMENTO: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900 dark:text-blue-200',
    RESOLVIDO: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200',
    NAO_RESOLVIDO: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200',
  };

  const labels = {
    EM_ANALISE: 'Em Análise',
    EM_ANDAMENTO: 'Em Andamento',
    RESOLVIDO: 'Resolvido',
    NAO_RESOLVIDO: 'Não Resolvido',
  };

  return (
    <Badge variant="outline" className={cn(variants[status], className)}>
      {labels[status]}
    </Badge>
  );
}