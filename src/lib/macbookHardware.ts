import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

export interface MacBookHardware {
  laptopGroup: THREE.Group
  lidGroup: THREE.Group
  screenMesh: THREE.Mesh
  screenPlaneMat: THREE.MeshBasicMaterial
  glass: THREE.Mesh
  screenGlowLight: THREE.PointLight
  shadowMesh: THREE.Mesh
  shadowMat: THREE.MeshBasicMaterial
  width: number
  depth: number
  screenW: number
  screenH: number
  dispose: () => void
}

function createRoundedRect(w: number, h: number, r: number) {
  const shape = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.quadraticCurveTo(x + w, y, x + w, y + r)
  shape.lineTo(x + w, y + h - r)
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  shape.lineTo(x + r, y + h)
  shape.quadraticCurveTo(x, y + h, x, y + h - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  return shape
}

function createDisplayShape(
  w: number,
  h: number,
  topR: number,
  botR: number = 0.005,
) {
  const shape = new THREE.Shape()
  const hw = w / 2
  const hh = h / 2
  shape.moveTo(-hw + botR, -hh)
  shape.lineTo(hw - botR, -hh)
  if (botR > 0) shape.quadraticCurveTo(hw, -hh, hw, -hh + botR)
  shape.lineTo(hw, hh - topR)
  shape.quadraticCurveTo(hw, hh, hw - topR, hh)
  shape.lineTo(-hw + topR, hh)
  shape.quadraticCurveTo(-hw, hh, -hw, hh - topR)
  shape.lineTo(-hw, -hh + botR)
  if (botR > 0) shape.quadraticCurveTo(-hw, -hh, -hw + botR, -hh)
  shape.closePath()
  return shape
}

function createNotchShape(w: number, h: number, cornerR: number) {
  const shape = new THREE.Shape()
  const hw = w / 2
  shape.moveTo(-hw, h)
  shape.lineTo(hw, h)
  shape.lineTo(hw, cornerR)
  shape.quadraticCurveTo(hw, 0, hw - cornerR, 0)
  shape.lineTo(-hw + cornerR, 0)
  shape.quadraticCurveTo(-hw, 0, -hw, cornerR)
  shape.lineTo(-hw, h)
  shape.closePath()
  return shape
}

/** Builds the 3D Space Black 16-inch MacBook Pro assembly. */
export function buildMacBookHardware(
  renderer: THREE.WebGLRenderer,
  screenTexture: THREE.Texture,
): MacBookHardware {
  const laptopGroup = new THREE.Group()
  const width = 3.25
  const depth = 2.15
  const baseThickness = 0.065
  const cornerRadius = 0.12

  const grainData = new Uint8Array(256 * 256 * 4)
  let grainSeed = 1729
  for (let i = 0; i < 256 * 256; i++) {
    grainSeed = (Math.imul(grainSeed, 1664525) + 1013904223) >>> 0
    const value = 110 + (grainSeed >>> 26)
    grainData.set([value, value, value, 255], i * 4)
  }
  const grain = new THREE.DataTexture(grainData, 256, 256)
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping
  grain.repeat.set(7, 7)
  grain.magFilter = THREE.LinearFilter
  grain.needsUpdate = true

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    metalness: 0.92,
    roughness: 0.28,
    bumpMap: grain,
    bumpScale: 0.0006,
    envMapIntensity: 1.45,
  })

  // Base chassis
  const baseGroup = new THREE.Group()
  const baseGeom = new THREE.ExtrudeGeometry(
    createRoundedRect(width, depth, cornerRadius),
    {
      depth: baseThickness,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 8,
    },
  )
  baseGeom.center()
  baseGeom.rotateX(Math.PI / 2)
  baseGroup.add(new THREE.Mesh(baseGeom, aluminumMat))

  const undersideGeometry = new THREE.ExtrudeGeometry(
    createRoundedRect(width - 0.012, depth - 0.012, cornerRadius),
    {
      depth: 0.003,
      bevelEnabled: true,
      bevelSize: 0.003,
      bevelThickness: 0.002,
      bevelSegments: 3,
    },
  )
  undersideGeometry.center()
  undersideGeometry.rotateX(Math.PI / 2)
  const underside = new THREE.Mesh(
    undersideGeometry,
    new THREE.MeshStandardMaterial({
      color: 0x202329,
      metalness: 0.95,
      roughness: 0.34,
    }),
  )
  underside.position.y = -baseThickness / 2 - 0.012
  baseGroup.add(underside)

  const screwGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.002, 16)
  const screwMat = new THREE.MeshStandardMaterial({
    color: 0x555b66,
    metalness: 1,
    roughness: 0.3,
  })
  for (const x of [-1.38, 0, 1.38]) {
    for (const z of [-0.88, 0.88]) {
      const screw = new THREE.Mesh(screwGeo, screwMat)
      screw.position.set(x, -0.049, z)
      baseGroup.add(screw)
    }
  }

  // Front thumb scoop
  const scoopGeom = new THREE.ExtrudeGeometry(
    createRoundedRect(0.42, 0.022, 0.008),
    {
      depth: 0.015,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 4,
    },
  )
  scoopGeom.center()
  scoopGeom.rotateX(Math.PI / 2)
  const scoopMesh = new THREE.Mesh(
    scoopGeom,
    new THREE.MeshStandardMaterial({
      color: 0x4e5460,
      metalness: 0.88,
      roughness: 0.35,
      bumpMap: grain,
      bumpScale: 0.0003,
      envMapIntensity: 0.75,
    }),
  )
  scoopMesh.position.set(0, baseThickness / 2 + 0.002, depth / 2 - 0.006)
  baseGroup.add(scoopMesh)

  const scoopWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.36, 16).rotateZ(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x16181e }),
  )
  scoopWell.position.set(0, baseThickness / 2 + 0.004, depth / 2 - 0.005)
  baseGroup.add(scoopWell)

  // Keyboard tray & ANSI keys
  const kbWidth = 2.62
  const kbDepth = 1.07
  const kbGeom = new THREE.ExtrudeGeometry(
    createRoundedRect(kbWidth, kbDepth, 0.04),
    { depth: 0.005, bevelEnabled: false },
  )
  kbGeom.center()
  kbGeom.rotateX(Math.PI / 2)
  const kbTray = new THREE.Mesh(
    kbGeom,
    new THREE.MeshStandardMaterial({
      color: 0x181a20,
      metalness: 0.75,
      roughness: 0.52,
      bumpMap: grain,
      bumpScale: 0.0004,
      envMapIntensity: 0.4,
    }),
  )
  kbTray.position.set(0, 0.038, -0.3)
  baseGroup.add(kbTray)

  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x151619,
    roughness: 0.65,
    metalness: 0.02,
    envMapIntensity: 0.15,
  })
  const keyGeometries = new Map<string, THREE.BufferGeometry>()
  const getKeyGeo = (w: number, d: number, r: number = 0.0035) => {
    const sig = `${w.toFixed(4)}_${d.toFixed(4)}`
    if (!keyGeometries.has(sig)) {
      keyGeometries.set(sig, new RoundedBoxGeometry(w, 0.014, d, 4, r))
    }
    return keyGeometries.get(sig)!
  }

  const labelCanvas = document.createElement("canvas")
  const textureScale =
    window.innerWidth > 760 && renderer.capabilities.maxTextureSize >= 4096
      ? 2
      : 1
  labelCanvas.width = 2048 * textureScale
  labelCanvas.height = 900 * textureScale
  const labels = labelCanvas.getContext("2d")!
  labels.scale(textureScale, textureScale)
  labels.fillStyle = "rgba(240, 242, 248, 0.94)"
  labels.textAlign = "center"
  labels.textBaseline = "middle"

  const drawLabel = (
    text: string,
    worldX: number,
    worldZ: number,
    isSmall: boolean = false,
  ) => {
    const u = ((worldX + kbWidth / 2) / kbWidth) * 2048
    const v = ((worldZ + 0.3 + kbDepth / 2) / kbDepth) * 900
    labels.font = isSmall
      ? '600 16px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
      : '600 24px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif'
    labels.fillText(text, u, v)
  }

  const keyGap = 0.022
  const usableW = kbWidth - 0.08
  const standardRows = [
    {
      keys: [
        "esc",
        "F1",
        "F2",
        "F3",
        "F4",
        "F5",
        "F6",
        "F7",
        "F8",
        "F9",
        "F10",
        "F11",
        "F12",
        "touchid",
      ],
      weights: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      height: 0.062,
    },
    {
      keys: [
        "~",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "0",
        "-",
        "=",
        "delete",
      ],
      weights: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.4],
      height: 0.122,
    },
    {
      keys: [
        "tab",
        "Q",
        "W",
        "E",
        "R",
        "T",
        "Y",
        "U",
        "I",
        "O",
        "P",
        "[",
        "]",
        "\\",
      ],
      weights: [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
      height: 0.122,
    },
    {
      keys: [
        "caps lock",
        "A",
        "S",
        "D",
        "F",
        "G",
        "H",
        "J",
        "K",
        "L",
        ";",
        "'",
        "return",
      ],
      weights: [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.8],
      height: 0.122,
    },
    {
      keys: [
        "shift",
        "Z",
        "X",
        "C",
        "V",
        "B",
        "N",
        "M",
        ",",
        ".",
        "/",
        "shift",
      ],
      weights: [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
      height: 0.122,
    },
  ]

  standardRows.forEach((rowDef, ri) => {
    const sumW = rowDef.weights.reduce((a, b) => a + b, 0)
    const unit = (usableW - (rowDef.keys.length - 1) * keyGap) / sumW
    let currX = -usableW / 2
    const z = -0.3 - kbDepth / 2 + 0.083 + ri * 0.172
    rowDef.keys.forEach((label, ki) => {
      const kw = rowDef.weights[ki] * unit
      const kx = currX + kw / 2
      const key = new THREE.Mesh(getKeyGeo(kw, rowDef.height), keyMat)
      key.position.set(kx, 0.043, z)
      baseGroup.add(key)
      if (label === "touchid") {
        const touchRing = new THREE.Mesh(
          new THREE.RingGeometry(0.018, 0.021, 32).rotateX(-Math.PI / 2),
          new THREE.MeshStandardMaterial({
            color: 0x4a4e58,
            metalness: 0.9,
            roughness: 0.25,
          }),
        )
        touchRing.position.set(kx, 0.0505, z)
        baseGroup.add(touchRing)
      } else {
        drawLabel(label, kx, z, label.length > 2 || label.startsWith("F"))
      }
      currX += kw + keyGap
    })
  })

  const row5Z = -0.3 - kbDepth / 2 + 0.083 + 5 * 0.172
  const row5Weights = [1.0, 1.0, 1.0, 1.25, 5.4, 1.25, 1.0, 1.0, 1.0, 1.0]
  const row5Unit =
    (usableW - 9 * keyGap) / row5Weights.reduce((a, b) => a + b, 0)
  let r5X = -usableW / 2
  const row5Labels = [
    "fn",
    "control",
    "option",
    "command",
    " ",
    "command",
    "option",
  ]
  row5Labels.forEach((label, ki) => {
    const kw = row5Weights[ki] * row5Unit
    const kx = r5X + kw / 2
    const key = new THREE.Mesh(getKeyGeo(kw, 0.122), keyMat)
    key.position.set(kx, 0.043, row5Z)
    baseGroup.add(key)
    if (label.trim()) drawLabel(label, kx, row5Z, true)
    r5X += kw + keyGap
  })

  const arrowColW = row5Weights[7] * row5Unit
  const arrowH = 0.054
  const arrowZOffset = 0.033
  const placeArrow = (x: number, z: number, glyph: string) => {
    const key = new THREE.Mesh(getKeyGeo(arrowColW, arrowH), keyMat)
    key.position.set(x, 0.043, z)
    baseGroup.add(key)
    drawLabel(glyph, x, z, true)
  }
  placeArrow(r5X + arrowColW / 2, row5Z + arrowZOffset, "◀")
  r5X += arrowColW + keyGap
  placeArrow(r5X + arrowColW / 2, row5Z - arrowZOffset, "▲")
  placeArrow(r5X + arrowColW / 2, row5Z + arrowZOffset, "▼")
  r5X += arrowColW + keyGap
  placeArrow(r5X + arrowColW / 2, row5Z + arrowZOffset, "▶")

  const labelTexture = new THREE.CanvasTexture(labelCanvas)
  labelTexture.colorSpace = THREE.SRGBColorSpace
  labelTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  labelTexture.minFilter = THREE.LinearMipmapLinearFilter
  labelTexture.magFilter = THREE.LinearFilter

  const labelPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(kbWidth, kbDepth).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: labelTexture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  )
  labelPlane.position.set(0, 0.0503, -0.3)
  baseGroup.add(labelPlane)

  // Force Touch Trackpad
  const tpWidth = 1.3
  const tpDepth = 0.76
  const tpGeom = new THREE.ExtrudeGeometry(
    createRoundedRect(tpWidth, tpDepth, 0.035),
    { depth: 0.002, bevelEnabled: false },
  )
  tpGeom.center()
  tpGeom.rotateX(Math.PI / 2)
  const trackpad = new THREE.Mesh(
    tpGeom,
    new THREE.MeshStandardMaterial({
      color: 0x1b1e24,
      metalness: 0.72,
      roughness: 0.28,
      envMapIntensity: 1.0,
    }),
  )
  trackpad.position.set(0, 0.049, 0.62)
  baseGroup.add(trackpad)

  const tpBorderGeom = new THREE.ShapeGeometry(
    createRoundedRect(tpWidth + 0.005, tpDepth + 0.005, 0.037),
  )
  tpBorderGeom.rotateX(-Math.PI / 2)
  const tpBorderMesh = new THREE.Mesh(
    tpBorderGeom,
    new THREE.MeshBasicMaterial({ color: 0x727a87 }),
  )
  tpBorderMesh.position.set(0, 0.0475, 0.62)
  baseGroup.add(tpBorderMesh)

  // Side I/O sockets
  const socketMat = new THREE.MeshBasicMaterial({ color: 0x08090c })
  const socketRim = new THREE.MeshStandardMaterial({
    color: 0x777c85,
    metalness: 1,
    roughness: 0.23,
  })
  const pinMat = new THREE.MeshStandardMaterial({
    color: 0x747980,
    metalness: 0.8,
    roughness: 0.3,
  })
  const socket = (
    side: number,
    z: number,
    w: number,
    h: number,
    kind: "usb" | "magsafe" | "sd" | "hdmi",
  ) => {
    const group = new THREE.Group()
    const faceX = side * (width / 2 + 0.0145)
    const surround = new THREE.Mesh(
      new THREE.ShapeGeometry(
        createRoundedRect(w + 0.014, h + 0.012, Math.min(h * 0.45, 0.013)),
        24,
      ),
      socketRim,
    )
    surround.rotation.y = (side * Math.PI) / 2
    surround.position.set(faceX, 0, z)
    group.add(surround)
    let holeShape = createRoundedRect(w, h, Math.min(h * 0.44, 0.01))
    if (kind === "hdmi") {
      holeShape = new THREE.Shape()
      holeShape.moveTo(-w / 2, h / 2)
      holeShape.lineTo(w / 2, h / 2)
      holeShape.lineTo(w / 2 - 0.015, -h / 2)
      holeShape.lineTo(-w / 2 + 0.015, -h / 2)
      holeShape.closePath()
    }
    const cavity = new THREE.Mesh(
      new THREE.ShapeGeometry(holeShape, 24),
      socketMat,
    )
    cavity.rotation.y = (side * Math.PI) / 2
    cavity.position.set(faceX + side * 0.0008, 0, z)
    group.add(cavity)
    if (kind === "usb" || kind === "hdmi") {
      const tongue = new THREE.Mesh(
        new THREE.BoxGeometry(0.0018, 0.004, w * 0.68),
        pinMat,
      )
      tongue.position.set(faceX + side * 0.0017, -0.001, z)
      group.add(tongue)
    }
    if (kind === "magsafe") {
      for (let i = 0; i < 5; i++) {
        const pin = new THREE.Mesh(
          new THREE.SphereGeometry(0.003, 8, 6),
          new THREE.MeshStandardMaterial({
            color: 0xcbb987,
            metalness: 1,
            roughness: 0.3,
          }),
        )
        pin.position.set(faceX + side * 0.0017, 0, z + (i - 2) * 0.021)
        group.add(pin)
      }
    }
    baseGroup.add(group)
  }
  socket(-1, -0.82, 0.18, 0.026, "magsafe")
  socket(-1, -0.55, 0.085, 0.027, "usb")
  socket(-1, -0.35, 0.085, 0.027, "usb")
  const audio = new THREE.Mesh(new THREE.CircleGeometry(0.018, 32), socketMat)
  audio.rotation.y = -Math.PI / 2
  audio.position.set(-width / 2 - 0.0158, 0, -0.14)
  baseGroup.add(audio)
  socket(1, -0.8, 0.145, 0.035, "hdmi")
  socket(1, -0.53, 0.085, 0.027, "usb")
  socket(1, -0.2, 0.255, 0.015, "sd")

  // Rubber feet & hinge
  const footGeom = new THREE.CylinderGeometry(0.065, 0.065, 0.014, 24)
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    roughness: 0.85,
  })
  ;[
    [-width / 2 + 0.38, -baseThickness / 2 - 0.016, -depth / 2 + 0.38],
    [width / 2 - 0.38, -baseThickness / 2 - 0.016, -depth / 2 + 0.38],
    [-width / 2 + 0.38, -baseThickness / 2 - 0.016, depth / 2 - 0.38],
    [width / 2 - 0.38, -baseThickness / 2 - 0.016, depth / 2 - 0.38],
  ].forEach(([x, y, z]) => {
    const foot = new THREE.Mesh(footGeom, footMat)
    foot.position.set(x, y, z)
    baseGroup.add(foot)
  })

  const hingeGeom = new THREE.CylinderGeometry(0.02, 0.02, width * 0.74, 24)
  hingeGeom.rotateZ(Math.PI / 2)
  const hinge = new THREE.Mesh(
    hingeGeom,
    new THREE.MeshStandardMaterial({
      color: 0x0a0c0e,
      metalness: 0.85,
      roughness: 0.35,
    }),
  )
  hinge.position.set(0, baseThickness / 2 - 0.004, -depth / 2)
  baseGroup.add(hinge)
  for (const x of [-width * 0.36, width * 0.36]) {
    const knuckle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.027, 0.027, 0.18, 32).rotateZ(Math.PI / 2),
      aluminumMat,
    )
    knuckle.position.set(x, baseThickness / 2, -depth / 2 + 0.014)
    baseGroup.add(knuckle)
  }
  laptopGroup.add(baseGroup)

  // Lid assembly
  const lidGroup = new THREE.Group()
  lidGroup.position.set(0, 0.077, -depth / 2)
  const lidContent = new THREE.Group()
  const lidThickness = 0.024
  const lidGeom = new THREE.ExtrudeGeometry(
    createRoundedRect(width, depth, cornerRadius),
    {
      depth: lidThickness,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 4,
    },
  )
  lidGeom.center()
  lidGeom.rotateX(Math.PI / 2)
  const lidBackMesh = new THREE.Mesh(lidGeom, aluminumMat)
  lidBackMesh.position.set(0, lidThickness / 2, depth / 2)
  lidContent.add(lidBackMesh)

  const gasketShape = createRoundedRect(width - 0.035, depth - 0.035, 0.09)
  gasketShape.holes.push(
    new THREE.Path(
      createRoundedRect(width - 0.12, depth - 0.12, 0.045).getPoints(32),
    ),
  )
  const gasketGeometry = new THREE.ExtrudeGeometry(gasketShape, {
    depth: 0.018,
    bevelEnabled: false,
    curveSegments: 32,
  })
  gasketGeometry.center()
  gasketGeometry.rotateX(Math.PI / 2)
  const gasket = new THREE.Mesh(
    gasketGeometry,
    new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.85 }),
  )
  gasket.position.set(0, -0.0165, depth / 2)
  lidContent.add(gasket)

  // Apple Logo on lid
  const mark = new THREE.Shape()
  mark.moveTo(0, -0.25)
  mark.bezierCurveTo(-0.11, -0.31, -0.16, -0.27, -0.23, -0.18)
  mark.bezierCurveTo(-0.36, -0.01, -0.35, 0.16, -0.23, 0.23)
  mark.bezierCurveTo(-0.13, 0.29, -0.06, 0.23, 0, 0.23)
  mark.bezierCurveTo(0.08, 0.23, 0.16, 0.3, 0.25, 0.22)
  mark.bezierCurveTo(0.16, 0.17, 0.15, 0.04, 0.29, -0.02)
  mark.bezierCurveTo(0.24, -0.16, 0.13, -0.32, 0.06, -0.27)
  mark.bezierCurveTo(0.03, -0.25, 0.01, -0.25, 0, -0.25)
  const logoMaterial = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    metalness: 1,
    roughness: 0.08,
    envMapIntensity: 1.65,
  })
  const logo = new THREE.Mesh(new THREE.ShapeGeometry(mark, 48), logoMaterial)
  logo.rotation.set(-Math.PI / 2, 0, Math.PI)
  logo.scale.setScalar(0.7)
  logo.position.set(0, lidThickness + 0.013, depth / 2)
  lidContent.add(logo)

  const leaf = new THREE.Shape()
  leaf.moveTo(-0.01, 0.28)
  leaf.bezierCurveTo(-0.02, 0.37, 0.05, 0.43, 0.13, 0.43)
  leaf.bezierCurveTo(0.14, 0.35, 0.07, 0.28, -0.01, 0.28)
  const leafMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(leaf, 32),
    logoMaterial,
  )
  leafMesh.rotation.set(-Math.PI / 2, 0, Math.PI)
  leafMesh.scale.setScalar(0.7)
  leafMesh.position.copy(logo.position)
  lidContent.add(leafMesh)

  const chinMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.03, 0.06).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x050608 }),
  )
  chinMesh.position.set(0, -0.025, 0.03)
  lidContent.add(chinMesh)

  // Liquid Retina Display
  const screenW = width - 0.12
  const screenH = depth - 0.12
  const screenPlaneGeom = new THREE.ShapeGeometry(
    createDisplayShape(screenW, screenH, 0.045, 0.005),
    32,
  )
  const positions = screenPlaneGeom.getAttribute("position")
  const screenUV = new Float32Array(positions.count * 2)
  for (let i = 0; i < positions.count; i++) {
    screenUV[i * 2] = positions.getX(i) / screenW + 0.5
    screenUV[i * 2 + 1] = positions.getY(i) / screenH + 0.5
  }
  screenPlaneGeom.setAttribute("uv", new THREE.BufferAttribute(screenUV, 2))
  screenPlaneGeom.rotateX(Math.PI / 2)

  const screenPlaneMat = new THREE.MeshBasicMaterial({
    map: screenTexture,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
  const screenMesh = new THREE.Mesh(screenPlaneGeom, screenPlaneMat)
  screenMesh.position.set(0, -0.026, depth / 2)
  lidContent.add(screenMesh)

  const bezel = new THREE.Mesh(
    new THREE.ShapeGeometry(
      createDisplayShape(width - 0.04, depth - 0.04, 0.088, 0.01),
      32,
    ).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x08090d, side: THREE.DoubleSide }),
  )
  bezel.position.set(0, -0.024, depth / 2)
  lidContent.add(bezel)

  const notchH = 0.068
  const notchMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(createNotchShape(0.35, notchH, 0.013), 24).rotateX(
      Math.PI / 2,
    ),
    new THREE.MeshBasicMaterial({
      color: 0x08090d,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  )
  notchMesh.position.set(0, -0.0272, depth - 0.06 - notchH)
  lidContent.add(notchMesh)

  const webcam = new THREE.Mesh(
    new THREE.CircleGeometry(0.0078, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0x0c101c,
      metalness: 0.9,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    }),
  )
  webcam.rotation.x = Math.PI / 2
  webcam.position.set(0, -0.0274, depth - 0.094)
  lidContent.add(webcam)

  const webcamPupil = new THREE.Mesh(
    new THREE.CircleGeometry(0.0035, 24),
    new THREE.MeshBasicMaterial({ color: 0x142036 }),
  )
  webcamPupil.rotation.x = Math.PI / 2
  webcamPupil.position.set(0, -0.0275, depth - 0.094)
  lidContent.add(webcamPupil)

  const cameraSensor = new THREE.Mesh(
    new THREE.CircleGeometry(0.0022, 16),
    new THREE.MeshBasicMaterial({ color: 0x122418 }),
  )
  cameraSensor.rotation.x = Math.PI / 2
  cameraSensor.position.set(0.03, -0.0274, depth - 0.094)
  lidContent.add(cameraSensor)

  const micPinhole = new THREE.Mesh(
    new THREE.CircleGeometry(0.0016, 12),
    new THREE.MeshBasicMaterial({ color: 0x040507 }),
  )
  micPinhole.rotation.x = Math.PI / 2
  micPinhole.position.set(-0.03, -0.0274, depth - 0.094)
  lidContent.add(micPinhole)

  const glass = new THREE.Mesh(
    screenPlaneGeom.clone(),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 n; varying vec3 v; varying vec2 tex;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);tex=uv;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec3 n;varying vec3 v;varying vec2 tex;
      void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.5);float strip=smoothstep(.1,.5,tex.x+tex.y*.25)*(1.-smoothstep(.65,1.2,tex.x+tex.y*.25));gl_FragColor=vec4(.45,.65,1.,f*.14+strip*.018);}`,
    }),
  )
  glass.position.copy(screenMesh.position)
  glass.position.y -= 0.0007
  lidContent.add(glass)

  const screenGlowLight = new THREE.PointLight(0x7090ff, 1.6, 2.5)
  screenGlowLight.position.set(0, -0.15, depth * 0.45)
  lidContent.add(screenGlowLight)

  lidGroup.add(lidContent)
  laptopGroup.add(lidGroup)

  laptopGroup.traverse((object) => {
    if (
      object instanceof THREE.Mesh &&
      object.material instanceof THREE.MeshStandardMaterial &&
      !object.material.transparent
    ) {
      object.castShadow = true
      object.receiveShadow = true
    }
  })

  // Ground contact shadow
  const shadowCanvas = document.createElement("canvas")
  shadowCanvas.width = 512
  shadowCanvas.height = 512
  const shadowCtx = shadowCanvas.getContext("2d")
  if (shadowCtx) {
    const grad = shadowCtx.createRadialGradient(256, 256, 30, 256, 256, 240)
    grad.addColorStop(0, "rgba(20, 30, 60, 0.28)")
    grad.addColorStop(0.4, "rgba(40, 60, 110, 0.14)")
    grad.addColorStop(0.7, "rgba(80, 100, 160, 0.04)")
    grad.addColorStop(1, "rgba(0, 0, 0, 0)")
    shadowCtx.fillStyle = grad
    shadowCtx.fillRect(0, 0, 512, 512)
  }
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas)
  const shadowGeom = new THREE.PlaneGeometry(5.2, 4.2)
  shadowGeom.rotateX(-Math.PI / 2)
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0.85,
  })
  const shadowMesh = new THREE.Mesh(shadowGeom, shadowMat)
  shadowMesh.position.set(0, -1.05, 0)

  return {
    laptopGroup,
    lidGroup,
    screenMesh,
    screenPlaneMat,
    glass,
    screenGlowLight,
    shadowMesh,
    shadowMat,
    width,
    depth,
    screenW,
    screenH,
    dispose: () => {
      grain.dispose()
      labelTexture.dispose()
      shadowTexture.dispose()
      laptopGroup.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const mats = Array.isArray(object.material)
            ? object.material
            : [object.material]
          mats.forEach((m) => m.dispose())
        }
      })
      shadowGeom.dispose()
      shadowMat.dispose()
    },
  }
}
