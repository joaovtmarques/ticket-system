'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/use-ui-store';
import { CreateTicketDialog } from '@/components/tickets/create-ticket-dialog';
import { ArrowLeft, Settings, Monitor, Wifi, Presentation } from 'lucide-react';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
}

export default function RequestSupportPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { setCreateTicketModalOpen, setSelectedTicketType } = useUIStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories?type=SUPPORT');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      toast.error('Erro ao carregar categorias');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedTicketType('SUPPORT');
    setCreateTicketModalOpen(true);
  };

  const getCategoryIcon = (name: string) => {
    if (name.includes('Manutenção de Hardware')) {
      return <Settings className="w-8 h-8" />;
    }
    if (name.includes('Atualização') || name.includes('Linux')) {
      return <Monitor className="w-8 h-8" />;
    }
    if (name.includes('Rede') || name.includes('ponto de rede')) {
      return <Wifi className="w-8 h-8" />;
    }
    if (name.includes('Palestra') || name.includes('Videoconferência')) {
      return <Presentation className="w-8 h-8" />;
    }
    return <Settings className="w-8 h-8" />;
  };

  const getCategoryColor = (name: string) => {
    if (name.includes('Manutenção')) return 'text-blue-500';
    if (name.includes('Atualização')) return 'text-green-500';
    if (name.includes('Rede')) return 'text-purple-500';
    if (name.includes('Palestra')) return 'text-orange-500';
    return 'text-slate-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => (window.location.href = '/user/dashboard')}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao menu principal</span>
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold">Solicitar apoio</h1>
        <p className="text-muted-foreground">Selecione uma categoria</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((category) => (
          <Card 
            key={category.id}
            className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border border-border/50"
            onClick={() => handleCategorySelect(category.id)}
          >
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center space-y-4">
                <div className={getCategoryColor(category.name)}>
                  {getCategoryIcon(category.name)}
                </div>
                <h3 className="font-semibold text-sm leading-tight">
                  {category.name}
                </h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Você também pode nos contatar pelo e-mail</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-muted-foreground">📧</span>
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