import type { WindowGeometry } from "@/lib/persistence"

// Matches the forced bounds of .mac-window.maximized in index.css
const MAXIMIZED_RECT = { left: 1, top: 5, width: 98, height: 87 }

// Overview area in screen percent, clear of the menu bar and Dock
const AREA = { left: 5, top: 9, width: 90, height: 74 }
const CELL_FILL = 0.84

export interface OverviewItem<T extends string> {
  id: T
  geometry: WindowGeometry
}

/**
 * Lays windows out in a centered grid and returns, per window, the CSS transform
 * (applied with transform-origin 0 0) that moves it from its real position into
 * its cell. Percent geometry is converted to pixels using the screen size.
 */
export function computeOverviewTransforms<T extends string>(
  items: OverviewItem<T>[],
  screenWidth: number,
  screenHeight: number,
): Partial<Record<T, string>> {
  const result: Partial<Record<T, string>> = {}
  const n = items.length
  if (n === 0 || screenWidth <= 0 || screenHeight <= 0) return result

  const cols = Math.ceil(Math.sqrt(n))
  const rows = Math.ceil(n / cols)
  const cellW = (AREA.width / cols) * screenWidth / 100
  const cellH = (AREA.height / rows) * screenHeight / 100

  items.forEach(({ id, geometry }, i) => {
    const rect = geometry.maximized ? MAXIMIZED_RECT : geometry
    const w = (rect.width * screenWidth) / 100
    const h = (rect.height * screenHeight) / 100
    const scale = Math.min(1, (cellW * CELL_FILL) / w, (cellH * CELL_FILL) / h)

    const row = Math.floor(i / cols)
    const inRow = row === rows - 1 ? n - row * cols : cols
    const col = i - row * cols
    // Center a short last row, like the second row in macOS Mission Control
    const rowOffset = ((cols - inRow) * cellW) / 2

    const cellX = (AREA.left * screenWidth) / 100 + rowOffset + col * cellW
    const cellY = (AREA.top * screenHeight) / 100 + row * cellH
    const targetX = cellX + (cellW - w * scale) / 2
    const targetY = cellY + (cellH - h * scale) / 2

    const dx = targetX - (rect.left * screenWidth) / 100
    const dy = targetY - (rect.top * screenHeight) / 100
    result[id] =
      `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
  })

  return result
}
