'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from 'sonner';
import { registerSchema, RegisterInput } from '@/lib/validations/auth';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const companyOrSection = [
    {
      id: 1,
      value: '1_SEC',
      label: '1° Seção',
    },
    {
      id: 2,
      value: '2_SEC',
      label: '2° Seção',
    },
    {
      id: 3,
      value: '3_SEC',
      label: '3° Seção',
    },
    {
      id: 4,
      value: '4_SEC',
      label: '4° Seção',
    },
    {
      id: 5,
      value: '5_SEC',
      label: '5° Seção',
    },
    {
      id: 6,
      value: '1_CIA',
      label: '1° Companhia',
    },
    {
      id: 7,
      value: '2_CIA',
      label: '2° Companhia',
    },
    {
      id: 8,
      value: '3_CIA',
      label: '3° Companhia',
    },
    {
      id: 9,
      value: 'CCAP',
      label: 'CCAp',
    },
  ];

  const rank = [
    {
      id: 1,
      value: 'CEL',
      label: 'Coronel',
    },
    {
      id: 2,
      value: 'TEN_CEL',
      label: 'Tenente Coronel',
    },
    {
      id: 3,
      value: 'MAJ',
      label: 'Major',
    },
    {
      id: 4,
      value: 'CAP',
      label: 'Capitão',
    },
    {
      id: 5,
      value: 'TEN_1',
      label: '1° Tenente',
    },

    {
      id: 6,
      value: 'TEN_2',
      label: '2° Tenente',
    },
    {
      id: 7,
      value: 'STEN',
      label: 'Sub Tenente',
    },
    {
      id: 8,
      value: 'SGT_1',
      label: '1° Sargento',
    },
    {
      id: 9,
      value: 'SGT_2',
      label: '2° Sargento',
    },
    {
      id: 10,
      value: 'SGT_3',
      label: '3° Sargento',
    },
    {
      id: 11,
      value: 'CB',
      label: 'Cabo',
    },
    {
      id: 12,
      value: 'SD_EP',
      label: 'Soldado EP',
    },
    {
      id: 13,
      value: 'SD_EV',
      label: 'Soldado EV',
    },
  ];

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Erro ao criar conta');
        return;
      }

      toast.success('Conta criada com sucesso');
      router.push('/auth/login');
    } catch (error) {
      toast.error('Erro no cadastro. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Card className="w-full max-w-md bg-card/95 backdrop-blur-sm border-border/50">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-bold">Cadastro</CardTitle>
          <CardDescription>
            Faça seu cadastro para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                id="name"
                placeholder="Seu nome completo"
                {...register('name')}
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="callSign">Nome de guerra</Label>
              <Input
                id="callSign"
                placeholder="Seu nome de guerra"
                {...register('callSign')}
                className={errors.callSign ? 'border-destructive' : ''}
              />
              {errors.callSign && (
                <p className="text-sm text-destructive">
                  {errors.callSign.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="rank">Posto/Graduação</Label>
              <Select onValueChange={(value) => setValue('rank', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o Posto/Graduação" />
                </SelectTrigger>
                <SelectContent>
                  {rank.map((rank) => (
                    <SelectItem key={rank.id} value={rank.value}>
                      {rank.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.rank && (
                <p className="text-sm text-destructive">
                  {errors.rank.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyOrSection">Companhia/Seção</Label>
              <Select
                onValueChange={(value) => setValue('companyOrSection', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a Cia/Seção" />
                </SelectTrigger>
                <SelectContent>
                  {companyOrSection.map((companyOrSection) => (
                    <SelectItem
                      key={companyOrSection.id}
                      value={companyOrSection.value}
                    >
                      {companyOrSection.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.companyOrSection && (
                <p className="text-sm text-destructive">
                  {errors.companyOrSection.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                {...register('email')}
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Digite sua senha"
                  {...register('password')}
                  className={errors.password ? 'border-destructive' : ''}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                'Criando conta...'
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Cadastrar
                </>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Já possui cadastro?{' '}
            <Link href="/auth/login" className="text-primary hover:underline">
              Faça login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
