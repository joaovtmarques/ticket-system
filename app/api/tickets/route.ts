// app/api/tickets/route.ts
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createTicketSchema } from '@/lib/validations/ticket';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const isAdmin = session.user.role === 'ADMIN';

    const where = isAdmin ? {} : { userId: session.user.id };

    const tickets = await prisma.ticket.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        category: true,
        _count: { select: { images: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(tickets);
  } catch (error) {
    console.error('Tickets fetch error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar tickets' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const data = createTicketSchema.parse(body);

    const ticket = await prisma.ticket.create({
      data: {
        ...data,
        userId: session.user.id,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        category: true,
        _count: { select: { images: true } },
      },
    });

    // Emitir evento socket para admins
    if (global.io) {
      try {
        global.io.to('admin-room').emit('new-ticket', ticket);
        console.log('📢 Novo ticket emitido via socket:', ticket.id);
      } catch (error) {
        console.error('❌ Erro ao emitir evento socket:', error);
      }
    }

    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error('Ticket creation error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar ticket' },
      { status: 500 }
    );
  }
}
