// types/global.d.ts
import { Server as SocketIOServer } from 'socket.io';

declare global {
  var io: SocketIOServer | undefined;
  var __io_initialized: boolean | undefined;
}

declare module 'mime' {
  export function getType(filePath: string): string | null;
}

const mimeType = mime.getType(filePath) || 'application/octet-stream';

export {};
