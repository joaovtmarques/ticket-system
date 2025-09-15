import { NextApiRequest, NextApiResponse } from 'next';
import { Server as NetServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface NextApiResponseWithSocket extends NextApiResponse {
  socket: {
    server: NetServer & {
      io?: SocketIOServer;
    };
  };
}

export default function SocketHandler(
  req: NextApiRequest,
  res: NextApiResponseWithSocket
) {
  console.log('🔌 Socket.IO API route called');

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

    // Disponibilizar globalmente para uso nas APIs
    global.io = io;
    res.socket.server.io = io;
    console.log('✅ Socket.IO server inicializado com sucesso');
  } else {
    console.log('✅ Socket.IO já está inicializado');
  }

  res.status(200).json({ success: true, message: 'Socket.IO initialized' });
}