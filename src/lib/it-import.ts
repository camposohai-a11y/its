import * as XLSX from "xlsx";
import { emptyRecord, type ITRecord } from "./it-types";
export const normalize = (value: unknown) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const aliases: Record<string, keyof ITRecord> = { "id da art": "artId", "art": "artId", "id art": "artId", "nome": "nome", "instrucao de trabalho": "nome", "nome da it": "nome", "gerencia": "gerencias", "gerencias": "gerencias", "status": "status", "it em campo": "emCampo", "em campo": "emCampo", "empresa": "empresa" };
export function parseWorkbook(data: ArrayBuffer): { records: ITRecord[]; headers: string[] } {
 const workbook = XLSX.read(data, { type: "array" });
 const rows: unknown[][] = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1, defval: "" });
 const headIndex = rows.findIndex(row => row.some(cell => aliases[normalize(cell)]));
 if (headIndex < 0) throw new Error("Não foi possível localizar os cabeçalhos reconhecidos.");
 const headers = rows[headIndex].map(v => String(v ?? "").trim());
 const records = rows.slice(headIndex + 1).filter(row => row.some(v => String(v ?? "").trim())).map(row => {
   const record = emptyRecord();
   headers.forEach((header, index) => { const value = String(row[index] ?? "").trim(), key = aliases[normalize(header)]; if (key && key !== "id" && key !== "extras") (record as unknown as Record<string, string>)[key] = value; else if (header) record.extras[header] = value; });
   return record;
 });
 return { records, headers };
}
export function duplicateGroups(records: ITRecord[]) { const byId = new Map<string, ITRecord[]>(); records.filter(r => r.artId).forEach(r => byId.set(r.artId, [...(byId.get(r.artId) ?? []), r])); return [...byId.values()].filter(group => group.length > 1); }
