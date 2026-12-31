"use client";

import { useState } from "react";
import { clockTime, collect, describe, nights, signal } from "@/lib/endocrine-clock";
import st from "./time.module.css";

const slots = Array.from({length:49},(_,i)=>i);
const x = (slot:number) => 8 + 10*slot;
const y = (slot:number,onset:number) => 111-signal(slot,onset);

export function Clock() {
  const [slot,move] = useState(25);
  const [samples,save] = useState<number[]>([]);
  const [show,setShow] = useState(true);
  return <div className={st.clock}>
    <div className={st.bar}><label htmlFor="sample-time">Sample time</label><strong>{clockTime(slot)}</strong></div>
    <input id="sample-time" type="range" min="0" max="47" value={slot} aria-valuetext={clockTime(slot)}
      onChange={e=>move(Number(e.target.value))}/>
    <div className={st.axis}>{[0,12,24,36,48].map(i=><span key={i}>{clockTime(i)}</span>)}</div>
    {nights.map(({sleep,onset},i)=><figure key={sleep}>
      <figcaption>Night {i+1} · Sleep begins {sleep}</figcaption>
      <svg aria-hidden="true" viewBox="0 0 496 118">
        <rect x={x(onset)} y="0" width="160" height="112" fill="#ffffff12"/>
        {[0,12,24,36,48].map(t=><path key={t} d={`M${x(t)} 0v112`} stroke="#ffffff42"/>)}
        {show && <polyline points={slots.map(t=>x(t)+","+y(t,onset)).join(" ")} fill="none" stroke="white" strokeWidth="3" strokeLinejoin="round"/>}
        <path d={`M${x(slot)} 0v112`} stroke="var(--gold)" strokeWidth="2" strokeDasharray="5 4"/>
        {show && <circle cx={x(slot)} cy={y(slot,onset)} r="6" fill="var(--gold)"/>}
        {samples.map(t=><circle key={t} cx={x(t)} cy={y(t,onset)} r="6" stroke="var(--gold)" strokeWidth="3" fill="var(--plum)"/>)}
      </svg>
    </figure>)}
    <div className={st.buttons}>
      <button onClick={()=>move(25)}>00:30</button>
      <button onClick={()=>move(31)}>03:30</button>
      <button aria-pressed={show} onClick={()=>setShow(!show)}>Full curves</button>
    </div>
    <div className={st.buttons}>
      <button className={st.save} onClick={()=>save(collect(samples,slot))} disabled={samples.includes(slot)}>
        {samples.includes(slot)?"Saved":"Sample both"} · {clockTime(slot)}
      </button>
      <button disabled={!samples.length} onClick={()=>save([])}>Clear</button>
    </div>
    <p aria-live="polite">{samples.length} paired sample{samples.length===1?"":"s"}. {show
      ? nights.map((n,i)=>`Night ${i+1} at ${clockTime(slot)} · ${describe(slot,n.onset).toLowerCase()}.`).join(" ")
      : "Only saved samples appear. Turn on Full curves to see what fell between them."}</p>
    {samples.length>0 && <table>
      <caption>Saved times · position on each model curve</caption>
      <thead><tr><th>Time</th><th>Night 1</th><th>Night 2</th></tr></thead>
      <tbody>{samples.map(t=><tr key={t}><th scope="row">{clockTime(t)}</th>
        {nights.map(n=><td key={n.sleep}>{describe(t,n.onset)}</td>)}</tr>)}</tbody>
    </table>}
  </div>;
}

export function Pattern() {
  const [steady,setSteady] = useState(false);
  return <div className={st.clock}>
    <div className={st.buttons}>
      <button aria-pressed={!steady} onClick={()=>setSteady(false)}>Intermittent</button>
      <button aria-pressed={steady} onClick={()=>setSteady(true)}>Continuous</button>
    </div>
    <svg viewBox="0 0 480 86" aria-hidden="true">
      <path d={steady?"M0 60H480":"M0 76"+"h30v-64h20v64h30".repeat(6)} fill="none" stroke="var(--gold)" strokeWidth="3"/>
    </svg>
    <p aria-live="polite">{steady
      ? "Constant GnRH failed to restore sustained pituitary gonadotropin secretion in this model."
      : "With gaps between GnRH pulses, the pituitary resumed releasing gonadotropins in this model."}</p>
  </div>;
}
