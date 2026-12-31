"use client";

import { useState } from "react";
import { themes, type Stop } from "@/lib/peptide-century";
import st from "./century.module.css";

export function Tour({items}:{items:Stop[]}) {
  const [theme,choose] = useState<Stop["theme"]|"All">("All");
  const [index,move] = useState(0);
  const list = items.filter(s=>theme==="All" || s.theme===theme);
  const current = list[index];
  const first = items[0].year;
  const span = items[items.length-1].year-first;
  return <section aria-label="Exhibition tour" className={st.tour}>
    <div className={st.choices} role="group" aria-label="Choose a route">
      {(["All",...Object.keys(themes)] as (Stop["theme"]|"All")[]).map(key=>
        <button key={key} aria-pressed={key===theme} onClick={()=>{choose(key);move(0)}}>
          {key==="All"?"Full tour":key}
        </button>)}
    </div>
    <p className={st.question}>{theme==="All"?"Follow the dates or choose a question above.":themes[theme]}</p>
    <div aria-live="polite" aria-atomic="true" className={st.plate}>
      <div>
        <small>{current.theme} · {index+1} of {list.length}</small>
        <strong>{current.year}</strong>
      </div>
      <div>
        <h2>{current.title}</h2><p>{current.text}</p>
        <a href={current.path}>Read the story →</a>
        <a href={current.source.href}>Source ↗</a>
      </div>
    </div>
    <svg className={st.scale} viewBox="0 0 900 62" preserveAspectRatio="none" aria-hidden="true">
      <path d="M10 41H890" stroke="currentColor" opacity=".45"/>
      {Array.from({length:span+1},(_,i)=>{
        const x=10+i/span*880;
        return <path key={i} d={`M${x} 41v${(first+i)%10===0?14:6}`} stroke="currentColor" opacity=".45"/>;
      })}
      {list.map(s=>{
        const x=10+(s.year-first)/span*880;
        return <path key={s.id} d={`M${x} 41V${s===current?2:24}`} stroke={s===current?"var(--gold)":"currentColor"} strokeWidth={s===current?5:2}/>;
      })}
    </svg>
    <div className={st.bounds}><span>{first}</span><span>Selected years</span><span>{first+span}</span></div>
    <div className={st.controls}>
      <button disabled={index===0} onClick={()=>move(index-1)}>← Previous</button>
      <select aria-label="Jump to a moment" value={index} onChange={e=>move(Number(e.target.value))}>
        {list.map((s,i)=><option key={s.id} value={i}>{s.year} · {s.title}</option>)}
      </select>
      <button disabled={index===list.length-1} onClick={()=>move(index+1)}>Next →</button>
    </div>
    <a className={st.entry} href={"#"+current.id}>Find this stop in the chronology ↓</a>
  </section>;
}
