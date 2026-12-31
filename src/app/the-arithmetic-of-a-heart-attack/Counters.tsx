"use client";

import { useState } from "react";
import { arms, components, histories, tally } from "@/lib/select-composite";
import st from "./count.module.css";

export function Sum() {
  const [arm, setArm] = useState(0);
  const [rows, setRows] = useState<string[]>([]);
  const group = arms[arm];
  const total = components.reduce((n,c)=>n+(rows.includes(c.name)?c.counts[arm]:0),0);
  return <div className={st.board}>
    <div className={st.buttons} role="group" aria-label="Trial group">
      {arms.map((g,i)=><button key={g.id} aria-pressed={arm===i} onClick={()=>setArm(i)}>{g.name}</button>)}
    </div>
    <fieldset>
      <legend>Select all three rows to compare your sum with the trial.</legend>
      {components.map(c=><label key={c.name}>
        <input type="checkbox" checked={rows.includes(c.name)} onChange={e=>setRows(e.target.checked?[...rows,c.name]:rows.filter(n=>n!==c.name))}/>
        {c.name}<b>{c.counts[arm]}</b>
      </label>)}
    </fieldset>
    <div aria-live="polite" aria-atomic="true">
      <div className={st.total}>Sum of selected rows <strong>{total}</strong></div>
      {rows.length===components.length && <p>In the {group.name.toLowerCase()} group, <b>{group.events}</b> people reached the primary endpoint. The sum includes <b>{group.excess} extra entries</b> because one person can appear in several rows.</p>}
    </div>
  </div>;
}

export function Timeline() {
  const [story, setStory] = useState(0);
  const [step, setStep] = useState(0);
  const sequence = histories[story];
  const count = tally(sequence.slice(0,step));
  return <div className={st.board}>
    <div role="group" aria-label="Illustrative history" className={st.buttons}>
      {["Three different events","A repeat heart attack"].map((name,i)=>
        <button key={name} aria-pressed={story===i} onClick={()=>setStory(i)}>{name}</button>)}
    </div>
    <ol>{sequence.map((event,i)=><li key={i} data-counted={i<step} aria-current={step===i+1?"step":undefined}>
      <span>{i+1}</span>{event}{i<step?" ✓":""}
    </li>)}</ol>
    <div aria-live="polite" aria-atomic="true">
      <div className={st.stats}>
        <span><b>{count.events}</b> Events</span>
        <span><b>{count.rows}</b> Rows used</span>
        <span><b>{count.people}</b> People</span>
      </div>
      <p>{step===0?"Start before the first event. All three counters are at zero.":
        step===1?"The first heart attack sets the time for the composite endpoint. This patient now counts once.":
        story===1 && step===2?"A second heart attack adds an event. The patient already appears in the heart attack row.":
        "A different outcome adds a row. The same patient still counts once in the composite."}</p>
    </div>
    <div className={st.buttons}>
      <button disabled={!step} onClick={()=>setStep(step-1)}>← Previous</button>
      <button onClick={()=>setStep(step===sequence.length?0:step+1)}>{step===sequence.length?"Reset":"Next event →"}</button>
    </div>
  </div>;
}
