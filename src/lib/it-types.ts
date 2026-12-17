export type ITTopic = {
  id: string;
  name: string;
  createdAt: string;
};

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
  topicId?: string;
  pdfPath?: string;
  pdfName?: string;
  evidences: { path: string; name: string }[];
};

export const emptyRecord = (): ITRecord => ({ id: crypto.randomUUID(), artId: "", nome: "", gerencias: "", status: "", emCampo: "", empresa: "", extras: {}, importedAt: new Date().toISOString(), evidences: [] });
