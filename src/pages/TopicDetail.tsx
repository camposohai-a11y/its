import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { getRecords, getTopics } from "@/lib/it-api";
import type { ITRecord, ITTopic } from "@/lib/it-types";

export default function TopicDetail() {
  const { id = "" } = useParams();
  const [records, setRecords] = useState<ITRecord[]>([]);
  const [topics, setTopics] = useState<ITTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    setLoading(true);
    Promise.all([getRecords(), getTopics()]).then(([items, groups]) => { setRecords(items); setTopics(groups); }).catch(e => setError(e instanceof Error ? e.message : "Não foi possível carregar o tópico.")).finally(() => setLoading(false));
  }, [id]);
  const topic = topics.find(item => item.id === id);
  const unassigned = id === "unassigned";
  const title = unassigned ? "Sem tópico" : topic?.name;
  const items = useMemo(() => records.filter(record => unassigned ? !record.topicId : record.topicId === id), [records, id, unassigned]);
  return <main className="min-h-screen bg-[#f4f7f3] px-4 py-6 text-[#18332b] sm:px-5 sm:py-8"><div className="mx-auto max-w-4xl"><Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#43866a]"><ArrowLeft size={17}/> Todos os tópicos</Link>{loading?<div className="mt-5 rounded-2xl bg-white p-8 text-center text-[#63776d]">Carregando tópico…</div>:error?<div role="alert" className="mt-5 rounded-xl bg-red-50 p-5 text-sm text-red-900">Não foi possível carregar este tópico. {error}</div>:!title?<div className="mt-5 rounded-2xl bg-white p-8 text-center">Tópico não encontrado.</div>:<><header className="mt-4 rounded-3xl border border-[#dce6df] bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#43866a]">Tópico</p><h1 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h1><p className="mt-2 text-sm text-[#63776d]">{items.length} {items.length===1?"instrução de trabalho":"instruções de trabalho"}</p></header><div className="mt-6 flex items-center justify-between"><h2 className="font-bold">ITs deste tópico</h2></div>{items.length?<div className="mt-3 space-y-2">{items.map(record=><Link key={record.id} to={`/it/${record.id}`} className="group flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-[#dce6df] bg-white px-4 py-3 transition hover:border-[#8eb5a0] hover:shadow-sm sm:px-5"><div className="min-w-0"><h3 className="truncate text-base font-bold sm:text-lg">{record.nome||"IT sem título"}</h3><p className="mt-1 text-sm font-semibold text-[#43866a]">ID {record.artId||"—"}</p></div><span className="flex shrink-0 items-center gap-2 text-xs text-[#63776d] sm:text-sm"><FileText size={16}/>{record.pdfPath?"PDF disponível":"Sem PDF"}<ArrowUpRight size={17} className="ml-1 text-[#789187] group-hover:text-[#176b4b]"/></span></Link>)}</div>:<div className="mt-3 rounded-2xl border border-dashed border-[#cbd9d0] bg-white px-6 py-12 text-center"><BookOpen className="mx-auto text-[#72a187]" size={30}/><h3 className="mt-3 font-bold">Nenhuma IT neste tópico</h3><p className="mt-2 text-sm text-[#687c72]">Quando ITs forem associadas a este tópico, elas aparecerão aqui.</p></div>}</>}</div></main>;
}
