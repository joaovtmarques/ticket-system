'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  CreateTicketInput,
  createTicketSchema,
} from '@/lib/validations/ticket';
import { useUIStore } from '@/store/use-ui-store';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Send, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
  type: string;
}

export function CreateTicketDialog() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const {
    isCreateTicketModalOpen,
    selectedTicketType,
    setCreateTicketModalOpen,
    setSelectedTicketType,
  } = useUIStore();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
  });

  const urgency = watch('urgency');

  useEffect(() => {
    if (selectedTicketType) {
      fetchCategories();
    }
  }, [selectedTicketType]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(
        `/api/categories?type=${selectedTicketType}`
      );
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      toast.error('Erro ao carregar categorias');
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    maxFiles: 5,
    onDrop: (acceptedFiles) => {
      setUploadedFiles((prev) => [...prev, ...acceptedFiles]);
    },
    onDropRejected: (fileRejections) => {
      fileRejections.forEach(({ file, errors }) => {
        errors.forEach((error) => {
          if (error.code === 'file-too-large') {
            toast.error(`Arquivo ${file.name} é muito grande (máx. 5MB)`);
          } else if (error.code === 'file-invalid-type') {
            toast.error(`Tipo de arquivo ${file.type} não permitido`);
          }
        });
      });
    },
  });

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: CreateTicketInput) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Erro ao criar ticket');
        return;
      }

      // Upload images if any
      if (uploadedFiles.length > 0) {
        const formData = new FormData();
        uploadedFiles.forEach((file) => {
          formData.append('files', file);
        });
        formData.append('ticketId', result.id);

        const uploadResponse = await fetch('/api/uploads', {
          method: 'POST',
          body: formData,
        });

        if (!uploadResponse.ok) {
          toast.warning('Ticket criado, mas houve erro no upload das imagens');
        }
      }

      toast.success('Ticket criado com sucesso');
      reset();
      setUploadedFiles([]);
      setCreateTicketModalOpen(false);
      setSelectedTicketType(null);
    } catch (error) {
      toast.error('Erro ao criar ticket. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setUploadedFiles([]);
    setCreateTicketModalOpen(false);
    setSelectedTicketType(null);
  };

  const isUrgent = urgency === 'URGENTE' || urgency === 'URGENTISSIMO';

  return (
    <Dialog open={isCreateTicketModalOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedTicketType(null)}
              className="p-1"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <DialogTitle>
              {selectedTicketType === 'PROBLEM'
                ? 'Reportar um problema'
                : 'Solicitar apoio'}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="categoryId">Categoria</Label>
            <Select onValueChange={(value) => setValue('categoryId', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-sm text-destructive">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Assunto</Label>
            <Input
              id="title"
              placeholder="Descreva brevemente o problema ou solicitação"
              {...register('title')}
              className={errors.title ? 'border-destructive' : ''}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              {selectedTicketType === 'PROBLEM'
                ? 'Descreva com detalhes o problema'
                : 'Descreva com detalhes sua solicitação'}
            </Label>
            <Textarea
              id="description"
              placeholder="Forneça o máximo de detalhes possível para agilizar o atendimento..."
              className="min-h-[120px]"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Urgência</Label>
            <Select
              onValueChange={(value) => setValue('urgency', value as any)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a urgência" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NORMAL">Normal</SelectItem>
                <SelectItem value="IMPORTANTE">Importante</SelectItem>
                <SelectItem value="URGENTE">Urgente</SelectItem>
                <SelectItem value="URGENTISSIMO">Urgentíssimo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isUrgent && (
            <div className="space-y-2">
              <Label htmlFor="urgencyNote">
                Descreva a urgência da solicitação
              </Label>
              <Textarea
                id="urgencyNote"
                placeholder="Explique o motivo da urgência..."
                {...register('urgencyNote')}
                className={errors.urgencyNote ? 'border-destructive' : ''}
              />
              {errors.urgencyNote && (
                <p className="text-sm text-destructive">
                  {errors.urgencyNote.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label>Anexar imagens (opcional)</Label>
            <div
              {...getRootProps()}
              className={cn(
                'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors',
                isDragActive
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                  : 'border-border hover:border-brand-300'
              )}
            >
              <input {...getInputProps()} />
              <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {isDragActive
                  ? 'Solte as imagens aqui...'
                  : 'Arraste imagens ou clique para selecionar'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PNG, JPG, JPEG, WEBP (máx. 5MB por arquivo)
              </p>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Arquivos selecionados:</p>
                <div className="space-y-1">
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted rounded-lg"
                    >
                      <span className="text-sm truncate">{file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-600"
                      >
                        Remover
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                'Enviando...'
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Enviar
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
