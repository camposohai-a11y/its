import { supabase } from "@/integrations/supabase/client";
import type { ITRecord } from "./it-types";

type Row = { id: string; art_id: string; nome: string; gerencias: string; status: string; em_campo: string; empresa: string; extras: Record<string, string>; pdf_path: string | null; pdf_name: string | null; evidences: { path: string; name: string }[] | null; imported_at: string };
export const ADMIN_WORD = "abrir";
const fromRow = (row: Row): ITRecord => ({ id: row.id, artId: row.art_id, nome: row.nome, gerencias: row.gerencias, status: row.status, emCampo: row.em_campo, empresa: row.empresa, extras: row.extras ?? {}, pdfPath: row.pdf_path ?? undefined, pdfName: row.pdf_name ?? undefined, evidences: row.evidences ?? [], importedAt: row.imported_at });
const toRow = (record: ITRecord) => ({ id: record.id, art_id: record.artId, nome: record.nome, gerencias: record.gerencias, status: record.status, em_campo: record.emCampo, empresa: record.empresa, extras: record.extras, pdf_path: record.pdfPath ?? null, pdf_name: record.pdfName ?? null, evidences: record.evidences ?? [], imported_at: record.importedAt });
export async function getRecords(): Promise<ITRecord[]> { const { data, error } = await supabase.from("it_records").select("*").order("art_id"); if (error) throw error; return (data as Row[]).map(fromRow); }
async function adminAction<T>(action: string, payload: unknown): Promise<T> { const { data, error } = await supabase.functions.invoke("it-admin", { body: { action, payload }, headers: { "x-admin-password": ADMIN_WORD } }); if (error) throw new Error(error.message || "Falha ao comunicar com o serviço administrativo."); if (data?.error) throw new Error(data.error); return data as T; }
const filePayload = async (file: File) => ({ name: file.name, contentType: file.type || "application/octet-stream", content: Array.from(new Uint8Array(await file.arrayBuffer())) });
export async function saveRecord(record: ITRecord): Promise<void> { await adminAction("save", toRow(record)); }
export async function deleteRecord(id: string): Promise<void> { await adminAction("delete", { id }); }
export async function uploadPdf(id: string, file: File): Promise<void> { await adminAction("upload", { id, ...await filePayload(file) }); }
export async function addEvidence(id: string, file: File): Promise<void> { await adminAction("evidence-upload", { id, ...await filePayload(file) }); }
export async function deleteEvidence(id: string, path: string): Promise<void> { await adminAction("evidence-delete", { id, path }); }
export async function getEvidenceUrl(path: string): Promise<string> { const result = await adminAction<{ url: string }>("evidence-url", { path }); return result.url; }
export function pdfUrl(path: string): string { return supabase.storage.from("it-pdfs").getPublicUrl(path).data.publicUrl; }
export { toRow };