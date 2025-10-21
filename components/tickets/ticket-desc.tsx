'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { UrgencyBadge } from '@/components/ui/urgency-badge';
import { getRankAbbreviation } from '@/lib/utils/rank';
import {
  updateTicketStatusSchema,
  type UpdateTicketStatusInput,
} from '@/lib/validations/ticket';
import { useTicketsStore } from '@/store/use-tickets-store';
import { useUIStore } from '@/store/use-ui-store';
import type { Ticket } from '@/types/next-auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { Tag, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '../ui/button';

export function TicketDesc() {
  const [isLoading, setIsLoading] = useState(false);
  const [ticket, setTicket] = useState<Ticket>();

  const { updateTicket } = useTicketsStore();

  const {
    isCreateTicketModalOpen,
    setCreateTicketModalOpen,
    selectedTicketId,
  } = useUIStore();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<UpdateTicketStatusInput>({
    resolver: zodResolver(updateTicketStatusSchema),
  });

  useEffect(() => {
    if (selectedTicketId) {
      fetch(`/api/tickets/${selectedTicketId}`)
        .then((res) => res.json())
        .then((data) => {
          setTicket(data);
          setValue('status', data.status);
        });
    }
  }, [selectedTicketId, setValue]);

  const onSubmit = async (data: UpdateTicketStatusInput) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/tickets/${selectedTicketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Erro ao atualizar ticket');
        return;
      }

      updateTicket(selectedTicketId!, { status: data.status });

      toast.success('Ticket atualizado com sucesso');
      reset();
      setCreateTicketModalOpen(false);
    } catch (error) {
      toast.error('Erro ao atualizar ticket. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setCreateTicketModalOpen(false);
  };

  const statusArr = [
    { id: 1, value: 'EM_ANALISE', label: 'Em análise' },
    { id: 2, value: 'EM_ANDAMENTO', label: 'Em andamento' },
    { id: 3, value: 'RESOLVIDO', label: 'Resolvido' },
    { id: 4, value: 'NAO_RESOLVIDO', label: 'Não resolvido' },
  ];

  return (
    <Dialog open={isCreateTicketModalOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center space-x-2">
            <DialogTitle>Verificar ticket</DialogTitle>
          </div>
        </DialogHeader>

        {ticket && (
          <div className="flex items-start justify-between mt-6">
            <div className="space-y-1">
              <h3 className="font-semibold line-clamp-2">{ticket.title}</h3>
            </div>
            <div className="flex flex-col items-end space-y-2">
              <StatusBadge status={ticket.status as any} />
              <UrgencyBadge urgency={ticket.urgency as any} />
            </div>
          </div>
        )}

        <div className="py-3">
          {ticket && (
            <p className="text-sm text-muted-foreground line-clamp-7 mb-3">
              {ticket.description}
            </p>
          )}

          {ticket && (
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <div className="flex items-center space-x-1">
                <User className="w-3 h-3" />
                <span>
                  {getRankAbbreviation(ticket.user.rank!) +
                    ' ' +
                    ticket.user.callSign}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Tag className="w-3 h-3" />
                <span>{ticket.category.name}</span>
              </div>
            </div>
          )}

          {Array.isArray(ticket?.images) && ticket!.images.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-2">Imagens anexadas:</h4>
              <div className="grid grid-cols-2 gap-3">
                {Array.isArray(ticket!.images) ? (
                  ticket!.images.map((img) => (
                    <a
                      key={img.id}
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <img
                        src={`/api/uploads/${img.filename}`}
                        alt={img.filename}
                        className="rounded-md border w-full object-cover max-h-40 hover:opacity-80 transition"
                      />
                    </a>
                  ))
                ) : (
                  <h4 className="text-sm font-semibold mb-2">
                    Imagens anexadas:
                  </h4>
                )}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="status" className="text-sm font-semibold mb-2">
              Atualize o status
            </Label>
            <Select
              onValueChange={(value) => setValue('status', value as any)}
              value={watch('status')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o status do ticket" />
              </SelectTrigger>
              <SelectContent>
                {statusArr.map((status) => (
                  <SelectItem key={status.id} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-sm text-destructive">
                {errors.status.message}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Atualizando...' : 'Salvar alterações'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
