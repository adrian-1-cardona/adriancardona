import * as THREE from "three"
import { ABOUT_COPY, ASSETS, PORTFOLIO_TABS } from "@/data/portfolioOsData"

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
  let finderImg: HTMLImageElement | null = null
  let pagesImg: HTMLImageElement | null = null
  let settingsImg: HTMLImageElement | null = null
  let mailImg: HTMLImageElement | null = null
  let trashImg: HTMLImageElement | null = null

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

    // Main macOS Window (left: 14%, top: 10%, width: 72%, height: 68%)
    const winX = width * 0.14
    const winY = height * 0.1
    const winW = width * 0.72
    const winH = height * 0.68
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

    // Traffic lights
    const tlColors = ["#f06e6a", "#ffcd30", "#58c73b"]
    tlColors.forEach((color, idx) => {
      ctx.beginPath()
      ctx.arc(winX + 34 + idx * 28, winY + 34, 8.5, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    })

    // Sidebar Favorites label
    ctx.textAlign = "left"
    ctx.fillStyle = "#8a8a8a"
    ctx.font = '700 17px "SF Pro Text", -apple-system, sans-serif'
    ctx.fillText("Favorites", winX + 34, winY + 86)

    const sidebarIcons = [contactsImg, projectsImg, null, settingsImg, pagesImg]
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

    ctx.fillStyle = "#242426"
    drawRoundedRect(winX + 20, winY + 434, sidebarW - 40, 98, 13)
    ctx.fill()
    ctx.strokeStyle = "#3a3a3c"
    ctx.lineWidth = 1.5
    ctx.stroke()
    if (pagesImg && pagesImg.complete && pagesImg.naturalWidth > 0) {
      ctx.drawImage(pagesImg, winX + 34, winY + 462, 42, 42)
    }
    ctx.fillStyle = "#8e8e93"
    ctx.font = '400 13px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.sidebarEducation.schoolShort, winX + 90, winY + 458)
    ctx.fillStyle = "#f5f5f7"
    ctx.font = '600 15px "SF Pro Text", sans-serif'
    ctx.fillText("B.S. Computer", winX + 90, winY + 478)
    ctx.fillText("Science", winX + 90, winY + 496)
    ctx.fillStyle = "#0a84ff"
    ctx.font = '500 13px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.sidebarEducation.graduationShort, winX + 90, winY + 516)

    // Sidebar Contact me
    if (mailImg && mailImg.complete && mailImg.naturalWidth > 0) {
      ctx.drawImage(mailImg, winX + 32, winY + 564, 28, 28)
    }
    ctx.fillStyle = "#f5f5f5"
    ctx.font = '500 19px "SF Pro Text", -apple-system, sans-serif'
    ctx.fillText("Contact me", winX + 74, winY + 578)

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
    ctx.fillStyle = "#f5f5f5"
    ctx.font = '500 22px "SF Pro Text", sans-serif'
    ctx.textAlign = "center"
    ctx.fillText("‹", contentX + 60, winY + toolbarH * 0.5)
    ctx.fillText("›", contentX + 106, winY + toolbarH * 0.5)

    ctx.textAlign = "left"
    ctx.font = '700 21px "SF Pro Text", -apple-system, sans-serif'
    ctx.fillText("About Adrian", contentX + 154, winY + toolbarH * 0.5)

    // Toolbar maximize & search pill
    ctx.fillStyle = "#3a3a3c"
    ctx.beginPath()
    ctx.arc(contentX + contentW - 246, winY + toolbarH * 0.5, 22, 0, Math.PI * 2)
    ctx.fill()
    drawRoundedRect(
      contentX + contentW - 208,
      winY + toolbarH * 0.28,
      176,
      toolbarH * 0.44,
      20,
    )
    ctx.fill()
    ctx.fillStyle = "#8a8a8f"
    ctx.font = '500 17px "SF Pro Text", sans-serif'
    ctx.fillText("⌕  Search", contentX + contentW - 190, winY + toolbarH * 0.5)

    // Main Content Area (#202022)
    const bodyY = winY + toolbarH
    const bodyH = winH - toolbarH
    ctx.fillStyle = "#202022"
    ctx.fillRect(contentX, bodyY, contentW, bodyH)

    // Utility container (.about-utility)
    const cardW = Math.min(contentW * 0.88, 820)
    const cardH = bodyH * 0.86
    const cardX = contentX + (contentW - cardW) / 2
    const cardY = bodyY + (bodyH - cardH) / 2
    ctx.fillStyle = "#232326"
    drawRoundedRect(cardX, cardY, cardW, cardH, 24)
    ctx.fill()
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)"
    ctx.lineWidth = 1.5
    ctx.stroke()

    const innerPad = 42

    // Editorial About Masthead
    ctx.fillStyle = "#9e9ea6"
    ctx.font = '600 13px "SF Pro Text", sans-serif'
    ctx.fillText(
      "SAN LUIS OBISPO, CA  ·  B.S. COMPUTER SCIENCE  ·  MAY 2027",
      cardX + innerPad,
      cardY + 42,
    )
    ctx.fillStyle = "#f5f5f7"
    ctx.font = '700 42px "SF Pro Display", "SF Pro Text", sans-serif'
    ctx.fillText("Adrian Cardona", cardX + innerPad, cardY + 86)
    ctx.fillStyle = "#dadae2"
    ctx.font = '500 18px "SF Pro Text", sans-serif'
    ctx.fillText(
      "Software Engineer & Undergraduate Researcher at Cal Poly SLO",
      cardX + innerPad,
      cardY + 122,
    )
    ctx.fillStyle = "rgba(255, 255, 255, 0.09)"
    ctx.fillRect(cardX + innerPad, cardY + 154, cardW - innerPad * 2, 1.5)

    // Profile row
    ctx.fillStyle = "#a0a0aa"
    ctx.font = '600 13px "SF Pro Text", sans-serif'
    ctx.fillText("PROFILE", cardX + innerPad, cardY + 184)

    ctx.fillStyle = "#323234"
    drawRoundedRect(cardX + innerPad, cardY + 202, cardW - innerPad * 2, 96, 16)
    ctx.fill()
    ctx.strokeStyle = "#3f3f42"
    ctx.stroke()
    if (contactsImg && contactsImg.complete && contactsImg.naturalWidth > 0) {
      ctx.drawImage(contactsImg, cardX + innerPad + 20, cardY + 219, 62, 62)
    }
    ctx.fillStyle = "#f5f5f7"
    ctx.font = '600 19px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.profileRow.name, cardX + innerPad + 102, cardY + 240)
    ctx.fillStyle = "#a0a0a5"
    ctx.font = '400 15px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.profileRow.subtitle, cardX + innerPad + 102, cardY + 266)
    ctx.fillStyle = "#9a9a9f"
    ctx.font = '400 24px "SF Pro Text", sans-serif'
    ctx.fillText("›", cardX + cardW - innerPad - 30, cardY + 250)

    // Education row
    ctx.fillStyle = "#a0a0aa"
    ctx.font = '600 13px "SF Pro Text", sans-serif'
    ctx.fillText("EDUCATION", cardX + innerPad, cardY + 330)

    ctx.fillStyle = "#323234"
    drawRoundedRect(cardX + innerPad, cardY + 348, cardW - innerPad * 2, 96, 16)
    ctx.fill()
    ctx.strokeStyle = "#3f3f42"
    ctx.stroke()
    if (pagesImg && pagesImg.complete && pagesImg.naturalWidth > 0) {
      ctx.drawImage(pagesImg, cardX + innerPad + 20, cardY + 365, 62, 62)
    }
    ctx.fillStyle = "#f5f5f7"
    ctx.font = '600 19px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.educationRow.name, cardX + innerPad + 102, cardY + 386)
    ctx.fillStyle = "#a0a0a5"
    ctx.font = '400 15px "SF Pro Text", sans-serif'
    ctx.fillText(
      ABOUT_COPY.educationRow.subtitle,
      cardX + innerPad + 102,
      cardY + 412,
    )
    ctx.fillStyle = "#9a9a9f"
    ctx.font = '400 24px "SF Pro Text", sans-serif'
    ctx.fillText("›", cardX + cardW - innerPad - 30, cardY + 396)

    // Open to opportunities toggle row
    ctx.fillStyle = "#323234"
    drawRoundedRect(cardX + innerPad, cardY + 468, cardW - innerPad * 2, 96, 16)
    ctx.fill()
    ctx.strokeStyle = "#3f3f42"
    ctx.stroke()
    ctx.fillStyle = "#f5f5f7"
    ctx.font = '600 19px "SF Pro Text", sans-serif'
    ctx.fillText(ABOUT_COPY.availability.title, cardX + innerPad + 24, cardY + 506)
    ctx.fillStyle = "#a0a0a5"
    ctx.font = '400 15px "SF Pro Text", sans-serif'
    ctx.fillText(
      ABOUT_COPY.availability.subtitle,
      cardX + innerPad + 24,
      cardY + 532,
    )

    // Green switch pill
    const swX = cardX + cardW - innerPad - 110
    const swY = cardY + 494
    ctx.fillStyle = "#30d158"
    drawRoundedRect(swX, swY, 80, 44, 22)
    ctx.fill()
    ctx.fillStyle = "#ffffff"
    ctx.beginPath()
    ctx.arc(swX + 57, swY + 22, 18, 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()

    // Window crisp 1px outer border (#444448)
    ctx.strokeStyle = "#444448"
    ctx.lineWidth = 2
    drawRoundedRect(winX, winY, winW, winH, 24)
    ctx.stroke()

    // Bottom Dock (#2c2c2e)
    const dockIconSize = 62
    const dockGap = 14
    const dockPadX = 18
    const dockItemsCount = 7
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

    const dockImgs = [
      contactsImg,
      finderImg,
      null,
      pagesImg,
      settingsImg,
      mailImg,
      trashImg,
    ]
    let cursorX = dockX + dockPadX
    dockImgs.forEach((iconImg, idx) => {
      if (idx === 5) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)"
        ctx.fillRect(cursorX + 4, dockY + 14, 2, dockIconSize)
        cursorX += 20
      }
      const iy = dockY + 12
      if (iconImg && iconImg.complete && iconImg.naturalWidth > 0) {
        ctx.drawImage(iconImg, cursorX, iy, dockIconSize, dockIconSize)
      } else if (idx === 2) {
        ctx.fillStyle = "#171719"
        drawRoundedRect(cursorX, iy, dockIconSize, dockIconSize, 13)
        ctx.fill()
        const now = new Date()
        const weekday = now.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()
        const dayNum = String(now.getDate())
        ctx.fillStyle = "#ff453a"
        ctx.font = '700 13px "SF Pro Text", sans-serif'
        ctx.textAlign = "center"
        ctx.fillText(weekday, cursorX + dockIconSize / 2, iy + 18)
        ctx.fillStyle = "#f5f5f7"
        ctx.font = '400 32px "SF Pro Text", sans-serif'
        ctx.fillText(dayNum, cursorX + dockIconSize / 2, iy + 44)
        ctx.textAlign = "left"
      }
      if (idx === 0) {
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
  load("/assets/a0a65a6d1bf30335.png", (img) => {
    contactsImg = img
  })
  load("/assets/6e99d2c4425a7c79.png", (img) => {
    projectsImg = img
  })
  load("/assets/8ce9dfb7684a7bdf.png", (img) => {
    finderImg = img
  })
  load("/assets/095de492256868bb.png", (img) => {
    pagesImg = img
  })
  load("/assets/b2ff165cb8b7b910.png", (img) => {
    settingsImg = img
  })
  load(ASSETS.mailIcon, (img) => {
    mailImg = img
  })
  load(ASSETS.trashIcon, (img) => {
    trashImg = img
  })

  return {
    texture,
    dispose: () => {
      disposed = true
      texture.dispose()
    },
  }
}
