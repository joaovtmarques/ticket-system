// types/global.d.ts
import { Server as SocketIOServer } from 'socket.io';

declare global {
  var io: SocketIOServer | undefined;
  var __io_initialized: boolean | undefined;
}

export {};
