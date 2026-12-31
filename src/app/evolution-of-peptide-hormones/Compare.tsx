"use client";

import { useState } from "react";
import { eras } from "@/lib/hormone-history";
import st from "./history.module.css";

export function Compare() {
  const [pair,setPair] = useState([0,eras.length-1]);
  return <section className={st.compare} aria-label="Compare two milestones">
    <h2>What changed between two dates?</h2>
    <p>Choose any two milestones to compare the question, the advance and the remaining problem.</p>
    <div className={st.pair}>
      {pair.map((index,side)=>{
        const era=eras[index];
        return <div key={side}>
          <label>Milestone {side===0?"A":"B"}
            <select value={index} onChange={e=>{
              const next=Number(e.target.value);
              setPair(side===0?[next,pair[1]]:[pair[0],next]);
            }}>
              {eras.map((item,i)=><option key={item.id} value={i} disabled={pair[1-side]===i}>
                {item.year} · {item.name}
              </option>)}
            </select>
          </label>
          <div aria-live="polite" aria-atomic="true">
            <h3>{era.question}</h3>
            <p>{era.gain}</p>
            <p><b>Still open</b> {era.limit}</p>
            <a href={"#"+era.id}>Read the {era.year} chapter ↓</a>
          </div>
        </div>;
      })}
    </div>
    <button onClick={()=>setPair([pair[1],pair[0]])}>Swap milestones ⇄</button>
  </section>;
}
