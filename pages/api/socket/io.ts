import { NextApiRequest, NextApiResponse } from 'next';
import { Server as NetServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import type { Socket } from 'net';

export const config = {
  api: {
    bodyParser: false,
  },
};

// Corrige o tipo do socket sem quebrar o NextApiResponse original
interface SocketWithIO extends Socket {
  server: NetServer & {
    io?: SocketIOServer;
  };
}

interface NextApiResponseWithSocket extends NextApiResponse {
  socket: SocketWithIO;
}

export default function SocketHandler(
  req: NextApiRequest,
  res: NextApiResponseWithSocket
) {
  console.log('🔌 Socket.IO API route called');

  // Garantir que `io` exista apenas uma vez
  if (!res.socket.server.io) {
    console.log('🚀 Iniciando servidor Socket.IO...');

    const io = new SocketIOServer(res.socket.server, {
      path: '/api/socket/io',
      addTrailingSlash: false,
      cors: {
        origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
      },
    });

    io.on('connection', (socket) => {
      console.log('✅ Cliente conectado:', socket.id);

      socket.on('join-admin-room', () => {
        socket.join('admin-room');
        console.log('👑 Admin entrou na sala admin:', socket.id);
      });

      socket.on('disconnect', (reason) => {
        console.log('❌ Cliente desconectado:', socket.id, 'Razão:', reason);
      });

      socket.on('error', (error) => {
        console.error('❌ Erro no socket:', error);
      });

      // Evento de teste
      socket.emit('connected', { message: 'Conectado ao servidor' });
    });

    res.socket.server.io = io;
    console.log('✅ Socket.IO server inicializado com sucesso');
  } else {
    console.log('✅ Socket.IO já está inicializado');
  }

  // ✅ Forçar o tipo de retorno correto
  return (res.status(200) as NextApiResponse).json({
    success: true,
    message: 'Socket.IO initialized',
  });
}
