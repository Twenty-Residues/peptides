import { BRAND } from "@/lib/brand";

/** The brand mark: three residues in a chain, the middle one gold. */
export function LogoMark({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden
      focusable="false"
    >
      <rect width="64" height="64" rx="15" fill={BRAND.plum} />
      <path
        d="M15 41 32 22 49 41"
        fill="none"
        stroke={BRAND.lilac}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="41" r="6.5" fill={BRAND.pearl} />
      <circle cx="32" cy="22" r="8" fill={BRAND.gold} />
      <circle cx="49" cy="41" r="6.5" fill={BRAND.pearl} />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-serif font-semibold tracking-tight text-plum ${className}`}
    >
      Peptides<span className="text-plum-500">.</span>info
    </span>
  );
}
