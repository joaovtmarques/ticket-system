import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';

const senhasSped = [
  'pantanal123',
  'brasil123',
  'pantera123',
  'amazonia123',
  'selva123',
  'guarani123',
  'araguaia123',
  'infantaria123',
  'xingu123',
  'infiltra123',
  'sufae123',
  'precede123',
  'caatinga123',
  'aguia123',
  'dragao123',
  'ipiranga123',
  'exercito123',
  'militar123',
];

function pickRandomPasswords(senhas: string[], quantidade: number): string[] {
  if (quantidade > senhas.length)
    throw new Error('Não há senhas suficientes no array');
  const shuffled = [...senhas].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, quantidade);
}

export async function GET() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [senhaOfDia, senhaGda, senhaCite] = pickRandomPasswords(
      senhasSped,
      3
    );

    const variables = { dataDeHoje: today, senhaOfDia, senhaGda, senhaCite };

    // Ler DOCX base
    const templatePath = path.resolve('public', 'SERVIÇO.docx');
    const content = fs.readFileSync(templatePath, 'binary');

    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    // Substituir variáveis
    doc.render(variables);

    // Salvar DOCX preenchido
    const outputDir = path.resolve('public', 'servico', today);
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    const outputDocxPath = path.join(outputDir, 'SERVIÇO.docx');
    const buf = doc.getZip().generate({ type: 'nodebuffer' });
    fs.writeFileSync(outputDocxPath, buf);

    return NextResponse.json({
      ok: true,
      path: `/servico/${today}/SERVIÇO.docx`, // apenas DOCX
    });
  } catch (err: any) {
    console.error('Erro ao gerar DOCX:', err);
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
