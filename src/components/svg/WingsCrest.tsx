interface WingsCrestProps {
  className?: string;
  size?: number;
  decorative?: boolean;
  label?: string;
}

/**
 * Minimalist geometric Champagne Brass abstraction of the Wings of Freedom crest
 * framed inside a fine-line octagonal Paradis seal.
 */
export function WingsCrest({
  className = "text-brass",
  size = 64,
  decorative = true,
  label = "Lambang Wings of Freedom Paradis",
}: WingsCrestProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
    >
      {/* Fine octagonal seal frame */}
      <polygon
        points="32,8 64,8 88,32 88,64 64,88 32,88 8,64 8,32"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinejoin="round"
        opacity={0.45}
      />
      <circle
        cx="48"
        cy="48"
        r="34"
        stroke="currentColor"
        strokeWidth={0.9}
        strokeDasharray="2 4"
        opacity={0.4}
      />

      {/* Left wing primary & inner feather arcs */}
      <path
        d="M46 66C36 60 25 49 22 33C29 36 37 41 44 49"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 58C36 53 28 45 26 37"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
      />
      <path
        d="M44 51C38 47 33 43 31 39"
        stroke="currentColor"
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.8}
      />

      {/* Right wing primary & inner feather arcs */}
      <path
        d="M50 66C60 60 71 49 74 33C67 36 59 41 52 49"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M51 58C60 53 68 45 70 37"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
      />
      <path
        d="M52 51C58 47 63 43 65 39"
        stroke="currentColor"
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.8}
      />

      {/* Central vertical axis & diamond keystone */}
      <line
        x1="48"
        y1="24"
        x2="48"
        y2="72"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
      />
      <polygon
        points="48,20 52,25 48,30 44,25"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
    </svg>
  );
}
