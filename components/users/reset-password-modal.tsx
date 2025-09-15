'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { toast } from 'sonner';

interface ResetPasswordModalProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ResetPasswordModal({
  userId,
  isOpen,
  onClose,
}: ResetPasswordModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [newPassword, setNewPassword] = useState<string | null>(null);

  const handleReset = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/users/${userId}/reset-password`, {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Erro ao resetar senha');

      setNewPassword(data.newPassword);
      toast.success('Senha resetada com sucesso');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao resetar senha');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setNewPassword(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Resetar Senha</DialogTitle>
        </DialogHeader>

        {newPassword ? (
          <div className="space-y-4">
            <p>A nova senha do usuário é:</p>
            <p className="font-mono text-lg bg-muted p-2 rounded">
              {newPassword}
            </p>
            <Button onClick={handleClose} className="w-full">
              Fechar
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p>Deseja realmente resetar a senha deste usuário?</p>
            <Button
              onClick={handleReset}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Resetando...' : 'Resetar Senha'}
            </Button>
            <Button variant="outline" onClick={handleClose} className="w-full">
              Cancelar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
