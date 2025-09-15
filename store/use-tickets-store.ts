import { create } from 'zustand';
import { Ticket, User, Category } from '@prisma/client';

type TicketWithRelations = Ticket & {
  user: User;
  category: Category;
  _count: { images: number };
};

interface TicketsStore {
  tickets: TicketWithRelations[];
  filters: {
    status: string;
    urgency: string;
    category: string;
  };
  setTickets: (tickets: TicketWithRelations[]) => void;
  addTicket: (ticket: TicketWithRelations) => void;
  updateTicket: (id: string, updates: Partial<Ticket>) => void;
  removeTicket: (id: string) => void;
  setFilters: (filters: Partial<TicketsStore['filters']>) => void;
}

export const useTicketsStore = create<TicketsStore>((set) => ({
  tickets: [],
  filters: {
    status: '',
    urgency: '',
    category: '',
  },
  setTickets: (tickets) => set({ tickets }),
  addTicket: (ticket) =>
    set((state) => ({ tickets: [ticket, ...state.tickets] })),
  updateTicket: (id, updates) =>
    set((state) => ({
      tickets: state.tickets.map((ticket) =>
        ticket.id === id ? { ...ticket, ...updates } : ticket
      ),
    })),
  removeTicket: (id) =>
    set((state) => ({
      tickets: state.tickets.filter((ticket) => ticket.id !== id),
    })),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
}));
