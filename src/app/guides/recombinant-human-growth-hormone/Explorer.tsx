"use client";

import { useEffect, useRef, useState } from "react";
import data from "./trace.json";
import st from "./portrait.module.css";

// UniProt P01241, canonical precursor. RCSB 3HHR CA coordinates in Å, rounded to 0.1 Å.
// Keep author residue numbers: never interpolate through an unresolved position.
const chain = data.seq.slice(26);
const helices = [[9,34],[72,92],[106,128],[155,184]];
const bridges = [[53,165],[182,189]];
const letters = "ACDEFGHIKLMNPQRSTVWY";
const names = "Alanine Cysteine Aspartate Glutamate Phenylalanine Glycine Histidine Isoleucine Lysine Leucine Methionine Asparagine Proline Glutamine Arginine Serine Threonine Valine Tryptophan Tyrosine".split(" ");
const modelled = new Set(data.chains.A.map(p => p[0]));
const helix = (n: number) => helices.findIndex(([a,b]) => n >= a && n <= b);
const colors = ["#ffc970","#ffe7ae","#f6a951","#ffdfa0"];

export function Explorer() {
  const [n, select] = useState(53);
  const [angle, turn] = useState(0);
  const [both, complex] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const partner = bridges.find(pair => pair.includes(n))?.find(i => i !== n);
  const h = helix(n);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const a = angle * Math.PI / 180;
    const scale = both ? 7.4 : 14;
    const layers: { depth: number; draw: () => void }[] = [];
    ctx.clearRect(0,0,1000,800);
    const project = ([i,x,y,z]: number[]) => {
      x -= both ? 28 : 47;
      y -= both ? 22 : 24;
      z -= 14;
      return { i, x: 500 + scale * (z*Math.cos(a) + y*Math.sin(a)),
        y: 400 - scale*x, depth: y*Math.cos(a) - z*Math.sin(a) };
    };
    for (const [key, points] of Object.entries(data.chains)) {
      if (!both && key !== "A") continue;
      const trace = points.map(project);
      trace.forEach((p,j) => {
        const q = trace[j-1];
        if (!q || p.i !== q.i+1) return;
        const k = helix(p.i);
        const stroke = key === "B" ? "#85d4ce" : key === "C" ? "#c0a7e0" : k < 0 ? "#d38e68" : colors[k];
        const width = key !== "A" ? 8 : (k < 0 ? 10 : 20) * (both ? 0.66 : 1);
        layers.push({depth:(p.depth+q.depth)/2, draw: () => {
          ctx.beginPath(); ctx.moveTo(q.x,q.y); ctx.lineTo(p.x,p.y); ctx.lineCap="round";
          ctx.strokeStyle="#241532"; ctx.lineWidth=width+3; ctx.stroke();
          ctx.globalAlpha=Math.max(.43, Math.min(1,.78+p.depth*.012));
          ctx.strokeStyle=stroke; ctx.lineWidth=width; ctx.stroke();
          ctx.globalAlpha=1;
        }});
      });
    }
    layers.sort((a,b)=>a.depth-b.depth).forEach(item=>item.draw());
    for (const [i,j] of bridges) {
      const [p,q] = [i,j].map(v=>project(data.chains.A.find(t=>t[0]===v)!));
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y);
      ctx.strokeStyle="#ff8596"; ctx.lineWidth=5; ctx.stroke();
    }
    const point = data.chains.A.find(p=>p[0]===n);
    if (point) {
      const p=project(point);
      ctx.beginPath(); ctx.arc(p.x,p.y,17,0,Math.PI*2);
      ctx.fillStyle="#311d39"; ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle="white"; ctx.stroke();
    }
  },[angle,both,n]);

  return <div className={st.explorer}>
    <div className={st.stage}>
      <div className={st.controls}>
        <button aria-pressed={!both} onClick={()=>complex(false)}>Hormone</button>
        <button aria-pressed={both} onClick={()=>complex(true)}>With receptors</button>
      </div>
      <canvas width={1000} height={800} ref={canvas} role="img"
        aria-label={both ? "Gold hormone between two receptor domains in teal and lilac" : "Growth hormone backbone with four gold helices and two pink disulfide connectors"} />
      <label>Rotate <input type="range" min="-180" max="180" value={angle} onChange={e=>turn(Number(e.target.value))} /> {angle}°</label>
      <small>3HHR · Cα trace · {both ? "A gold / B teal / C lilac" : "A only · bridges in pink"}</small>
    </div>
    <div className={st.reader}>
      <div aria-live="polite" aria-atomic="true">
        <strong>{names[letters.indexOf(chain[n-1])]} · {chain[n-1]}{n}</strong>
        <div>Mature {n} / Precursor {n+26}</div>
        <div>{h >= 0 ? "Principal helix "+(h+1) : "Outside the four principal helices"}</div>
        <div>{n === 191 ? "Beyond the deposited chain" : n===148 ? "Only N recorded · no Cα" : modelled.has(n) ? "White ring · recorded Cα" : "Unresolved · no Cα"}</div>
      </div>
      <label>Residue <input type="range" min="1" max="191" value={n} onChange={e=>select(Number(e.target.value))}/></label>
      <div className={st.grid} aria-label="Mature sequence, ten residues per row">
        {chain.split("").map((letter,j)=><button key={j} tabIndex={-1}
          title={letter+(j+1)} aria-label={letter+(j+1)} aria-pressed={n===j+1}
          data-gap={!modelled.has(j+1)} data-helix={helix(j+1)>=0}
          onClick={()=>select(j+1)}>{letter}</button>)}
      </div>
      <div className={st.controls}>
        <button onClick={()=>select(partner ?? 53)}>{partner ? "Jump to partner Cys "+partner : "Find Cys 53"}</button>
        <button onClick={()=>select(148)}>Trace gap</button>
        <button onClick={()=>select(191)}>Last residue</button>
      </div>
    </div>
  </div>;
}

export function Counts() {
  const [mode, set] = useState(1);
  const counts = [217,191,192,184];
  return <div className={st.counts}>
    <div className={st.controls}>{["Precursor","Somatropin","Somatrem","3HHR trace"].map((v,i)=>
      <button key={v} aria-pressed={i===mode} onClick={()=>set(i)}>{v}</button>)}</div>
    <div className={st.dots} aria-hidden>{Array.from({length:217},(_,i)=>
      <i key={i} data-kind={i<26 ? (mode===0 || (mode===2 && i===25) ? "extra":"empty") :
        mode===3 && !modelled.has(i-25) ? "missing" : "chain"}/>)}</div>
    <div aria-live="polite"><strong>{counts[mode]}</strong>
      {["The canonical GH1 precursor includes a 26-residue signal peptide in gold.",
        "The label counts the mature chain. Its first phenylalanine is precursor position 27.",
        "One extra methionine in gold precedes the mature chain. It is not a retained signal peptide.",
        "Only positions with an alpha carbon in chain A are filled. Seven open circles mark the difference."][mode]}</div>
  </div>;
}
