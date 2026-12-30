import { useEffect, useRef, useState, type PointerEvent } from "react";
import { project, type Layer, type Trace } from "../lib/trace";

const layers: Layer[] = ["Complex", "Peptide", "Receptor"];
const initial = { yaw: 0, pitch: Math.PI / 2, zoom: 1 };

export default function TraceViewer({ id, name, receptor }: {
  id: string; name: string; receptor: string;
}) {
  const [trace, setTrace] = useState<Trace | null>(null);
  const [failed, setFailed] = useState(false);
  const [layer, setLayer] = useState<Layer>("Complex");
  const [view, setView] = useState(initial);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/molecular-plates/" + id + ".json", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error();
        const data: Trace = await response.json();
        if (data.id !== id || !data.peptide?.length || !data.target?.length) throw Error();
        setTrace(data);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!trace) return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const frame = requestAnimationFrame(() => {
      ctx.clearRect(0, 0, 800, 800);
      ctx.lineCap = "round";
      const scale = 370 * view.zoom;
      for (const { a, b, depth, peptide } of project(trace, layer, view.yaw, view.pitch)) {
        ctx.beginPath();
        ctx.moveTo(400 + a.x * scale, 400 + a.y * scale);
        ctx.lineTo(400 + b.x * scale, 400 + b.y * scale);
        const light = (peptide ? 48 : 34) - 14 * depth;
        ctx.strokeStyle = peptide ? `hsl(26 97% ${light}%)` : `hsl(177 60% ${light}%)`;
        ctx.lineWidth = (peptide ? 19 : 11) * (1 + depth * .25) * Math.sqrt(view.zoom);
        ctx.stroke();
        ctx.lineWidth *= .38;
        ctx.strokeStyle = "rgba(255,255,255,.19)";
        ctx.stroke();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [trace, layer, view]);

  function turn(dx: number, dy: number) {
    setView(v => ({ ...v, yaw: v.yaw + dx, pitch: v.pitch + dy }));
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const last = drag.current;
    if (!last || last.id !== e.pointerId) return;
    turn((e.clientX - last.x) / 70, (e.clientY - last.y) / 70);
    last.x = e.clientX;
    last.y = e.clientY;
  }

  if (failed) return <p role="alert">The 3D trace could not load. Close the viewer to see the original figure or retry.</p>;
  if (!trace) return <p role="status">Loading PDB {id}…</p>;
  return (
    <div className="trace-view">
      <div className="trace-row" role="group" aria-label="Visible chains">
        {layers.map(option => <button type="button" key={option} aria-pressed={layer === option}
          onClick={() => { setLayer(option); setView(v => ({ ...v, zoom: 1 })); }}>{option}</button>)}
      </div>
      <canvas width="800" height="800" ref={canvas} role="img"
        aria-label={`${name} bound to ${receptor}, PDB ${id}. ${layer} view.`}
        onPointerDown={e => {
          if (!e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onPointerMove={move} />
      <div className="trace-row" role="group" aria-label="Rotate model">
        <button type="button" aria-label="Rotate left" onClick={() => turn(-.3, 0)}>←</button>
        <button type="button" aria-label="Rotate right" onClick={() => turn(.3, 0)}>→</button>
        <button type="button" aria-label="Tilt up" onClick={() => turn(0, -.3)}>↑</button>
        <button type="button" aria-label="Tilt down" onClick={() => turn(0, .3)}>↓</button>
        <button type="button" onClick={() => { setView(initial); setLayer("Complex"); }}>Reset</button>
      </div>
      <label className="trace-row">Zoom
        <input type="range" min="1" max="2.5" step=".05" value={view.zoom}
          onChange={e => setView({ ...view, zoom: Number(e.target.value) })} />
      </label>
      <p>Drag to rotate or use the arrow buttons. Orange shows {name} (P), teal shows {receptor} ({trace.chain}).</p>
      <p>Cα backbone traces only. Breaks mark gaps in the modeled chain. Side chains and attachments are omitted.</p>
      <a className="underline underline-offset-4" href={`https://www.rcsb.org/3d-view/${id}`}>Full model at RCSB PDB ↗</a>
    </div>
  );
}
