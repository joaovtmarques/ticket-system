'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/use-ui-store';
import { CreateTicketDialog } from '@/components/tickets/create-ticket-dialog';
import { ArrowLeft, AlertCircle, Globe, HardDrive, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
}

export default function ReportProblemPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { setCreateTicketModalOpen, setSelectedTicketType } = useUIStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories?type=PROBLEM');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      toast.error('Erro ao carregar categorias');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedTicketType('PROBLEM');
    setCreateTicketModalOpen(true);
  };

  const getCategoryIcon = (name: string) => {
    if (name.includes('Sistemas') || name.includes('SPED')) {
      return <AlertCircle className="w-8 h-8" />;
    }
    if (name.includes('Internet') || name.includes('EBNet')) {
      return <Globe className="w-8 h-8" />;
    }
    if (name.includes('Hardware')) {
      return <HardDrive className="w-8 h-8" />;
    }
    return <Plus className="w-8 h-8" />;
  };

  const getCategoryColor = (name: string) => {
    if (name.includes('Sistemas')) return 'text-red-500';
    if (name.includes('Internet')) return 'text-blue-500';
    if (name.includes('Hardware')) return 'text-green-500';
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
        <h1 className="text-3xl font-bold">Reportar um problema</h1>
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
          <CardTitle>Informações Importantes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p className="text-muted-foreground">
              Para um atendimento mais eficiente, forneça o máximo de detalhes possível sobre o problema.
              Inclua informações como:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2">
              <li>Quando o problema começou a ocorrer</li>
              <li>Mensagens de erro específicas</li>
              <li>Passos que levaram ao problema</li>
              <li>Capturas de tela, se aplicável</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <CreateTicketDialog />
    </div>
  );
}