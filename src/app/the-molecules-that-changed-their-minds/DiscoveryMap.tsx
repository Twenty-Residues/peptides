"use client";

import { useState } from "react";
import { routes } from "@/lib/discovery-routes";
import st from "./map.module.css";

export function DiscoveryMap() {
  const [selected,select] = useState([0,1]);
  const route = routes[selected[0]];
  const station = route.stations[selected[1]];
  return <section className={st.map} aria-label="Interactive discovery map">
    <h2>Follow a molecule</h2>
    <p>Select a stop to read the evidence. The columns show stages, not elapsed time.</p>
    <div className={st.labels}><span>Earlier use</span><span>New question</span><span>Outcome</span></div>
    {routes.map((r,i)=><div className={st.line} role="group" aria-label={r.title} key={r.id}>
      <strong>{r.title}</strong>
      <div>{r.stations.map((s,j)=>
        <button key={s.date} aria-pressed={selected[0]===i && selected[1]===j}
          aria-controls="station" onClick={()=>select([i,j])}>
          <small>{s.date}</small><span aria-hidden="true"/>{s.label}
        </button>)}</div>
    </div>)}
    <div className={st.readout} id="station" aria-live="polite" aria-atomic="true">
      <small>{route.title} · {station.date}</small>
      <p>{station.evidence}</p>
      <a href={station.href}>{station.source} ↗</a>
      <a href={"#"+route.id}>Read the story ↓</a>
    </div>
  </section>;
}
