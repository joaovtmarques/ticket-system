import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import docxConverter from 'docx-pdf';

const senhasSped = [
  'pantanal123',
  'brasil123',
  'pantera123',
  'amazonia123',
  'selva123',
  'guarani123',
  'araguaia123',
  'bope123',
  'xingu123',
];

function pickRandomPasswords(senhas: string[], quantidade: number): string[] {
  if (quantidade > senhas.length) {
    throw new Error('Não há senhas suficientes no array');
  }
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

    const variables = {
      dataDeHoje: today,
      senhaOfDia,
      senhaGda,
      senhaCite,
    };

    // 1. Carrega o DOCX base
    const templatePath = path.resolve('public', 'SERVIÇO.docx');
    const content = fs.readFileSync(templatePath, 'binary');

    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });
    doc.render(variables);

    // 2. Gera novo DOCX temporário
    const buf = doc.getZip().generate({ type: 'nodebuffer' });
    const tempDocx = path.resolve('public', 'servico', `${today}-temp.docx`);
    fs.writeFileSync(tempDocx, buf);

    // 3. Converte pra PDF
    const outputDir = path.resolve('public', 'servico', today);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    const outputPath = path.join(outputDir, 'SERVIÇO.pdf');

    await new Promise<void>((resolve, reject) => {
      docxConverter(tempDocx, outputPath, (err: any, result: any) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // 4. Apaga o temp.docx
    fs.unlinkSync(tempDocx);

    return NextResponse.json({
      ok: true,
      path: `/servico/${today}/SERVIÇO.pdf`,
    });
  } catch (err: any) {
    console.error('Erro ao gerar PDF:', err);
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
