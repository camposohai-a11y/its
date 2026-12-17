import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-password", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const functionName = "it-admin";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Método não permitido." }, { status: 405, headers: corsHeaders });
  if (req.headers.get("x-admin-password") !== "abrir") return Response.json({ error: "A palavra de acesso não foi reconhecida." }, { status: 401, headers: corsHeaders });
  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const { action, payload } = await req.json();
    if (action === "verify") return Response.json({ ok: true }, { headers: corsHeaders });
    if (action === "save") {
      const { error } = await client.from("it_records").upsert(payload);
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }
    if (action === "topic-save") {
      const name = String(payload.name ?? "").trim();
      if (!name) return Response.json({ error: "Informe o nome do tópico." }, { status: 400, headers: corsHeaders });
      const { error } = await client.from("it_topics").upsert({ id: payload.id, name });
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }
    if (action === "topic-delete") {
      if (payload.moveToTopicId === payload.id) return Response.json({ error: "Escolha outro tópico ou deixe as ITs sem tópico." }, { status: 400, headers: corsHeaders });
      const { error: moveError } = await client.from("it_records").update({ topic_id: payload.moveToTopicId ?? null }).eq("topic_id", payload.id);
      if (moveError) throw moveError;
      const { error } = await client.from("it_topics").delete().eq("id", payload.id);
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }
    if (action === "import") {
      const rows = payload as Record<string, unknown>[];
      const { data: existing, error: readError } = await client.from("it_records").select("*");
      if (readError) throw readError;
      const available = [...(existing ?? [])];
      const rowsToWrite = rows.map(row => {
        const matchIndex = available.findIndex(current => current.art_id === row.art_id && current.nome === row.nome && current.gerencias === row.gerencias && current.status === row.status && current.em_campo === row.em_campo && current.empresa === row.empresa && JSON.stringify(current.extras ?? {}) === JSON.stringify(row.extras ?? {}));
        if (matchIndex < 0) return row;
        const [match] = available.splice(matchIndex, 1);
        return { ...row, id: match.id, pdf_path: match.pdf_path, pdf_name: match.pdf_name, evidences: match.evidences ?? [], topic_id: match.topic_id ?? null };
      });
      const { error } = await client.from("it_records").upsert(rowsToWrite);
      if (error) throw error;
      return Response.json({ ok: true, count: rowsToWrite.length }, { headers: corsHeaders });
    }
    if (action === "evidence-upload") {
      if (!["application/pdf", "image/jpeg", "image/png"].includes(payload.contentType) || payload.content.length > 20 * 1024 * 1024) return Response.json({ error: "Tipo de arquivo inválido ou tamanho acima de 20 MB." }, { status: 400, headers: corsHeaders });
      const { data: row, error: readError } = await client.from("it_records").select("evidences").eq("id", payload.id).single();
      if (readError) throw readError;
      const path = `${payload.id}/${crypto.randomUUID()}`;
      const { error: uploadError } = await client.storage.from("it-evidence").upload(path, new Uint8Array(payload.content), { contentType: payload.contentType, upsert: false });
      if (uploadError) throw uploadError;
      const evidences = [...(row.evidences ?? []), { path, name: payload.name }];
      const { error } = await client.from("it_records").update({ evidences }).eq("id", payload.id);
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }
    if (action === "evidence-delete") {
      const { data: row, error: readError } = await client.from("it_records").select("evidences").eq("id", payload.id).single();
      if (readError) throw readError;
      const { error: storageError } = await client.storage.from("it-evidence").remove([payload.path]);
      if (storageError) throw storageError;
      const evidences = (row.evidences ?? []).filter((file: { path: string }) => file.path !== payload.path);
      const { error } = await client.from("it_records").update({ evidences }).eq("id", payload.id);
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }
    if (action === "evidence-url") {
      const { data, error } = await client.storage.from("it-evidence").createSignedUrl(payload.path, 120);
      if (error) throw error;
      return Response.json({ url: data.signedUrl }, { headers: corsHeaders });
    }
    if (action === "delete") {
      const { data: row, error: readError } = await client.from("it_records").select("pdf_path,evidences").eq("id", payload.id).maybeSingle();
      if (readError) throw readError;
      const { error } = await client.from("it_records").delete().eq("id", payload.id);
      if (error) throw error;
      if (row?.pdf_path) await client.storage.from("it-pdfs").remove([row.pdf_path]);
      if (row?.evidences?.length) await client.storage.from("it-evidence").remove(row.evidences.map((file: { path: string }) => file.path));
      return Response.json({ ok: true }, { headers: corsHeaders });
    }
    if (action === "upload") {
      const bytes = new Uint8Array(payload.content);
      const path = `${payload.id}/${crypto.randomUUID()}.pdf`;
      const { error: uploadError } = await client.storage.from("it-pdfs").upload(path, bytes, { contentType: "application/pdf", upsert: false });
      if (uploadError) throw uploadError;
      const { error } = await client.from("it_records").update({ pdf_path: path, pdf_name: payload.name }).eq("id", payload.id);
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }
    return Response.json({ error: "Ação desconhecida." }, { status: 400, headers: corsHeaders });
  } catch (error) {
    console.error(`[${functionName}] Operation failed`, error);
    return Response.json({ error: error instanceof Error ? error.message : "Erro interno." }, { status: 500, headers: corsHeaders });
  }
});
