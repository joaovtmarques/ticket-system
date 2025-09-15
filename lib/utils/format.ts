import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import relativeTime from 'dayjs/plugin/relativeTime'; // ← Adicione esta importação

// Estende os plugins necessários
dayjs.extend(localizedFormat);
dayjs.extend(relativeTime); // ← E esta extensão
dayjs.locale('pt-br');

export function formatTicketCode(code: number, date: Date): string {
  const formattedDate = dayjs(date).format('DD/MM/YYYY');
  const paddedCode = code.toString().padStart(2, '0');
  return `Ticket #${paddedCode} - ${formattedDate}`;
}

export function formatDate(date: Date): string {
  return dayjs(date).format('DD/MM/YYYY HH:mm');
}

export function formatRelativeTime(date: Date): string {
  return dayjs(date).fromNow();
}

export function getStatusLabel(status: string): string {
  const labels = {
    EM_ANALISE: 'Em Análise',
    EM_ANDAMENTO: 'Em Andamento',
    RESOLVIDO: 'Resolvido',
    NAO_RESOLVIDO: 'Não Resolvido',
  };
  return labels[status as keyof typeof labels] || status;
}

export function getUrgencyLabel(urgency: string): string {
  const labels = {
    NORMAL: 'Normal',
    IMPORTANTE: 'Importante',
    URGENTE: 'Urgente',
    URGENTISSIMO: 'Urgentíssimo',
  };
  return labels[urgency as keyof typeof labels] || urgency;
}
