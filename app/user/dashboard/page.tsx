'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/use-ui-store';
import { CreateTicketDialog } from '@/components/tickets/create-ticket-dialog';
import { AlertCircle, HeadphonesIcon, History, Mail } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { getRankAbbreviation } from '@/lib/utils/rank';

export default function UserDashboard() {
  const { data: session } = useSession();
  const { setCreateTicketModalOpen, setSelectedTicketType } = useUIStore();

  const handleReportProblem = () => {
    setSelectedTicketType('PROBLEM');
    setCreateTicketModalOpen(true);
  };

  const handleRequestSupport = () => {
    setSelectedTicketType('SUPPORT');
    setCreateTicketModalOpen(true);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Olá, {getRankAbbreviation(session?.user.rank ?? '')}{' '}
          {session?.user.callSign}
        </h1>
        <p className="text-muted-foreground">Estamos prontos para ajudar</p>
      </div>

      <Card className="bg-gradient-to-r from-brand-500 to-brand-600 text-white border-0">
        <CardHeader>
          <CardTitle>O que você precisa hoje?</CardTitle>
          <CardDescription className="text-brand-100">
            Selecione uma das opções abaixo para começar
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border border-border/50">
          <CardContent className="p-6">
            <Button
              onClick={handleReportProblem}
              className="w-full h-auto p-6 bg-transparent hover:bg-red-50 dark:hover:bg-red-950/20 text-foreground border-2 border-dashed border-red-200 dark:border-red-800 hover:border-red-300 dark:hover:border-red-700 rounded-2xl"
              variant="outline"
            >
              <div className="flex flex-col items-center space-y-3">
                <AlertCircle className="w-8 h-8 text-red-500" />
                <div>
                  <h3 className="font-semibold">Reportar um problema</h3>
                  <p className="text-sm text-muted-foreground">
                    Problemas com sistemas, hardware ou internet
                  </p>
                </div>
              </div>
            </Button>
          </CardContent>
        </Card>

        <Card className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border border-border/50">
          <CardContent className="p-6">
            <Button
              onClick={handleRequestSupport}
              className="w-full h-auto p-6 bg-transparent hover:bg-blue-50 dark:hover:bg-blue-950/20 text-foreground border-2 border-dashed border-blue-200 dark:border-blue-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl"
              variant="outline"
            >
              <div className="flex flex-col items-center space-y-3">
                <HeadphonesIcon className="w-8 h-8 text-blue-500" />
                <div>
                  <h3 className="font-semibold">Solicitar apoio</h3>
                  <p className="text-sm text-muted-foreground">
                    Suporte técnico e manutenção
                  </p>
                </div>
              </div>
            </Button>
          </CardContent>
        </Card>

        <Card className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border border-border/50">
          <CardContent className="p-6">
            <Button
              onClick={() => (window.location.href = '/user/history')}
              className="w-full h-auto p-6 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-950/20 text-foreground border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl"
              variant="outline"
            >
              <div className="flex flex-col items-center space-y-3">
                <History className="w-8 h-8 text-slate-500" />
                <div>
                  <h3 className="font-semibold">Histórico de tickets</h3>
                  <p className="text-sm text-muted-foreground">
                    Acompanhe suas solicitações
                  </p>
                </div>
              </div>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Mail className="w-5 h-5" />
            <span>Contato Direto</span>
          </CardTitle>
          <CardDescription>
            Você também pode nos contatar pelo e-mail
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 text-sm">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <a
              href="mailto:secinfor6biamv@gmail.com"
              className="text-brand-600 hover:underline"
            >
              secinfor6biamv@gmail.com
            </a>
          </div>
        </CardContent>
      </Card>

      <CreateTicketDialog />
    </div>
  );
}
