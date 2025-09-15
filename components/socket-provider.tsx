// components/socket-provider.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => {
  return useContext(SocketContext);
};

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let socketInstance: Socket | null = null;

    const initializeSocket = async () => {
      try {
        console.log('🔄 Inicializando conexão Socket.IO...');

        // Primeiro, inicializar o servidor Socket.IO
        await fetch('/api/socket/io');
        
        // Aguardar um pouco para o servidor inicializar
        await new Promise(resolve => setTimeout(resolve, 1000));

        const socketUrl = window.location.origin;
        console.log('🔌 Conectando em:', socketUrl);

        socketInstance = io(socketUrl, {
          path: '/api/socket/io',
          addTrailingSlash: false,
          transports: ['polling', 'websocket'],
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          timeout: 20000,
        });

        socketInstance.on('connect', () => {
          setIsConnected(true);
          console.log('✅ Conectado ao Socket.IO - ID:', socketInstance.id);
        });

        socketInstance.on('disconnect', (reason) => {
          setIsConnected(false);
          console.log('❌ Desconectado. Razão:', reason);
        });

        socketInstance.on('connect_error', (error) => {
          console.error('❌ Erro de conexão:', error.message);
          setIsConnected(false);
        });

        socketInstance.on('error', (error) => {
          console.error('❌ Erro Socket.IO:', error);
        });

        socketInstance.on('connected', (data) => {
          console.log('📨 Mensagem do servidor:', data);
        });

        setSocket(socketInstance);
      } catch (error) {
        console.error('❌ Erro ao inicializar Socket.IO:', error);
        setIsConnected(false);
      }
    };

    initializeSocket();

    return () => {
      if (socketInstance) {
        console.log('🧹 Limpando conexão Socket.IO');
        socketInstance.disconnect();
      }
    };
  }, []); // Removido socket da dependência para evitar loops

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
}
