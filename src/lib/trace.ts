// Author residue number and Cartesian coordinates in angstroms.
type Point = [number, number, number, number];
export type Trace = { id: string; chain: string; target: Point[]; peptide: Point[] };
export type Layer = "Complex" | "Peptide" | "Receptor";

export function project(trace: Trace, layer: Layer, yaw: number, pitch: number) {
  const chains = [
    { peptide: false, points: trace.target },
    { peptide: true, points: trace.peptide },
  ].filter(c => layer === "Complex" || c.peptide === (layer === "Peptide"));
  const points = chains.flatMap(c => c.points);
  const [cx, cy, cz] = [1, 2, 3].map(i => {
    const values = points.map(p => p[i]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  const radius = Math.max(1, ...points.map(([, x, y, z]) => Math.hypot(x-cx, y-cy, z-cz)));
  function rotate([, x, y, z]: Point) {
    const a = (x-cx) * Math.cos(yaw) + (z-cz) * Math.sin(yaw);
    const b = (z-cz) * Math.cos(yaw) - (x-cx) * Math.sin(yaw);
    return {
      x: a / radius,
      y: (b * Math.sin(pitch) - (y-cy) * Math.cos(pitch)) / radius,
      z: (b * Math.cos(pitch) + (y-cy) * Math.sin(pitch)) / radius,
    };
  }
  return chains.flatMap(({ peptide, points }) => points.slice(1).flatMap((next, i) => {
    const prev = points[i];
    // Leave a break across numbering gaps and spatial discontinuities.
    if (next[0] !== prev[0]+1 ||
        Math.hypot(next[1]-prev[1], next[2]-prev[2], next[3]-prev[3]) > 4.5) return [];
    const a = rotate(prev), b = rotate(next);
    return [{ a, b, peptide, depth: (a.z+b.z)/2 }];
  })).sort((a,b) => a.depth-b.depth);
}
