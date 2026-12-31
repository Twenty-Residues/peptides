"use client";

import { useState } from "react";
import { portraits } from "@/lib/forgotten-hormones";
import st from "./archive.module.css";

export function IndexCards() {
  const [titles,setTitles] = useState(true);
  const [byDate,setByDate] = useState(false);
  const cards = byDate ? [...portraits].sort((a,b)=>a.year-b.year) : portraits;
  return <section className={st.index} aria-label="Archive index">
    <div className={st.tools}>
      <div role="group" aria-label="Card labels">
        <button aria-pressed={titles} onClick={()=>setTitles(true)}>Original titles</button>
        <button aria-pressed={!titles} onClick={()=>setTitles(false)}>Hormone names</button>
      </div>
      <label><input type="checkbox" checked={byDate} onChange={e=>setByDate(e.target.checked)}/> Oldest first</label>
    </div>
    <div className={st.cards} aria-live="polite">
      {cards.map(entry=><a key={entry.id} href={"#"+entry.id}>
        <small>{entry.year} · {entry.thread}</small>
        <strong>{titles?entry.paper:entry.name}</strong>
        <span>Read the story ↓</span>
      </a>)}
    </div>
  </section>;
}
