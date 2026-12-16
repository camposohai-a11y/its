import { useState } from "react";
import { LoaderCircle, Upload } from "lucide-react";
import { Progress } from "@/components/ui/progress";

type FileDropzoneProps = {
  id: string;
  kind: "pdf" | "evidence";
  accept: string;
  title: string;
  buttonText: string;
  onUpload: (file: File, onProgress: (progress: number) => void) => Promise<void>;
};

function isValidFile(file: File, kind: FileDropzoneProps["kind"]) {
  const name = file.name.toLowerCase();
  if (kind === "pdf") return file.type === "application/pdf" || name.endsWith(".pdf");
  return file.type === "application/pdf" || file.type === "image/jpeg" || file.type === "image/png" || /\.(pdf|jpe?g|png)$/.test(name);
}

export function FileDropzone({ id, kind, accept, title, buttonText, onUpload }: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [uploadedName, setUploadedName] = useState("");

  const startUpload = async (file?: File) => {
    if (!file || uploading) return;
    setError("");
    setUploadedName("");
    if (!isValidFile(file, kind)) {
      setError(kind === "pdf" ? "Selecione um arquivo PDF." : "Selecione um PDF, JPG ou PNG.");
      return;
    }
    setUploading(true);
    setProgress(0);
    try {
      await onUpload(file, setProgress);
      setUploadedName(file.name);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível enviar o arquivo.");
    } finally {
      setUploading(false);
    }
  };

  return <div>
    <label
      htmlFor={id}
      onDragEnter={event => { event.preventDefault(); setDragging(true); }}
      onDragOver={event => { event.preventDefault(); setDragging(true); }}
      onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
      onDrop={event => { event.preventDefault(); setDragging(false); void startUpload(event.dataTransfer.files[0]); }}
      className={`flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition ${uploading ? "cursor-not-allowed border-[#b9cec0] bg-[#f4f8f4]" : dragging ? "border-[#176b4b] bg-[#e8f2eb]" : "border-[#b9cec0] bg-white hover:border-[#43866a] hover:bg-[#f7faf7]"}`}
    >
      <input id={id} type="file" accept={accept} disabled={uploading} className="sr-only" onChange={event => { void startUpload(event.target.files?.[0]); event.target.value = ""; }} />
      {uploading ? <LoaderCircle className="animate-spin text-[#176b4b]" size={22} /> : <Upload className="text-[#43866a]" size={22} />}
      <span className="mt-2 text-sm font-semibold text-[#315d47]">{uploading ? "Enviando arquivo…" : dragging ? "Solte o arquivo aqui" : title}</span>
      {!uploading && <span className="mt-1 text-xs text-[#63776d]">Arraste o arquivo ou toque para escolher · {buttonText}</span>}
    </label>
    {uploading && <div className="mt-3" aria-live="polite"><div className="mb-1 flex justify-between text-xs font-medium text-[#456252]"><span>{progress < 100 ? "Enviando e salvando no Supabase…" : "Salvamento concluído"}</span><span>{progress}%</span></div><Progress value={progress} className="h-2 bg-[#dce6df] [&>div]:bg-[#176b4b]"/></div>}
    {uploadedName && !uploading && <p className="mt-2 truncate text-xs font-medium text-[#176b4b]" role="status">Arquivo enviado: {uploadedName}</p>}
    {error && <p className="mt-2 text-xs font-medium text-red-800" role="alert">{error}</p>}
  </div>;
}
