import * as THREE from "three"
import {
  ABOUT_COPY,
  ASSETS,
  DOCK_LINKS,
  DOCK_ORDER,
  PORTFOLIO_TABS,
  type DockLinkId,
} from "@/data/portfolioOsData"

/**
 * Paints the exact PortfolioOS dark-mode macOS desktop onto the 3D MacBook's
 * 2048x1280 display texture so zooming into the laptop crossfades seamlessly
 * into the live DOM desktop.
 */
export function createPortfolioScreenTexture(
  renderer: THREE.WebGLRenderer,
  onLoaded?: () => void,
): {
  texture: THREE.CanvasTexture
  dispose: () => void
} {
  const width = 2048
  const height = 1280
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!

  let disposed = false
  let wallpaperImg: HTMLImageElement | null = null
  let contactsImg: HTMLImageElement | null = null
  let projectsImg: HTMLImageElement | null = null
  let pagesImg: HTMLImageElement | null = null
  let settingsImg: HTMLImageElement | null = null
  let mailImg: HTMLImageElement | null = null
  const dockIconSrcs = DOCK_ORDER.map((id) =>
    id === "experience"
      ? null
      : id in DOCK_LINKS
        ? DOCK_LINKS[id as DockLinkId].icon
        : PORTFOLIO_TABS.find((t) => t.id === id)!.dockIcon,
  )
  const dockImgs: (HTMLImageElement | null)[] = dockIconSrcs.map(() => null)
  const calendarDockIndex = DOCK_ORDER.indexOf("experience")
  const aboutDockIndex = DOCK_ORDER.indexOf("about")
  const firstLinkDockIndex = DOCK_ORDER.findIndex((id) => id in DOCK_LINKS)

  const drawFallbackWallpaper = () => {
    const grad = ctx.createRadialGradient(
      width * 0.52,
      height * 0.45,
      90,
      width * 0.5,
      height * 0.5,
      width * 0.72,
    )
    grad.addColorStop(0, "#373a5e")
    grad.addColorStop(0.55, "#191b2c")
    grad.addColorStop(1, "#0d0e18")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)
  }

  const drawImageCover = (img: HTMLImageElement) => {
    const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
    const boxRatio = width / height
    let dw = width
    let dh = height
    let dx = 0
    let dy = 0
    if (imgRatio > boxRatio) {
      dw = height * imgRatio
      dx = (width - dw) / 2
    } else {
      dh = width / imgRatio
      dy = (height - dh) / 2
    }
    ctx.drawImage(img, dx, dy, dw, dh)
  }

  const drawRoundedRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
  }

  const paint = () => {
    if (disposed) return
    ctx.clearRect(0, 0, width, height)

    if (wallpaperImg && wallpaperImg.complete && wallpaperImg.naturalWidth > 0) {
      drawImageCover(wallpaperImg)
    } else {
      drawFallbackWallpaper()
    }

    // macOS 27 Transparent Menu Bar over wallpaper
    const barH = Math.round(height * 0.0455)
    const barGrad = ctx.createLinearGradient(0, 0, 0, barH)
    barGrad.addColorStop(0, "rgba(18, 19, 24, 0.36)")
    barGrad.addColorStop(1, "rgba(18, 19, 24, 0.14)")
    ctx.fillStyle = barGrad
    ctx.fillRect(0, 0, width, barH)

    // Apple glyph silhouette in menu bar
    ctx.save()
    ctx.fillStyle = "#ffffff"
    ctx.beginPath()
    ctx.arc(46, barH * 0.52, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    ctx.fillStyle = "#ffffff"
    ctx.font = '700 21px "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.fillText("Contacts", 82, barH * 0.52)

    ctx.font = '500 20px "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif'
    const menuItems = ["File", "Edit", "View", "Go", "Window", "Help"]
    let menuX = 205
    for (const label of menuItems) {
      ctx.fillText(label, menuX, barH * 0.52)
      menuX += ctx.measureText(label).width + 34
    }

    ctx.textAlign = "right"
    const nowDate = new Date()
    const dateLabel = nowDate
      .toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
      .replace(",", "")
    const timeLabel = nowDate.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    })
    ctx.fillText(`${dateLabel}  ${timeLabel}`, width - 32, barH * 0.52)

    // Main macOS Window (matches DEFAULT_WINDOW_GEOMETRY: left 10%, top 8.8%, 80% x 78%)
    const winX = width * 0.1
    const winY = height * 0.088
    const winW = width * 0.8
    const winH = height * 0.78
    const sidebarW = winW * 0.25

    ctx.save()
    ctx.shadowColor = "rgba(0, 0, 0, 0.75)"
    ctx.shadowBlur = 46
    ctx.shadowOffsetY = 18
    ctx.fillStyle = "#1e1e20"
    drawRoundedRect(winX, winY, winW, winH, 24)
    ctx.fill()
    ctx.restore()

    ctx.save()
    drawRoundedRect(winX, winY, winW, winH, 24)
    ctx.clip()

    // Left Sidebar (macOS 27 frosted dark glass)
    ctx.fillStyle = "rgba(20, 21, 23, 0.88)"
    ctx.fillRect(winX, winY, sidebarW, winH)

    // Traffic lights (flat macOS colors, 20px center-to-center spacing)
    const tlColors = ["#ff5f57", "#febc2e", "#28c840"]
    tlColors.forEach((color, idx) => {
      ctx.beginPath()
      ctx.arc(winX + 34 + idx * 24, winY + 34, 8.5, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    })

    // Sidebar Favorites label
    ctx.textAlign = "left"
    ctx.fillStyle = "#8a8a8a"
    ctx.font = '700 17px "SF Pro Text", -apple-system, sans-serif'
    ctx.fillText("Favorites", winX + 34, winY + 86)

    const sidebarIcons = PORTFOLIO_TABS.map((tab) =>
      tab.id === "about" ? contactsImg : tab.id === "projects" ? projectsImg : tab.id === "skills" ? settingsImg : tab.id === "resume" ? pagesImg : null,
    )
    PORTFOLIO_TABS.forEach((tab, idx) => {
      const rowY = winY + 112 + idx * 54
      if (idx === 0) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
        drawRoundedRect(winX + 20, rowY, sidebarW - 40, 44, 10)
        ctx.fill()
      }
      const iconImg = sidebarIcons[idx]
      if (iconImg && iconImg.complete && iconImg.naturalWidth > 0) {
        ctx.drawImage(iconImg, winX + 32, rowY + 8, 28, 28)
      } else {
        const weekdayShort = nowDate
          .toLocaleDateString("en-US", { weekday: "short" })
          .toUpperCase()
        const dayNum = String(nowDate.getDate())
        ctx.fillStyle = "#171719"
        drawRoundedRect(winX + 32, rowY + 8, 28, 28, 6)
        ctx.fill()
        ctx.fillStyle = "#ff453a"
        ctx.font = '700 8px "SF Pro Text", sans-serif'
        ctx.textAlign = "center"
        ctx.fillText(weekdayShort, winX + 46, rowY + 16)
        ctx.fillStyle = "#f5f5f7"
        ctx.font = '500 13px "SF Pro Text", sans-serif'
        ctx.fillText(dayNum, winX + 46, rowY + 28)
        ctx.textAlign = "left"
      }
      ctx.fillStyle = "#f5f5f5"
      ctx.font = '500 19px "SF Pro Text", -apple-system, sans-serif'
      ctx.fillText(tab.sidebarLabel, winX + 74, rowY + 22)
    })

    // Sidebar Education card
    ctx.fillStyle = "#8a8a8a"
    ctx.font = '700 17px "SF Pro Text", -apple-system, sans-serif'
    ctx.fillText("Education", winX + 34, winY + 412)

    // Borderless sidebar row, same as the live sidebar
    if (pagesImg && pagesImg.complete && pagesImg.naturalWidth > 0) {
      ctx.drawImage(pagesImg, winX + 32, winY + 446, 32, 32)
    }
    ctx.fillStyle = "#8e8e93"
    ctx.font = '400 13px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.sidebarEducation.schoolShort, winX + 76, winY + 452)
    ctx.fillStyle = "#f5f5f7"
    ctx.font = '600 15px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.sidebarEducation.degreeShort, winX + 76, winY + 472)

    // Sidebar Contact me
    if (mailImg && mailImg.complete && mailImg.naturalWidth > 0) {
      ctx.drawImage(mailImg, winX + 32, winY + 516, 28, 28)
    }
    ctx.fillStyle = "#f5f5f5"
    ctx.font = '500 19px "SF Pro Text", -apple-system, sans-serif'
    ctx.fillText("Contact me", winX + 74, winY + 530)

    // Window Right Toolbar (#28282a)
    const contentX = winX + sidebarW
    const contentW = winW - sidebarW
    const toolbarH = winH * 0.14
    ctx.fillStyle = "#28282a"
    ctx.fillRect(contentX, winY, contentW, toolbarH)
    ctx.fillStyle = "#3a3a3c"
    ctx.fillRect(contentX, winY + toolbarH - 1.5, contentW, 1.5)

    // Toolbar back/forward pill
    ctx.fillStyle = "#3a3a3c"
    drawRoundedRect(contentX + 36, winY + toolbarH * 0.27, 94, toolbarH * 0.46, 24)
    ctx.fill()
    // Chevrons and magnifier stroked like the live SystemIcon symbols
    const midY = winY + toolbarH * 0.5
    ctx.strokeStyle = "#f5f5f5"
    ctx.lineWidth = 2.6
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.beginPath()
    ctx.moveTo(contentX + 64, midY - 8)
    ctx.lineTo(contentX + 57, midY)
    ctx.lineTo(contentX + 64, midY + 8)
    ctx.moveTo(contentX + 102, midY - 8)
    ctx.lineTo(contentX + 109, midY)
    ctx.lineTo(contentX + 102, midY + 8)
    ctx.stroke()

    ctx.textAlign = "left"
    ctx.fillStyle = "#f5f5f5"
    ctx.font = '700 21px "SF Pro Text", -apple-system, sans-serif'
    ctx.fillText("About Adrian", contentX + 154, midY)

    // Toolbar search field
    ctx.fillStyle = "#3a3a3c"
    drawRoundedRect(
      contentX + contentW - 208,
      winY + toolbarH * 0.28,
      176,
      toolbarH * 0.44,
      20,
    )
    ctx.fill()
    ctx.strokeStyle = "#8a8a8f"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(contentX + contentW - 184, midY - 2, 6, 0, Math.PI * 2)
    ctx.moveTo(contentX + contentW - 179.5, midY + 2.5)
    ctx.lineTo(contentX + contentW - 175, midY + 7)
    ctx.stroke()
    ctx.fillStyle = "#8a8a8f"
    ctx.font = '500 17px "SF Pro Text", sans-serif'
    ctx.fillText("Search", contentX + contentW - 164, midY)

    // Main Content Area (#202022)
    const bodyY = winY + toolbarH
    const bodyH = winH - toolbarH
    ctx.fillStyle = "#202022"
    ctx.fillRect(contentX, bodyY, contentW, bodyH)

    // Unboxed Editorial Content Area (#202022)
    const cardW = Math.min(contentW * 0.82, 860)
    const cardX = contentX + (contentW - cardW) / 2
    // Vertically centered like the live About view (block runs from the name to the detail links)
    const aboutBlockH = 390
    const cardY = bodyY + (bodyH - aboutBlockH) / 2

    ctx.fillStyle = "#f5f5f7"
    ctx.font = '700 52px "SF Pro Display", "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.name, cardX, cardY + 26)
    ctx.fillStyle = "#dcdce4"
    ctx.font = '500 21px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.role, cardX, cardY + 72)

    // Quiet emerald status indicator
    ctx.fillStyle = "#30d158"
    ctx.beginPath()
    ctx.arc(cardX + 5, cardY + 103, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "#a8a8b2"
    ctx.font = '500 17px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.availability.availableText, cardX + 19, cardY + 104)

    // Concise intro matching AboutView
    ctx.fillStyle = "#d6d6de"
    ctx.font = '400 21px "SF Pro Text", sans-serif'
    ctx.fillText(
      "Computer science at Cal Poly SLO. Currently developing internal",
      cardX,
      cardY + 166,
    )
    ctx.fillText(
      "software systems at Bailey College, building Gitex, and researching",
      cardX,
      cardY + 198,
    )
    ctx.fillText(
      "how AI agents learn to cooperate.",
      cardX,
      cardY + 230,
    )

    // Action row with primary Resume button and subtle project links
    const actionChips = ["Resume", "GitHub", "LinkedIn", "Email"]
    let chipX = cardX
    const chipY = cardY + 266
    ctx.font = '500 16px "SF Pro Text", sans-serif'
    actionChips.forEach((chip, idx) => {
      const chipW = ctx.measureText(chip).width + 32
      ctx.fillStyle = idx === 0 ? "#006bd6" : "rgba(255, 255, 255, 0.055)"
      drawRoundedRect(chipX, chipY, chipW, 42, 9)
      ctx.fill()
      ctx.strokeStyle =
        idx === 0 ? "rgba(255, 255, 255, 0.2)" : "rgba(255, 255, 255, 0.11)"
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.fillStyle = idx === 0 ? "#ffffff" : "#e4e4ec"
      ctx.fillText(chip, chipX + 16, chipY + 22)
      chipX += chipW + 10
    })

    ctx.fillStyle = "rgba(255, 255, 255, 0.14)"
    ctx.fillRect(chipX + 4, chipY + 11, 1.5, 20)
    chipX += 20
    ctx.fillStyle = "#b4b4c0"
    for (const work of ["Gitex ›", "Guppty ›"]) {
      ctx.fillText(work, chipX, chipY + 22)
      chipX += ctx.measureText(work).width + 24
    }

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)"
    ctx.fillRect(cardX, chipY + 68, cardW, 1.5)

    ctx.fillStyle = "#a6a6b2"
    ctx.font = '500 17px "SF Pro Text", sans-serif'
    ctx.fillText("Contact & Links ›", cardX, chipY + 100)
    ctx.fillText(
      "Education ›",
      cardX + ctx.measureText("Contact & Links ›").width + 34,
      chipY + 100,
    )

    ctx.restore()

    // Window crisp 1px outer border (#444448)
    ctx.strokeStyle = "#444448"
    ctx.lineWidth = 2
    drawRoundedRect(winX, winY, winW, winH, 24)
    ctx.stroke()

    // Bottom Dock, same items and order as the live Dock (Calendar is drawn, divider before the links)
    const dockIconSize = 62
    const dockGap = 14
    const dockPadX = 18
    const dockItemsCount = dockImgs.length
    const dockW =
      dockPadX * 2 + dockItemsCount * dockIconSize + (dockItemsCount - 1) * dockGap + 22
    const dockH = 92
    const dockX = (width - dockW) / 2
    const dockY = height - dockH - 22

    ctx.fillStyle = "#2c2c2e"
    drawRoundedRect(dockX, dockY, dockW, dockH, 20)
    ctx.fill()
    ctx.strokeStyle = "#4a4a4e"
    ctx.lineWidth = 1.5
    ctx.stroke()

    const iy = dockY + 12
    let cursorX = dockX + dockPadX
    dockImgs.forEach((iconImg, idx) => {
      if (idx === firstLinkDockIndex) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)"
        ctx.fillRect(cursorX + 4, dockY + 14, 2, dockIconSize)
        cursorX += 20
      }
      if (iconImg && iconImg.complete && iconImg.naturalWidth > 0) {
        ctx.drawImage(iconImg, cursorX, iy, dockIconSize, dockIconSize)
      } else if (idx === calendarDockIndex) {
        ctx.fillStyle = "#ffffff"
        drawRoundedRect(cursorX, iy, dockIconSize, dockIconSize, 14)
        ctx.fill()
        const now = new Date()
        const weekday = now.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()
        ctx.fillStyle = "#ff3b30"
        ctx.font = '700 13px "SF Pro Text", sans-serif'
        ctx.textAlign = "center"
        ctx.fillText(weekday, cursorX + dockIconSize / 2, iy + 18)
        ctx.fillStyle = "#1d1d1f"
        ctx.font = '400 32px "SF Pro Text", sans-serif'
        ctx.fillText(String(now.getDate()), cursorX + dockIconSize / 2, iy + 44)
        ctx.textAlign = "left"
      }
      if (idx === aboutDockIndex) {
        ctx.fillStyle = "#ffffff"
        ctx.beginPath()
        ctx.arc(cursorX + dockIconSize / 2, dockY + dockH - 9, 3.5, 0, Math.PI * 2)
        ctx.fill()
      }
      cursorX += dockIconSize + dockGap
    })
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy()

  const load = (src: string, assign: (img: HTMLImageElement) => void) => {
    const img = new Image()
    img.onload = () => {
      if (disposed) return
      assign(img)
      paint()
      texture.needsUpdate = true
      onLoaded?.()
    }
    img.src = src
  }

  paint()
  load(ASSETS.wallpaper, (img) => {
    wallpaperImg = img
  })
  load("/assets/a0a65a6d1bf30335.webp", (img) => {
    contactsImg = img
  })
  load("/assets/6e99d2c4425a7c79.webp", (img) => {
    projectsImg = img
  })
  load("/assets/095de492256868bb.webp", (img) => {
    pagesImg = img
  })
  load("/assets/b2ff165cb8b7b910.webp", (img) => {
    settingsImg = img
  })
  load(ASSETS.mailIcon, (img) => {
    mailImg = img
  })
  dockIconSrcs.forEach((src, idx) => {
    if (src) {
      load(src, (img) => {
        dockImgs[idx] = img
      })
    }
  })

  return {
    texture,
    dispose: () => {
      disposed = true
      texture.dispose()
    },
  }
}
