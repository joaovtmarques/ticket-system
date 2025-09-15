import NextAuth, { DefaultSession, type User } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      callSign?: string;
      companyOrSection?: string;
      rank?: string;
      role: 'USER' | 'ADMIN';
    } & DefaultSession['user']; // <-- mantém email, name, image
  }

  interface User {
    id: string;
    callSign?: string;
    companyOrSection?: string;
    rank?: string;
    role: 'USER' | 'ADMIN';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    callSign?: string;
    companyOrSection?: string;
    rank?: string;
    role: 'USER' | 'ADMIN';
  }
}

export interface Ticket {
  id: string;
  code: number;
  title: string;
  description: string;
  urgency: string;
  status: string;
  createdAt: string;
  user: User;
  name: string;
  email: string;
  category: { name: string };
  name: string;
  _count: { images: number };
  images: number;
}
