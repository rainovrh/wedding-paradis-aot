interface ScarfDividerProps {
  className?: string;
}

/**
 * Minimalist horizontal editorial divider pairing subtle Champagne Brass
 * hairlines with a delicate Mikasa Scarf Burgundy woven diamond centerpiece.
 */
export function ScarfDivider({ className = "" }: ScarfDividerProps) {
  return (
    <div
      className={`flex w-full items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-28 bg-gradient-to-r from-transparent to-brass/45" />
      <svg
        width="44"
        height="16"
        viewBox="0 0 44 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* Woven crimson scarf threads */}
        <path
          d="M2 8H14L22 3L30 8L22 13L14 8"
          stroke="#7A2323"
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M30 8H42"
          stroke="#7A2323"
          strokeWidth={1.35}
          strokeLinecap="round"
        />
        <circle cx="22" cy="8" r="2" fill="#C5A059" />
      </svg>
      <span className="h-px flex-1 max-w-28 bg-gradient-to-l from-transparent to-brass/45" />
    </div>
  );
}
