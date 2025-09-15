import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { updateTicketStatusSchema } from '@/lib/validations/ticket';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            callSign: true,
            rank: true,
          },
        },
        category: true,
        images: true,
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket não encontrado' },
        { status: 404 }
      );
    }

    // Check ownership for regular users
    if (session.user.role !== 'ADMIN' && ticket.userId !== session.user.id) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    return NextResponse.json(ticket);
  } catch (error) {
    console.error('Ticket fetch error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar ticket' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const body = await req.json();
    const data = updateTicketStatusSchema.parse(body);

    const ticket = await prisma.ticket.update({
      where: { id: params.id },
      data: {
        status: data.status,
        closedAt:
          data.status === 'RESOLVIDO' || data.status === 'NAO_RESOLVIDO'
            ? new Date()
            : null,
        updatedAt: new Date(),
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
        global.io.to('admin-room').emit('ticket-updated', ticket);
        console.log('📢 Ticket atualizado emitido via socket:', ticket.id);
      } catch (error) {
        console.error('❌ Erro ao emitir evento socket:', error);
      }
    }

    return NextResponse.json(ticket);
  } catch (error) {
    console.error('Ticket update error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar ticket' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    await prisma.ticket.delete({
      where: { id: params.id },
    });

    // Emitir evento socket para admins
    if (global.io) {
      try {
        global.io.to('admin-room').emit('ticket-deleted', params.id);
        console.log('📢 Ticket deletado emitido via socket:', params.id);
      } catch (error) {
        console.error('❌ Erro ao emitir evento socket:', error);
      }
    }

    return NextResponse.json({ message: 'Ticket excluído com sucesso' });
  } catch (error) {
    console.error('Ticket deletion error:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir ticket' },
      { status: 500 }
    );
  }
}
