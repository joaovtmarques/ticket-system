import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  callSign: z
    .string()
    .min(2, 'Nome de guerra deve ter pelo menos 2 caracteres'),
  rank: z.string().min(2, 'Posto/Graduação deve ter pelo menos 2 caracteres'),
  companyOrSection: z
    .string()
    .min(3, 'Cia/Seção deve ter pelo menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
