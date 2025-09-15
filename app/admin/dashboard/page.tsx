// app/admin/dashboard/page.tsx
'use client';

import { useSocket } from '@/components/socket-provider';
import { TicketCard } from '@/components/tickets/ticket-card';
import { TicketDesc } from '@/components/tickets/ticket-desc';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useTicketsStore } from '@/store/use-tickets-store';
import { useUIStore } from '@/store/use-ui-store';
import { AlertTriangle, BarChart3, CheckCircle, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Ticket, User, Category } from '@prisma/client';

type TicketWithRelations = Ticket & {
  user: User;
  category: Category;
  _count: { images: number };
};

interface DashboardStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const { tickets, setTickets, addTicket, updateTicket, filters, setFilters } =
    useTicketsStore();
  const { setCreateTicketModalOpen, setSelectedTicketId } = useUIStore();
  const { socket, isConnected } = useSocket();

  const handleViewTicket = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setCreateTicketModalOpen(true);
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    if (socket && isConnected) {
      // Join admin room
      socket.emit('join-admin-room');

      // Listen for new tickets
      socket.on('new-ticket', (newTicket: TicketWithRelations) => {
        console.log('🎫 Novo ticket recebido via socket:', newTicket);
        addTicket({
          ...newTicket,
          createdAt: new Date(newTicket.createdAt),
          updatedAt: new Date(newTicket.updatedAt),
        });
        toast.success('Novo ticket recebido!');
      });

      // Listen for ticket updates
      socket.on('ticket-updated', (updatedTicket: TicketWithRelations) => {
        console.log('🔄 Ticket atualizado via socket:', updatedTicket);
        updateTicket(updatedTicket.id, {
          ...updatedTicket,
          createdAt: new Date(updatedTicket.createdAt),
          updatedAt: new Date(updatedTicket.updatedAt),
        });
        toast.info('Ticket atualizado');
      });

      // Listen for ticket deletions
      socket.on('ticket-deleted', (ticketId: string) => {
        console.log('🗑️ Ticket deletado via socket:', ticketId);
        setTickets(tickets.filter((ticket) => ticket.id !== ticketId));
        toast.warning('Ticket removido');
      });

      return () => {
        console.log('🧹 Removendo listeners do socket');
        socket.off('new-ticket');
        socket.off('ticket-updated');
        socket.off('ticket-deleted');
      };
    }
  }, [socket, isConnected, addTicket, updateTicket, setTickets, tickets]);

  useEffect(() => {
    // Calculate stats whenever tickets change
    const newStats = {
      total: tickets.length,
      pending: tickets.filter((t) => t.status === 'EM_ANALISE').length,
      inProgress: tickets.filter((t) => t.status === 'EM_ANDAMENTO').length,
      resolved: tickets.filter((t) => t.status === 'RESOLVIDO').length,
    };
    setStats(newStats);
  }, [tickets]);

  const fetchTickets = async () => {
    try {
      const response = await fetch('/api/tickets');
      if (!response.ok) throw new Error('Failed to fetch tickets');

      const data = await response.json();
      setTickets(
        data.map((ticket: TicketWithRelations) => ({
          ...ticket,
          createdAt: new Date(ticket.createdAt),
          updatedAt: new Date(ticket.updatedAt),
        }))
      );
    } catch (error) {
      toast.error('Erro ao carregar tickets');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const statusMatch = !filters.status || ticket.status === filters.status;
    const urgencyMatch = !filters.urgency || ticket.urgency === filters.urgency;
    const categoryMatch =
      !filters.category || ticket.categoryId === filters.category;
    return statusMatch && urgencyMatch && categoryMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Administrativo</h1>
          <p className="text-muted-foreground">
            Gerencie todos os tickets do sistema
          </p>
        </div>
        <Badge variant={isConnected ? 'default' : 'destructive'}>
          {isConnected ? 'Conectado' : 'Desconectado'}
        </Badge>
      </div>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Tickets
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Em Análise</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-600">
              {stats.pending}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats.inProgress}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolvidos</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.resolved}
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Filtre os tickets por status, urgência e categoria
          </CardDescription>
        </CardHeader>
        <CardContent className="flex space-x-4">
          <Select
            value={filters.status || 'all'}
            onValueChange={(value) =>
              setFilters({ status: value === 'all' ? '' : value })
            }
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="EM_ANALISE">Em Análise</SelectItem>
              <SelectItem value="EM_ANDAMENTO">Em Andamento</SelectItem>
              <SelectItem value="RESOLVIDO">Resolvido</SelectItem>
              <SelectItem value="NAO_RESOLVIDO">Não Resolvido</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.urgency || 'all'}
            onValueChange={(value) =>
              setFilters({ urgency: value === 'all' ? '' : value })
            }
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Todas as urgências" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as urgências</SelectItem>
              <SelectItem value="NORMAL">Normal</SelectItem>
              <SelectItem value="IMPORTANTE">Importante</SelectItem>
              <SelectItem value="URGENTE">Urgente</SelectItem>
              <SelectItem value="URGENTISSIMO">Urgentíssimo</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.category || 'all'}
            onValueChange={(value) =>
              setFilters({ category: value === 'all' ? '' : value })
            }
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {/* Você pode carregar as categorias dinamicamente aqui */}
              <SelectItem value="categoria-1">Categoria 1</SelectItem>
              <SelectItem value="categoria-2">Categoria 2</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      {/* Tickets Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          Todos os Tickets ({filteredTickets.length})
        </h2>
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-3 w-3/4 mb-4" />
                  <Skeleton className="h-12 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTickets.map((ticket) => (
              <button
                key={ticket.id}
                onClick={() => handleViewTicket(ticket.id)}
                className="text-left"
              >
                <TicketCard ticket={ticket} showUser />
              </button>
            ))}
          </div>
        )}
      </div>
      <TicketDesc />
    </div>
  );
}
