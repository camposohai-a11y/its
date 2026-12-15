export type ITRecord = {
  id: string;
  artId: string;
  nome: string;
  gerencias: string;
  status: string;
  emCampo: string;
  empresa: string;
  extras: Record<string, string>;
  importedAt: string;
  pdf?: Blob;
  pdfName?: string;
};

export const emptyRecord = (): ITRecord => ({ id: crypto.randomUUID(), artId: "", nome: "", gerencias: "", status: "", emCampo: "", empresa: "", extras: {}, importedAt: new Date().toISOString() });
