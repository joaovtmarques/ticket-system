'use client';

import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Trash, Key } from 'lucide-react';
import { ResetPasswordModal } from '@/components/users/reset-password-modal';
import { getRankAbbreviation } from '@/lib/utils/rank';

interface User {
  id: string;
  name: string;
  email: string;
  callSign: string;
  companyOrSection: string;
  rank: string;
}

const companyOrSectionOptions = [
  { id: 1, value: '1_SEC', label: '1° Seção' },
  { id: 2, value: '2_SEC', label: '2° Seção' },
  { id: 3, value: '3_SEC', label: '3° Seção' },
  { id: 4, value: '4_SEC', label: '4° Seção' },
  { id: 5, value: '5_SEC', label: '5° Seção' },
  { id: 6, value: '1_CIA', label: '1° Companhia' },
  { id: 7, value: '2_CIA', label: '2° Companhia' },
  { id: 8, value: '3_CIA', label: '3° Companhia' },
  { id: 9, value: 'CCAP', label: 'CCAp' },
];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const openResetModal = (userId: string) => {
    setSelectedUserId(userId);
    setIsResetModalOpen(true);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (!response.ok) throw new Error('Failed to fetch users');

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      toast.error('Erro ao carregar usuários');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}/reset-password`, {
        method: 'POST',
      });
      const result = await response.json();

      if (!response.ok)
        throw new Error(result.error || 'Erro ao resetar senha');
      toast.success('Senha resetada com sucesso');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao resetar senha');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Tem certeza que deseja excluir este usuário?')) return;

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erro ao excluir usuário');

      setUsers((prev) => prev.filter((u) => u.id !== userId));
      toast.success('Usuário excluído com sucesso');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao excluir usuário');
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      (selectedCompany === 'all' ||
        !selectedCompany ||
        user.companyOrSection === selectedCompany) &&
      (user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.callSign.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Usuários do Sistema</h1>
        <p className="text-muted-foreground">
          Gerencie os usuários registrados
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Pesquise por nome ou filtre pela seção/companhia
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-4">
          <Input
            placeholder="Pesquisar por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />

          <Select value={selectedCompany} onValueChange={setSelectedCompany}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por seção/companhia" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>{' '}
              {companyOrSectionOptions.map((c) => (
                <SelectItem key={c.id} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-3 w-3/4 mb-2" />
                <Skeleton className="h-6 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">
              {searchTerm
                ? 'Nenhum usuário encontrado para sua pesquisa.'
                : 'Nenhum usuário registrado.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.map((user) => (
            <Card key={user.id}>
              <CardHeader>
                <CardTitle>{user.name}</CardTitle>
                <CardDescription>
                  {user.callSign} - {getRankAbbreviation(user.rank)} -{' '}
                  {user.companyOrSection}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openResetModal(user.id)}
                >
                  <Key className="w-4 h-4 mr-1" />
                  Resetar Senha
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeleteUser(user.id)}
                >
                  <Trash className="w-4 h-4 mr-1" />
                  Excluir
                </Button>
              </CardContent>
            </Card>
          ))}
          {selectedUserId && (
            <ResetPasswordModal
              userId={selectedUserId}
              isOpen={isResetModalOpen}
              onClose={() => setIsResetModalOpen(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
