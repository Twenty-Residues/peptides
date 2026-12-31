"use client";

import { useState } from "react";
import { registrations, reports, type Match } from "@/lib/evidence-illusion";
import st from "./essay.module.css";

const views = [
  ["All three", "Three papers cover three trials. The totals agree by accident."],
  ["STEP 1", "Two papers follow one randomized group. The second adds time."],
  ["EVOKE pair", "One paper reports two trials. Each randomized its own participants."],
];

export function Trace() {
  const [view, set] = useState(0);
  const active = (i: number) => view===0 || (view===1 ? i<2 : i===2);
  return <figure className={st.trace}>
    <div className={st.legend}><span>Published papers</span><span>Registered trials</span></div>
    <div className={st.network}>
      <div>{reports.map((r,i)=>
        <a key={r.id} data-lit={active(i)} href={"https://pubmed.ncbi.nlm.nih.gov/"+r.id.slice(5)+"/"}>
          <b>{r.label}</b><small>{r.year} ↗</small>
        </a>)}</div>
      <svg aria-hidden="true" viewBox="0 0 100 300" preserveAspectRatio="none">
        {reports.flatMap((r,i)=>r.trials.map(id=>{
          const y = 50+100*i;
          const end = 50+100*registrations.findIndex(t=>t.id===id);
          return <path key={r.id+id} d={`M0 ${y} C50 ${y} 50 ${end} 100 ${end}`}
            data-lit={active(i)} strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none"/>;
        }))}
      </svg>
      <div>{registrations.map(t=>
        <a key={t.id} data-lit={reports.some((r,i)=>active(i) && r.trials.includes(t.id))}
          href={"https://clinicaltrials.gov/study/"+t.id}>
          <b>{t.label}</b><small>{t.id} ↗</small>
        </a>)}</div>
    </div>
    <div role="group" aria-label="Trace papers to trials" className={st.options}>
      {views.map(([label],i)=><button key={label} aria-pressed={view===i} onClick={()=>set(i)}>{label}</button>)}
    </div>
    <figcaption aria-live="polite">{views[view][1]}</figcaption>
  </figure>;
}

export function Collapse({matches}: {matches:Match[]}) {
  const [joined,set] = useState(false);
  const count = matches.reduce((n,g)=>n+g.ids.length,0);
  return <figure className={st.collapse}>
    <div className={st.counter}>
      <div aria-live="polite"><b>{joined?matches.length:count}</b> {joined?"distinct DOIs":"identifier records"}</div>
      <button onClick={()=>set(!joined)}>{joined?"Separate records":"Group by DOI"}</button>
    </div>
    <div aria-hidden="true" className={st.stack} data-joined={joined}>
      {matches.map((g,i)=><div key={g.doi}>
        {g.ids.map((id,j)=><span key={id} style={{top:(joined?19:38*j)+"px"}}>
          {joined?"DOI":id.split(" ")[0]}
        </span>)}
        <small>{String(i+1).padStart(2,"0")}</small>
      </div>)}
    </div>
    <figcaption>Only records with a DOI match elsewhere in this bibliography appear here. Each column shares one DOI.</figcaption>
  </figure>;
}

const answers = [
  ["A second paper from the same participants", "A longer follow-up can answer a new question. The original participants still supply the observations."],
  ["A separate trial of the molecule for another condition", "Different participants supply new observations. A dementia endpoint cannot confirm a result about body weight."],
  ["A separate team testing the same question in a new cohort", "This design can test independent replication. Compare the population, treatment, comparator, endpoint and follow-up. Then check the effect estimate and uncertainty before calling the findings consistent."],
];

export function Independence() {
  const [choice,set] = useState<number | null>(null);
  return <div className={st.test}>
    <h3 id="question">Which design could independently test the STEP 1 weight finding?</h3>
    <div role="group" aria-labelledby="question">
      {answers.map(([answer],i)=><button key={answer} aria-pressed={choice===i} onClick={()=>set(i)}>
        <span aria-hidden="true">{"ABC"[i]}</span>{answer}
      </button>)}
    </div>
    <p aria-live="polite">{choice===null?"Choose a design to examine what it adds.":answers[choice][1]}</p>
  </div>;
}
