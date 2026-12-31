import { matchesPaper, type Paper } from "./publication-query";

export const contexts = ["Monograph", "Receptor", "Structure", "Guide", "News"] as const;
export type Context = typeof contexts[number];
export type MetadataFields = {title:string; authors?:string; journal?:string; year?:string; doi?:string};
export type RecordEntry = Omit<Paper,"uses"> & {
  fields?: MetadataFields;
  uses: {name:string; path:string; context:Context; compounds:string[]}[];
};
export const empty = {q:"", compound:"", kind:"", context:"", shared:"", record:"", view:"", track:"", decade:"", order:""};
export type Filters = typeof empty;

export function fragment(filters: Filters) {
  return "#" + new URLSearchParams(Object.entries(filters).filter(([,v])=>v)).toString();
}

export function fromHash(hash: string): Filters {
  const params = new URLSearchParams(hash.slice(1));
  return Object.fromEntries(Object.keys(empty).map(k=>[k,params.get(k) ?? ""])) as Filters;
}

export function includesRecord(r: RecordEntry, f: Filters) {
  if (f.record) return r.id === f.record;
  if (f.shared && r.uses.length < 2) return false;
  if (f.kind && !r.id.startsWith(f.kind+" ")) return false;
  // Both filters must describe the same citation.
  if (!r.uses.some(u=>(!f.context || u.context===f.context) &&
      (!f.compound || u.compounds.includes(f.compound)))) return false;
  const doi = f.q.trim().replace(/^(https:\/\/doi\.org\/|doi\s*:?\s*)/i,"");
  return !f.q || doi.toLowerCase()===r.fields?.doi?.toLowerCase() ||
    matchesPaper({...r,label:[r.label,...Object.values(r.fields ?? {}),...r.uses.flatMap(u=>u.compounds)].join(" ")},f.q);
}

export const compounds = (r: RecordEntry) => [...new Set(r.uses.flatMap(u=>u.compounds))];

function csv(value: string) {
  const safe = /^\s*[=+@-]/.test(value) ? "'"+value : value;
  return '"'+safe.replaceAll('"','""')+'"';
}

function tex(value: string) {
  return value.replace(/[\\{}%&_#$~^]/g,c=>({
    "\\":"\\textbackslash{}", "~":"\\textasciitilde{}", "^":"\\textasciicircum{}"
  }[c] ?? "\\"+c));
}

export type Format = "CSV" | "RIS" | "BibTeX";
export function serialize(rows: RecordEntry[], format: Format) {
  const lines = format==="CSV" ? ["Identifier,Title,Byline,Journal,Year,DOI,URL,Compounds,Citing pages"] : [];
  for (const r of rows) {
    const {title="", authors="", journal="", year="", doi=""} = r.fields ?? {};
    if (format==="CSV") {
      lines.push([r.id,title,authors,journal,year,doi,r.href,compounds(r).join("; "),
        r.uses.map(u=>"https://peptides.info"+u.path).join("; ")].map(csv).join(","));
      continue;
    }
    // Europe PMC supplies a display byline. Preserve group names and suffixes intact.
    const note = [r.id,authors].filter(Boolean).join(" · ");
    const article = !!journal && !r.id.startsWith("Trial ");
    if (format==="RIS") {
      lines.push("TY  - "+(article?"JOUR":"GEN"));
      for (const [tag,v] of Object.entries({TI:title,JO:journal,PY:year,DO:doi,UR:r.href,N1:note}))
        if (v) lines.push(tag+"  - "+v.replace(/[\r\n]+/g," "));
      lines.push("ER  - ","");
    } else {
      const key = r.id.replace(/[^A-Za-z0-9:.-]/g,"_");
      lines.push("@"+(article?"article":"misc")+"{"+key+",");
      for (const [tag,v] of Object.entries({title,journal,year,doi,url:r.href,note}))
        if (v) lines.push("  "+tag+" = {"+tex(v)+"},");
      lines.push("}","");
    }
  }
  return lines.join("\r\n")+"\r\n";
}
