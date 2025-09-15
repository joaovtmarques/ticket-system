'use client';

import { Button } from '@/components/ui/button';
import { useState } from 'react';

export default function Service() {
  const [pdfPath, setPdfPath] = useState('');

  const handleGenerate = async () => {
    const res = await fetch('/api/generate-pdf');
    const data = await res.json();
    if (data.ok) {
      alert('Arquivo de serviço gerado!');
      window.open(data.path, '_blank');
    } else {
      alert('Erro: ' + data.error);
    }
  };

  return (
    <div className="space-y-4">
      <Button onClick={handleGenerate}>Gerar PDF do Serviço</Button>
      {pdfPath && (
        <a
          href={pdfPath}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline"
        >
          Abrir PDF gerado
        </a>
      )}
    </div>
  );
}
