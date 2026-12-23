// Outline icons drawn after the SF Symbols of the same name, replacing text glyphs like ‹ › ⌕
type SymbolName =
  | "chevron.left"
  | "chevron.right"
  | "magnifyingglass"
  | "sidebar.left"
  | "arrow.clockwise"

const SYMBOLS: Record<SymbolName, React.ReactNode> = {
  "chevron.left": <path d="M10 3.5 5.5 8l4.5 4.5" />,
  "chevron.right": <path d="M6 3.5 10.5 8 6 12.5" />,
  magnifyingglass: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.4 10.4 3.1 3.1" />
    </>
  ),
  "sidebar.left": (
    <>
      <rect x="1.5" y="2.2" width="13" height="11.6" rx="2.4" />
      <line x1="5.7" y1="2.4" x2="5.7" y2="13.6" />
    </>
  ),
  "arrow.clockwise": (
    <path d="M12.6 8a4.6 4.6 0 1 1-1.35-3.25M12.6 2.8v2.6h-2.6" />
  ),
}

export default function SystemIcon({
  name,
  size = 14,
}: {
  name: SymbolName
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {SYMBOLS[name]}
    </svg>
  )
}
