import { supabase, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/integrations/supabase/client";
import type { ITRecord, ITTopic } from "./it-types";

type Row = { id: string; art_id: string; nome: string; gerencias: string; status: string; em_campo: string; empresa: string; extras: Record<string, string>; pdf_path: string | null; pdf_name: string | null; evidences: { path: string; name: string }[] | null; topic_id: string | null; imported_at: string };
type TopicRow = { id: string; name: string; created_at: string };
export const ADMIN_WORD = "abrir";
const fromRow = (row: Row): ITRecord => ({ id: row.id, artId: row.art_id, nome: row.nome, gerencias: row.gerencias, status: row.status, emCampo: row.em_campo, empresa: row.empresa, extras: row.extras ?? {}, topicId: row.topic_id ?? undefined, pdfPath: row.pdf_path ?? undefined, pdfName: row.pdf_name ?? undefined, evidences: row.evidences ?? [], importedAt: row.imported_at });
const toRow = (record: ITRecord) => ({ id: record.id, art_id: record.artId, nome: record.nome, gerencias: record.gerencias, status: record.status, em_campo: record.emCampo, empresa: record.empresa, extras: record.extras, topic_id: record.topicId ?? null, pdf_path: record.pdfPath ?? null, pdf_name: record.pdfName ?? null, evidences: record.evidences ?? [], imported_at: record.importedAt });
export async function getRecords(): Promise<ITRecord[]> { const { data, error } = await supabase.from("it_records").select("*").order("art_id"); if (error) throw error; return (data as Row[]).map(fromRow); }
export async function getTopics(): Promise<ITTopic[]> { const { data, error } = await supabase.from("it_topics").select("*").order("name"); if (error) throw error; return (data as TopicRow[]).map(topic => ({ id: topic.id, name: topic.name, createdAt: topic.created_at })); }
async function adminAction<T>(action: string, payload: unknown): Promise<T> { const { data, error } = await supabase.functions.invoke("it-admin", { body: { action, payload }, headers: { "x-admin-password": ADMIN_WORD } }); if (error) throw new Error(error.message || "Falha ao comunicar com o serviço administrativo."); if (data?.error) throw new Error(data.error); return data as T; }
const toFilePayload = async (file: File) => ({ name: file.name, contentType: file.type || "application/octet-stream", content: Array.from(new Uint8Array(await file.arrayBuffer())) });
function uploadAction(action: string, payload: unknown, onProgress?: (progress: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `${SUPABASE_URL}/functions/v1/it-admin`);
    request.setRequestHeader("Content-Type", "application/json");
    request.setRequestHeader("apikey", SUPABASE_PUBLISHABLE_KEY);
    request.setRequestHeader("Authorization", `Bearer ${SUPABASE_PUBLISHABLE_KEY}`);
    request.setRequestHeader("x-admin-password", ADMIN_WORD);
    request.upload.onprogress = event => { if (event.lengthComputable) onProgress?.(Math.min(99, Math.round(event.loaded / event.total * 100))); };
    request.onerror = () => reject(new Error("Falha de conexão durante o envio do arquivo."));
    request.onabort = () => reject(new Error("O envio do arquivo foi cancelado."));
    request.onload = () => {
      let result: { error?: string } = {};
      try { result = JSON.parse(request.responseText); } catch { /* resposta sem JSON */ }
      if (request.status >= 200 && request.status < 300) { onProgress?.(100); resolve(); }
      else reject(new Error(result.error || `Falha ao enviar o arquivo (${request.status}).`));
    };
    request.send(JSON.stringify({ action, payload }));
  });
}
export async function saveRecord(record: ITRecord): Promise<void> { await adminAction("save", toRow(record)); }
export async function deleteRecord(id: string): Promise<void> { await adminAction("delete", { id }); }
export async function saveTopic(topic: Pick<ITTopic, "id" | "name">): Promise<void> { await adminAction("topic-save", topic); }
export async function deleteTopic(id: string, moveToTopicId: string | null): Promise<void> { await adminAction("topic-delete", { id, moveToTopicId }); }
export async function uploadPdf(id: string, file: File, onProgress?: (progress: number) => void): Promise<void> { await uploadAction("upload", { id, ...await toFilePayload(file) }, onProgress); }
export async function addEvidence(id: string, file: File, onProgress?: (progress: number) => void): Promise<void> { await uploadAction("evidence-upload", { id, ...await toFilePayload(file) }, onProgress); }
export async function deleteEvidence(id: string, path: string): Promise<void> { await adminAction("evidence-delete", { id, path }); }
export async function getEvidenceUrl(path: string): Promise<string> { const result = await adminAction<{ url: string }>("evidence-url", { path }); return result.url; }
export function pdfUrl(path: string): string { return supabase.storage.from("it-pdfs").getPublicUrl(path).data.publicUrl; }
export { toRow };
