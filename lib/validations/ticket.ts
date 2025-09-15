import { z } from 'zod';

export const createTicketSchema = z.object({
  title: z.string().min(3, 'Assunto deve ter pelo menos 3 caracteres'),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  urgency: z.enum(['NORMAL', 'IMPORTANTE', 'URGENTE', 'URGENTISSIMO']),
  urgencyNote: z.string().optional(),
  categoryId: z.string().min(1, 'Selecione uma categoria'),
}).refine((data) => {
  if (data.urgency === 'URGENTE' || data.urgency === 'URGENTISSIMO') {
    return data.urgencyNote && data.urgencyNote.length >= 10;
  }
  return true;
}, {
  message: 'Motivo da urgência é obrigatório para tickets urgentes',
  path: ['urgencyNote'],
});

export const updateTicketStatusSchema = z.object({
  status: z.enum(['EM_ANALISE', 'EM_ANDAMENTO', 'RESOLVIDO', 'NAO_RESOLVIDO']),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;