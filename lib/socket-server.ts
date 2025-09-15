// lib/socket-server.ts
import { Server as NetServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

export function initSocketIO(httpServer: NetServer) {
  if (!io) {
    console.log('🚀 Iniciando Socket.IO server...');

    io = new SocketIOServer(httpServer, {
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

    console.log('✅ Socket.IO server inicializado');
  }

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error('Socket.IO não inicializado');
  }
  return io;
}
