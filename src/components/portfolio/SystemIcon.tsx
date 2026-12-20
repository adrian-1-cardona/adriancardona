// Outline icons drawn after the SF Symbols of the same name, replacing text glyphs like ‹ › ⌕
type SymbolName = "chevron.left" | "chevron.right" | "magnifyingglass"

const SYMBOLS: Record<SymbolName, React.ReactNode> = {
  "chevron.left": <path d="M10 3.5 5.5 8l4.5 4.5" />,
  "chevron.right": <path d="M6 3.5 10.5 8 6 12.5" />,
  magnifyingglass: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.4 10.4 3.1 3.1" />
    </>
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
