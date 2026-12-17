import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2, Save, LockKeyhole, FileText, Image, FolderPlus, Pencil } from "lucide-react";
import { FileDropzone } from "@/components/it/FileDropzone";
import { addEvidence, deleteEvidence, deleteRecord, deleteTopic, getRecords, getTopics, saveRecord, saveTopic, uploadPdf } from "@/lib/it-api";
import { emptyRecord, type ITRecord, type ITTopic } from "@/lib/it-types";

export default function Admin() {
  const [records, setRecords] = useState<ITRecord[]>([]);
  const [topics, setTopics] = useState<ITTopic[]>([]);
  const [draft, setDraft] = useState<ITRecord | null>(null);
  const [topicDraft, setTopicDraft] = useState<ITTopic | null>(null);
  const [topicToDelete, setTopicToDelete] = useState<ITTopic | null>(null);
  const [moveToTopicId, setMoveToTopicId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [word, setWord] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    try {
      const [items, groups] = await Promise.all([getRecords(), getTopics()]);
      setRecords(items);
      setTopics(groups);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível carregar a biblioteca.");
    }
  };
  useEffect(() => {
    if (open) {
      setLoading(true);
      refresh().finally(() => setLoading(false));
    }
  }, [open]);

  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    setMessage("");
    try {
      await fn();
      await refresh();
      setMessage("Alterações salvas.");
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível concluir a operação.");
      return false;
    }
  };

  const finishUpload = async (fn: () => Promise<void>) => {
    setError("");
    setMessage("");
    await fn();
    await refresh();
    setMessage("Arquivo enviado e salvo no Supabase.");
  };

  if (!open) return <main className="min-h-screen bg-[#f4f7f3] px-4 py-10 text-[#18332b]"><div className="mx-auto max-w-md"><Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#43866a]"><ArrowLeft size={17}/> Biblioteca</Link><section className="mt-8 rounded-3xl border border-[#dce6df] bg-white p-7 shadow-sm"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8f2eb] text-[#176b4b]"><LockKeyhole/></div><p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-[#43866a]">Área administrativa</p><h1 className="mt-2 text-3xl font-bold">Acesso de manutenção</h1><p className="mt-3 text-sm leading-relaxed text-[#5d7168]">Digite a palavra de acesso para abrir o painel.</p><label className="mt-6 block text-sm font-semibold" htmlFor="access-word">Palavra de acesso</label><input id="access-word" value={word} onChange={e=>setWord(e.target.value)} onKeyDown={e=>e.key==="Enter"&&word.trim().toLowerCase()==="abrir"&&setOpen(true)} className="mt-2 h-12 w-full rounded-xl border border-[#cbd9d0] px-4"/><button onClick={()=>word.trim().toLowerCase()==="abrir"?setOpen(true):setError("Palavra não reconhecida.")} className="mt-4 min-h-12 w-full rounded-xl bg-[#176b4b] font-semibold text-white">Abrir painel</button>{error&&<p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}</section><p className="mt-3 text-xs text-[#63776d]">A palavra é apenas uma barreira simples, não um controle de acesso seguro.</p></div></main>;

  return <main className="min-h-screen bg-[#f4f7f3] px-4 py-7 text-[#18332b] md:px-8"><div className="mx-auto max-w-5xl"><div className="flex justify-between"><Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#43866a]"><ArrowLeft size={17}/> Biblioteca</Link><button onClick={()=>{setOpen(false);setWord("");}} className="text-sm font-semibold text-[#43866a]">Fechar painel</button></div><div className="mt-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#43866a]">Manutenção ocasional</p><h1 className="mt-2 text-3xl font-bold">Gerenciar biblioteca</h1><p className="mt-2 text-sm text-[#65786e]">Organize tópicos e associe as ITs, documentos e evidências.</p></div>{error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}{message&&<p role="status" className="mt-4 rounded-lg bg-[#e8f2eb] p-3 text-sm text-[#315d47]">{message}</p>}

  <section className="mt-6 rounded-2xl border border-[#dce6df] bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">Tópicos</h2><p className="mt-1 text-sm text-[#6d8176]">Crie categorias para organizar as instruções.</p></div><button onClick={()=>setTopicDraft({id:crypto.randomUUID(),name:"",createdAt:new Date().toISOString()})} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#176b4b] px-3 font-semibold text-white"><FolderPlus size={17}/>Novo tópico</button></div>{topicDraft&&<form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={async e=>{e.preventDefault();if(await run(()=>saveTopic(topicDraft)))setTopicDraft(null);}}><input autoFocus required maxLength={100} aria-label="Nome do tópico" placeholder="Nome do tópico" value={topicDraft.name} onChange={e=>setTopicDraft({...topicDraft,name:e.target.value})} className="h-11 min-w-0 flex-1 rounded-lg border px-3"/><button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#176b4b] px-4 font-semibold text-white"><Save size={16}/>Salvar tópico</button><button type="button" onClick={()=>setTopicDraft(null)} className="min-h-11 rounded-xl border px-4">Cancelar</button></form>}<div className="mt-4 grid gap-2 sm:grid-cols-2">{topics.map(topic=>{const count=records.filter(record=>record.topicId===topic.id).length;return <div key={topic.id} className="flex items-center gap-3 rounded-xl border border-[#e3ebe5] p-3"><div className="min-w-0 flex-1"><strong className="block truncate">{topic.name}</strong><span className="text-xs text-[#6d8176]">{count} {count===1?"IT":"ITs"}</span></div><button aria-label={`Editar tópico ${topic.name}`} onClick={()=>setTopicDraft({...topic})} className="rounded-lg p-2 text-[#315d47] hover:bg-[#eef4ef]"><Pencil size={16}/></button><button aria-label={`Excluir tópico ${topic.name}`} onClick={()=>{setTopicToDelete(topic);setMoveToTopicId("");}} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 size={17}/></button></div>;})}{topics.length===0&&<p className="text-sm text-[#6d8176]">Nenhum tópico cadastrado.</p>}</div></section>

  <div className="mt-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">Instruções de trabalho</h2><p className="mt-1 text-sm text-[#65786e]">Cadastre uma IT e associe-a a um tópico.</p></div><button onClick={()=>setDraft(emptyRecord())} className="min-h-11 rounded-xl bg-[#176b4b] px-4 font-semibold text-white">Nova IT</button></div>{draft&&<form className="mt-4 grid gap-3 rounded-2xl border border-[#dce6df] bg-white p-5 sm:grid-cols-2" onSubmit={async e=>{e.preventDefault();if(await run(()=>saveRecord(draft)))setDraft(null);}}><h3 className="font-bold sm:col-span-2">{records.some(r=>r.id===draft.id)?"Editar IT":"Cadastrar IT"}</h3><label className="text-sm font-semibold">ID da IT<input required value={draft.artId} onChange={e=>setDraft({...draft,artId:e.target.value})} className="mt-1 h-11 w-full rounded-lg border px-3 font-normal"/></label><label className="text-sm font-semibold">Título da IT<input required value={draft.nome} onChange={e=>setDraft({...draft,nome:e.target.value})} className="mt-1 h-11 w-full rounded-lg border px-3 font-normal"/></label><label className="text-sm font-semibold sm:col-span-2">Tópico<select value={draft.topicId??""} onChange={e=>setDraft({...draft,topicId:e.target.value||undefined})} className="mt-1 h-11 w-full rounded-lg border bg-white px-3 font-normal"><option value="">Sem tópico</option>{topics.map(topic=><option key={topic.id} value={topic.id}>{topic.name}</option>)}</select></label><fieldset className="sm:col-span-2"><legend className="text-sm font-semibold">IT em campo <span className="text-red-700">*</span></legend><div className="mt-2 grid grid-cols-2 gap-3">{(["Sim","Não"] as const).map(value=><label key={value} className="cursor-pointer"><input className="peer sr-only" type="radio" name="emCampo" value={value} required checked={draft.emCampo===value} onChange={()=>setDraft({...draft,emCampo:value})}/><span className="flex min-h-12 items-center justify-center rounded-xl border border-[#cbd9d0] bg-white text-base font-semibold text-[#315d47] transition peer-checked:border-[#176b4b] peer-checked:bg-[#176b4b] peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-[#176b4b]/20">{value}</span></label>)}</div></fieldset><div className="flex gap-2 sm:col-span-2"><button className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#176b4b] px-4 font-semibold text-white"><Save size={16}/> Salvar IT</button><button type="button" onClick={()=>setDraft(null)} className="rounded-xl border px-4">Cancelar</button></div></form>}

  <section className="mt-5 rounded-2xl border border-[#dce6df] bg-white p-5"><div className="flex justify-between"><h2 className="font-bold">Biblioteca</h2><span className="text-sm text-[#6d8176]">{loading?"Carregando…":`${records.length} ITs`}</span></div><div className="mt-3 space-y-3">{records.map(r=><article key={r.id} className="rounded-xl border border-[#e3ebe5] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><strong className="block">{r.nome||"IT sem título"}</strong><span className="text-sm text-[#43866a]">ID {r.artId||"—"} · {topics.find(topic=>topic.id===r.topicId)?.name||"Sem tópico"}</span></div><div className="flex gap-2"><button onClick={()=>setDraft({...r})} className="min-h-10 rounded-lg border px-3 text-sm font-semibold">Editar</button><button aria-label={`Excluir ${r.nome}`} onClick={()=>{if(window.confirm(`Excluir a IT “${r.nome}” e seus arquivos?`))run(()=>deleteRecord(r.id));}} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 size={18}/></button></div></div><div className="mt-4 grid gap-4 md:grid-cols-2"><div className="rounded-xl bg-[#f4f8f4] p-3"><p className="flex items-center gap-2 text-sm font-bold"><FileText size={16}/>Documentação da IT</p><p className="mt-1 truncate text-xs text-[#64776c]">{r.pdfName||"Nenhum PDF cadastrado"}</p><FileDropzone id={`it-pdf-${r.id}`} kind="pdf" accept="application/pdf,.pdf" title={r.pdfName?"Arraste para substituir o PDF":"Arraste o PDF da IT aqui"} buttonText={r.pdfName?"Substituir PDF":"Enviar PDF"} onUpload={(file,onProgress)=>finishUpload(()=>uploadPdf(r.id,file,onProgress))}/></div><div className="rounded-xl bg-[#f4f8f4] p-3"><p className="flex items-center gap-2 text-sm font-bold"><Image size={16}/>Evidências de treinamento</p><p className="mt-1 text-xs text-[#64776c]">{r.evidences.length} arquivo(s) · PDF, JPG ou PNG</p><FileDropzone id={`it-evidence-${r.id}`} kind="evidence" accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" title="Arraste a evidência aqui" buttonText="Adicionar evidência" onUpload={(file,onProgress)=>finishUpload(()=>addEvidence(r.id,file,onProgress))}/>{r.evidences.length>0&&<ul className="mt-3 space-y-2">{r.evidences.map(file=><li key={file.path} className="flex items-center justify-between gap-2 text-xs"><span className="truncate">{file.name}</span><button aria-label={`Excluir evidência ${file.name}`} onClick={()=>{if(window.confirm(`Excluir a evidência “${file.name}”?`))run(()=>deleteEvidence(r.id,file.path));}} className="shrink-0 rounded p-1 text-red-700 hover:bg-red-50"><Trash2 size={14}/></button></li>)}</ul>}</div></div></article>)}</div>{!loading&&records.length===0&&<p className="py-10 text-center text-sm text-[#63776d]">Nenhuma IT cadastrada. Use “Nova IT” para adicionar a primeira.</p>}</section>

  {topicToDelete&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="delete-topic-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="delete-topic-title" className="text-xl font-bold">Excluir “{topicToDelete.name}”?</h2><p className="mt-2 text-sm text-[#5d7168]">As {records.filter(record=>record.topicId===topicToDelete.id).length} ITs associadas serão movidas para a opção escolhida. Os registros e arquivos não serão apagados.</p><label className="mt-4 block text-sm font-semibold">Destino das ITs<select value={moveToTopicId} onChange={e=>setMoveToTopicId(e.target.value)} className="mt-1 h-11 w-full rounded-lg border bg-white px-3 font-normal"><option value="">Sem tópico</option>{topics.filter(topic=>topic.id!==topicToDelete.id).map(topic=><option key={topic.id} value={topic.id}>{topic.name}</option>)}</select></label><div className="mt-5 flex flex-wrap justify-end gap-2"><button onClick={()=>setTopicToDelete(null)} className="min-h-10 rounded-lg border px-4 font-semibold">Cancelar</button><button onClick={async()=>{const deleted=await run(()=>deleteTopic(topicToDelete.id,moveToTopicId||null));if(deleted)setTopicToDelete(null);}} className="min-h-10 rounded-lg bg-red-700 px-4 font-semibold text-white">Mover ITs e excluir tópico</button></div></section></div>}
  <p className="mt-4 text-xs text-[#63776d]">Aviso: a palavra de acesso “abrir” é pública no código do site. Qualquer visitante pode abrir este painel e alterar documentos. Não armazene informações confidenciais ou evidências pessoais sem configurar autenticação real.</p></div></main>;
}
