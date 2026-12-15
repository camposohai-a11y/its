import { supabase } from "@/integrations/supabase/client";
import type { ITRecord } from "./it-types";

type Row = { id: string; art_id: string; nome: string; gerencias: string; status: string; em_campo: string; empresa: string; extras: Record<string, string>; pdf_path: string | null; pdf_name: string | null; imported_at: string };
const fromRow = (row: Row): ITRecord => ({ id: row.id, artId: row.art_id, nome: row.nome, gerencias: row.gerencias, status: row.status, emCampo: row.em_campo, empresa: row.empresa, extras: row.extras ?? {}, pdfPath: row.pdf_path ?? undefined, pdfName: row.pdf_name ?? undefined, importedAt: row.imported_at });
const toRow = (record: ITRecord) => ({ id: record.id, art_id: record.artId, nome: record.nome, gerencias: record.gerencias, status: record.status, em_campo: record.emCampo, empresa: record.empresa, extras: record.extras, pdf_path: record.pdfPath ?? null, pdf_name: record.pdfName ?? null, imported_at: record.importedAt });

export async function getRecords(): Promise<ITRecord[]> {
  const { data, error } = await supabase.from("it_records").select("*").order("art_id");
  if (error) throw error;
  return (data as Row[]).map(fromRow);
}

async function adminAction<T>(password: string, action: string, payload: unknown): Promise<T> {
  const { data, error } = await supabase.functions.invoke("it-admin", { body: { action, payload }, headers: { "x-admin-password": password } });
  if (error) throw new Error(error.message || "Falha ao comunicar com o serviço administrativo.");
  if (data?.error) throw new Error(data.error);
  return data as T;
}

export async function saveRecord(record: ITRecord, password: string): Promise<void> { await adminAction(password, "save", toRow(record)); }
export async function saveRecords(records: ITRecord[], password: string): Promise<void> { await adminAction(password, "import", records.map(toRow)); }
export async function deleteRecord(id: string, password: string): Promise<void> { await adminAction(password, "delete", { id }); }
export async function uploadPdf(id: string, file: File, password: string): Promise<void> { await adminAction(password, "upload", { id, name: file.name, contentType: file.type || "application/pdf", content: await file.arrayBuffer().then(buffer => Array.from(new Uint8Array(buffer))) }); }
export function pdfUrl(path: string): string { return supabase.storage.from("it-pdfs").getPublicUrl(path).data.publicUrl; }
export { toRow };
