import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { gsap } from "gsap"
import { frameMacBook } from "@/lib/macbookFraming"
import { buildMacBookHardware } from "@/lib/macbookHardware"
import { createPortfolioScreenTexture } from "@/lib/macbookScreenPainter"

export type EntryStage = "entering" | "inside" | "outside"

interface MacBookCanvasProps {
  stage: EntryStage
  reducedMotion?: boolean
  onEnterComplete: () => void
  onRequestEnter: () => void
}

export default function MacBookCanvas({
  stage,
  reducedMotion: reducedMotionProp,
  onEnterComplete,
  onRequestEnter,
}: MacBookCanvasProps) {
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null)
  const [lidOpen, setLidOpen] = useState(true)

  const stageRef = useRef<EntryStage>(stage)
  const reducedMotionRef = useRef<boolean>(Boolean(reducedMotionProp))
  const onEnterCompleteRef = useRef(onEnterComplete)
  const onRequestEnterRef = useRef(onRequestEnter)

  useEffect(() => {
    stageRef.current = stage
    reducedMotionRef.current = Boolean(reducedMotionProp)
    onEnterCompleteRef.current = onEnterComplete
    onRequestEnterRef.current = onRequestEnter
  }, [stage, reducedMotionProp, onEnterComplete, onRequestEnter])

  const controlsRef = useRef<{
    triggerStage: (nextStage: EntryStage) => void
    skipIntro: () => void
    toggleLid: () => void
  } | null>(null)

  useEffect(() => {
    const container = containerEl
    if (!container) return

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100,
    )
    camera.position.set(0, 0.18, 4.1)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: window.innerWidth <= 760,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      onEnterCompleteRef.current()
      return
    }

    const gl = renderer.getContext()
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info")
    const rendererName = debugInfo
      ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      : ""
    if (/swiftshader|llvmpipe|software/i.test(rendererName)) {
      renderer.dispose()
      onEnterCompleteRef.current()
      return
    }

    const renderLimit = Math.min(
      4096,
      renderer.capabilities.maxTextureSize,
      gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    )
    let viewWidth = container.clientWidth || window.innerWidth
    let viewHeight = container.clientHeight || window.innerHeight

    const resizeDrawingBuffer = () => {
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      if (!w || !h) return
      viewWidth = w
      viewHeight = h
      const mobile = w <= 760
      const desired = Math.min(window.devicePixelRatio || 1, 2)
      const ratio = Math.min(
        desired,
        renderLimit / w,
        renderLimit / h,
        Math.sqrt((mobile ? 2500000 : 4000000) / (w * h)),
        2,
      )
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h)
    }
    resizeDrawingBuffer()
    renderer.autoClear = false
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.85
    container.appendChild(renderer.domElement)

    // Studio environment map for Space Black aluminum reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    pmremGenerator.compileEquirectangularShader()
    const studio = new THREE.Scene()
    studio.background = new THREE.Color(0x505664)
    const softbox = (
      w: number,
      h: number,
      color: number,
      intensity: number,
      position: THREE.Vector3,
    ) => {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(intensity),
          side: THREE.DoubleSide,
        }),
      )
      panel.position.copy(position)
      panel.lookAt(0, 0, 0)
      studio.add(panel)
    }
    softbox(7, 3, 0xf1f4ff, 3, new THREE.Vector3(-4, 5, 1))
    softbox(2, 8, 0xffffff, 4, new THREE.Vector3(5, 2, -3))
    softbox(9, 1, 0xc3cfff, 2, new THREE.Vector3(0, 1, 6))
    softbox(8, 6, 0x11151f, 0.5, new THREE.Vector3(0, -2, -5))
    scene.environment = pmremGenerator.fromScene(studio, 0.06).texture
    studio.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        ;(object.material as THREE.Material).dispose()
      }
    })

    const ambientLight = new THREE.AmbientLight(0xe4e8ff, 0.72)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0)
    keyLight.position.set(2.5, 4.5, 4.0)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(
      window.innerWidth <= 760 ? 1024 : 2048,
      window.innerWidth <= 760 ? 1024 : 2048,
    )
    Object.assign(keyLight.shadow.camera, {
      left: -5,
      right: 5,
      top: 5,
      bottom: -5,
      near: 0.1,
      far: 20,
    })
    keyLight.shadow.normalBias = 0.012
    keyLight.shadow.bias = -0.00015
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0x7185b6, 1.2)
    fillLight.position.set(-4, 2.5, 1)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffffff, 3.2)
    rimLight.position.set(0, 4.0, -4.5)
    scene.add(rimLight)

    const bounceLight = new THREE.DirectionalLight(0xe8eeff, 0.45)
    bounceLight.position.set(-1, -3.5, 2.5)
    scene.add(bounceLight)

    const screenAsset = createPortfolioScreenTexture(renderer)
    const hardware = buildMacBookHardware(renderer, screenAsset.texture)
    scene.add(hardware.laptopGroup)
    scene.add(hardware.shadowMesh)

    const isMobile = () => viewWidth <= 760
    const baseState = () => ({
      x: 0,
      y: isMobile() ? -0.14 : -0.12,
      scale: isMobile() ? 1.0 : 1.18,
    })

    const state = {
      ...baseState(),
      rx: 0.24,
      ry: 0.44,
      rz: -0.05,
      lid: 0,
      cy: 0.65,
      cz: 5.3,
      lookY: 0.1,
      zoom: 0,
    }

    let activeTween: gsap.core.Timeline | gsap.core.Tween | null = null
    let disposed = false
    let loopRunning = false
    let rafId = 0

    // Interactive pointer parallax in 3D space
    const pointer = { targetX: 0, targetY: 0, currX: 0, currY: 0 }

    const productBounds = new THREE.Box3()
    const viewDirection = new THREE.Vector3()
    const shadowCenter = new THREE.Vector3()
    const screenWorldCenter = new THREE.Vector3()
    const screenWorldQuat = new THREE.Quaternion()
    const screenNormal = new THREE.Vector3()
    const framedCamPos = new THREE.Vector3()
    const framedTarget = new THREE.Vector3()
    const zoomCamPos = new THREE.Vector3()
    const lookTarget = new THREE.Vector3()
    const startedAt = performance.now()

    const renderFrame = () => {
      if (disposed) return
      const t = (performance.now() - startedAt) / 1000
      pointer.currX += (pointer.targetX - pointer.currX) * 0.08
      pointer.currY += (pointer.targetY - pointer.currY) * 0.08

      const damping = 1 - state.zoom
      const floatAmt = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.015 * damping
      const tiltRy = pointer.currX * 0.24 * damping
      const tiltRx = pointer.currY * 0.12 * damping

      hardware.laptopGroup.position.set(state.x, state.y + floatAmt, 0)
      hardware.laptopGroup.scale.setScalar(state.scale)
      hardware.laptopGroup.rotation.set(
        state.rx + tiltRx,
        state.ry + tiltRy,
        state.rz,
      )
      hardware.lidGroup.rotation.x = state.lid

      hardware.laptopGroup.updateMatrixWorld(true)
      productBounds.setFromObject(hardware.laptopGroup)
      camera.fov = 38
      const activeAspect = viewWidth / Math.max(1, viewHeight)
      viewDirection.set(0, state.cy - state.lookY, state.cz)
      frameMacBook(camera, productBounds, activeAspect, viewDirection)

      if (state.zoom > 0.001) {
        framedCamPos.copy(camera.position)
        productBounds.getCenter(framedTarget)

        hardware.screenMesh.getWorldPosition(screenWorldCenter)
        hardware.screenMesh.getWorldQuaternion(screenWorldQuat)
        screenNormal.set(0, -1, 0).applyQuaternion(screenWorldQuat).normalize()

        const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))
        const tanX = tanY * activeAspect
        const worldScreenH = hardware.screenH * state.scale
        const worldScreenW = hardware.screenW * state.scale
        const coverDist =
          Math.min(worldScreenH / (2 * tanY), worldScreenW / (2 * tanX)) * 0.94

        zoomCamPos
          .copy(screenWorldCenter)
          .addScaledVector(screenNormal, coverDist)
        camera.position.lerpVectors(framedCamPos, zoomCamPos, state.zoom)
        lookTarget.lerpVectors(framedTarget, screenWorldCenter, state.zoom)
        camera.aspect = activeAspect
        camera.lookAt(lookTarget)
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }

      const overlayOpacity =
        stageRef.current === "inside"
          ? 1
          : THREE.MathUtils.clamp((state.zoom - 0.84) / 0.14, 0, 1)
      document.documentElement.style.setProperty(
        "--entry-opacity",
        String(overlayOpacity),
      )

      hardware.shadowMat.opacity = 0.45 * (1 - state.zoom)
      productBounds.getCenter(shadowCenter)
      hardware.shadowMesh.position.set(
        shadowCenter.x,
        productBounds.min.y - 0.18,
        shadowCenter.z,
      )
      hardware.screenGlowLight.intensity = state.lid < -0.2 ? 0.72 : 0

      renderer.setScissorTest(false)
      renderer.setViewport(0, 0, viewWidth, viewHeight)
      renderer.clear()
      renderer.render(scene, camera)
    }

    const tick = () => {
      if (!loopRunning || disposed) return
      renderFrame()
      rafId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (loopRunning || disposed) return
      loopRunning = true
      tick()
    }

    const stopLoop = () => {
      loopRunning = false
      cancelAnimationFrame(rafId)
    }

    const playEntrance = () => {
      activeTween?.kill()
      if (reducedMotion || reducedMotionRef.current) {
        state.zoom = 1
        state.lid = -1.64
        renderFrame()
        document.documentElement.style.setProperty("--entry-opacity", "1")
        onEnterCompleteRef.current()
        return
      }
      startLoop()
      Object.assign(state, {
        ...baseState(),
        rx: 0.22,
        ry: 0.4,
        rz: -0.04,
        lid: 0,
        cy: 0.62,
        cz: 5.2,
        zoom: 0,
      })
      setLidOpen(true)
      const tl = gsap.timeline({
        onComplete: () => {
          onEnterCompleteRef.current()
        },
      })
      // 1. Rotate face-on & swing the Space Black lid open
      tl.to(
        state,
        {
          rx: 0.06,
          ry: 0,
          rz: 0,
          lid: -1.64,
          cy: 0.42,
          duration: 0.56,
          ease: "power2.out",
        },
        0.04,
      )
      // 2. Dive cleanly into the Liquid Retina display
      tl.to(
        state,
        {
          zoom: 1,
          cy: 0.35,
          duration: 0.85,
          ease: "power3.inOut",
        },
        0.48,
      )
      activeTween = tl
    }

    const playZoomOut = () => {
      activeTween?.kill()
      startLoop()
      Object.assign(state, {
        ...baseState(),
        rx: 0.06,
        ry: 0,
        rz: 0,
        lid: -1.64,
        cy: 0.35,
        zoom: 1,
      })
      setLidOpen(true)
      activeTween = gsap.to(state, {
        zoom: 0,
        rx: 0.14,
        ry: -0.26,
        rz: 0.02,
        cy: 0.5,
        duration: 0.95,
        ease: "power3.inOut",
      })
    }

    const skipToInside = () => {
      activeTween?.kill()
      startLoop()
      activeTween = gsap.to(state, {
        rx: 0.06,
        ry: 0,
        rz: 0,
        lid: -1.64,
        cy: 0.35,
        zoom: 1,
        duration: 0.52,
        ease: "power3.out",
        onComplete: () => {
          onEnterCompleteRef.current()
        },
      })
    }

    const toggleLid = () => {
      if (stageRef.current !== "outside") return
      activeTween?.kill()
      const nextOpen = state.lid > -0.5
      setLidOpen(nextOpen)
      activeTween = gsap.to(state, {
        lid: nextOpen ? -1.64 : 0,
        rx: nextOpen ? 0.12 : 0.24,
        ry: nextOpen ? -0.22 : 0.42,
        duration: 0.75,
        ease: "power2.inOut",
      })
    }

    controlsRef.current = {
      triggerStage: (nextStage) => {
        if (nextStage === "entering") {
          playEntrance()
        } else if (nextStage === "outside") {
          playZoomOut()
        } else {
          activeTween?.kill()
          state.zoom = 1
          document.documentElement.style.setProperty("--entry-opacity", "1")
          stopLoop()
        }
      },
      skipIntro: skipToInside,
      toggleLid,
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (stageRef.current === "inside") return
      pointer.targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      pointer.targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
    }

    const handleWheel = (e: WheelEvent) => {
      if (stageRef.current !== "outside") return
      e.preventDefault()
      activeTween?.kill()
      if (state.lid > -1.2) {
        gsap.to(state, {
          lid: -1.64,
          rx: 0.06,
          ry: 0,
          rz: 0,
          duration: 0.45,
          ease: "power2.out",
        })
        setLidOpen(true)
      }
      const nextZoom = THREE.MathUtils.clamp(
        state.zoom + e.deltaY * 0.0014,
        0,
        1,
      )
      state.zoom = nextZoom
      if (nextZoom >= 0.94) {
        onRequestEnterRef.current()
        skipToInside()
      }
    }

    const handleResize = () => {
      resizeDrawingBuffer()
      Object.assign(state, baseState())
      camera.aspect = viewWidth / Math.max(1, viewHeight)
      camera.updateProjectionMatrix()
      if (!loopRunning && stageRef.current !== "inside") renderFrame()
    }

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop()
      } else if (stageRef.current !== "inside") {
        startLoop()
      }
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("wheel", handleWheel, { passive: false })
    window.addEventListener("resize", handleResize)
    document.addEventListener("visibilitychange", handleVisibility)

    // Initial mount behavior
    if (stageRef.current === "entering") {
      playEntrance()
    } else if (stageRef.current === "outside") {
      playZoomOut()
    } else {
      document.documentElement.style.setProperty("--entry-opacity", "1")
    }

    return () => {
      disposed = true
      stopLoop()
      activeTween?.kill()
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("wheel", handleWheel)
      window.removeEventListener("resize", handleResize)
      document.removeEventListener("visibilitychange", handleVisibility)
      screenAsset.dispose()
      hardware.dispose()
      scene.environment?.dispose()
      pmremGenerator.dispose()
      keyLight.shadow.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      controlsRef.current = null
    }
  }, [containerEl])

  useEffect(() => {
    controlsRef.current?.triggerStage(stage)
  }, [stage])

  useEffect(() => {
    if (stage !== "entering") return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === "Shift") return
      e.preventDefault()
      controlsRef.current?.skipIntro()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [stage])

  return (
    <div
      className={`macbook-stage stage-${stage}`}
      aria-hidden={stage === "inside"}
    >
      <div
        ref={setContainerEl}
        className="macbook-canvas"
        onClick={() => {
          if (stage === "entering") controlsRef.current?.skipIntro()
          else if (stage === "outside") {
            onRequestEnter()
            controlsRef.current?.skipIntro()
          }
        }}
      />

      {stage === "entering" && (
        <div className="boot-overlay">
          <button
            type="button"
            className="boot-label"
            onClick={() => controlsRef.current?.skipIntro()}
          >
            <span className="boot-dot" />
            <span>OPENING PORTFOLIOOS…</span>
            <small>CLICK OR PRESS ANY KEY TO SKIP</small>
          </button>
        </div>
      )}

      {stage === "outside" && (
        <div className="outside-hud">
          <button
            type="button"
            className="outside-pill primary"
            onClick={() => {
              onRequestEnter()
              controlsRef.current?.skipIntro()
            }}
          >
            Enter portfolioOS
          </button>
          <button
            type="button"
            className="outside-pill"
            onClick={() => controlsRef.current?.toggleLid()}
          >
            {lidOpen ? "Close Lid" : "Open Lid"}
          </button>
          <span className="outside-hint">
            Move cursor to inspect · Scroll or click MacBook to enter
          </span>
        </div>
      )}
    </div>
  )
}
