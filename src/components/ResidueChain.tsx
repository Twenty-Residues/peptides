// A decorative twenty-residue signature, not a molecular model.
const heights = [34, 48, 40, 54, 36, 46, 26, 34, 13, 22, 15, 39, 33, 52, 43, 55, 36, 42, 23, 31];
const points = heights.map((y, i) => [6 + i * 12, y]);

export function ResidueChain({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 240 68" aria-hidden="true" focusable="false">
      <polyline points={points.join(" ")} fill="none" stroke="currentColor" strokeWidth="1.5" />
      {points.map(([x, y], i) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r={i === 8 ? 5 : 3.5}
          fill={i === 8 ? "var(--gold)" : i % 3 ? "var(--chain-ground, var(--foreground))" : "currentColor"}
          stroke={i === 8 ? "var(--gold)" : "currentColor"}
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}
