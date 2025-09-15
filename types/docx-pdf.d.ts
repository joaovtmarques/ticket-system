// types/docx-pdf.d.ts
declare module 'docx-pdf' {
  function convert(
    inputPath: string,
    outputPath: string,
    callback: (err?: Error) => void
  ): void;
  export = convert;
}
