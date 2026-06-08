import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import { gateKeyFromObjectName, gatesForHexagram, TRIGRAM_BY_KEY } from '../bagua'
import type { IChingAction, IChingState } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials } from './materials'
import {
  makeTaijiTextureUniforms,
  TAIJI_STATIC_FRAGMENT_SHADER,
  TAIJI_TEXTURE_VERTEX_SHADER,
} from './taijiDiscShader'
import { useVideoTexture } from './useVideoTexture'

type BaguaRingV7Props = {
  state: IChingState
  dispatch: React.Dispatch<IChingAction>
  forceFluidPause: boolean
  onHoverGate: (key: string | null) => void
}

// face normal is +Y (ring lies flat); positive tilt leans the face up toward the camera
const BASE_TILT = THREE.MathUtils.degToRad(38)
const MIN_TILT = THREE.MathUtils.degToRad(24)
const MAX_TILT = THREE.MathUtils.degToRad(54)
const DEVICE_SCALE = 0.82
const HOVER_LIFT = 0.16

type GateGroup = { key: string; objects: THREE.Object3D[]; baseY: number[] }

export function BaguaRingV7({ state, dispatch, forceFluidPause, onHoverGate }: BaguaRingV7Props) {
  const ringGltf = useGLTF(ICHING_ASSETS.models.baguaWheelV8)
  // center taiji = a single live looping video (the seamless yin-yang fluid loop)
  const { texture: taijiTex, video: taijiVideo, ready: taijiReady } = useVideoTexture(
    ICHING_ASSETS.video.taijiLoopV8,
    true,
  )

  const deviceRef = useRef<THREE.Group>(null)
  const draggingRef = useRef(false)
  const dragStart = useRef({ x: 0, y: 0, yaw: 0, tilt: BASE_TILT })
  const yaw = useRef(0)
  const targetYaw = useRef(0)
  const tilt = useRef(BASE_TILT)
  const targetTilt = useRef(BASE_TILT)
  const hoverGateRef = useRef<string | null>(null)
  const focusGateRef = useRef<string | null>(null)
  const taijiHoverRef = useRef(false)

  const ringScene = useMemo(() => cloneSceneWithUniqueMaterials(ringGltf.scene), [ringGltf.scene])

  // cache the non-gate glow meshes once (frame / bezel / star) instead of traversing every frame
  const glowMeshes = useMemo(() => {
    const out: THREE.Mesh[] = []
    ringScene.traverse((o) => {
      if (gateKeyFromObjectName(o.name)) return
      const mesh = o as THREE.Mesh
      if (mesh.isMesh && (o.name.includes('frame') || o.name.includes('bezel') || o.name.includes('star') || o.name.includes('gold'))) {
        out.push(mesh)
      }
    })
    return out
  }, [ringScene])

  // group ring meshes by trigram so a gate + its relief + label light & lift together
  const gateGroups = useMemo(() => {
    const map = new Map<string, GateGroup>()
    ringScene.traverse((o) => {
      const key = gateKeyFromObjectName(o.name)
      if (!key) return
      if (!map.has(key)) map.set(key, { key, objects: [], baseY: [] })
      const g = map.get(key)!
      g.objects.push(o)
      g.baseY.push(o.position.y)
    })
    ringScene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) mesh.frustumCulled = false
    })
    return Array.from(map.values())
  }, [ringScene])

  const taijiMaterial = useMemo(() => {
    taijiTex.colorSpace = THREE.SRGBColorSpace
    return new THREE.ShaderMaterial({
      uniforms: makeTaijiTextureUniforms(taijiTex, 1.0),
      vertexShader: TAIJI_TEXTURE_VERTEX_SHADER,
      fragmentShader: TAIJI_STATIC_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  }, [taijiTex])

  // keep the taiji video playing in real time (honours an explicit external pause only)
  useEffect(() => {
    if (!taijiReady) return
    if (forceFluidPause) taijiVideo.pause()
    else taijiVideo.play().catch(() => undefined)
  }, [taijiReady, taijiVideo, forceFluidPause])

  const activeGates = useMemo(() => {
    const set = new Set<string>()
    const hx = state.currentHexagram
    if (hx) {
      const g = gatesForHexagram(hx.lines_bottom_to_top)
      if (g) {
        set.add(g.lower)
        set.add(g.upper)
      }
    }
    return set
  }, [state.currentHexagram])

  useFrame(({ clock, pointer }, delta) => {
    const device = deviceRef.current
    if (!device) return
    const ease = 1 - Math.pow(0.0015, delta)
    const slowEase = 1 - Math.pow(0.02, delta)

    if (!draggingRef.current) {
      const focusKey = focusGateRef.current
      if (focusKey && TRIGRAM_BY_KEY[focusKey]) {
        // spin the chosen gate to the top via the shortest equivalent angle
        const desired = THREE.MathUtils.degToRad(TRIGRAM_BY_KEY[focusKey].angleDeg)
        const twoPi = Math.PI * 2
        targetYaw.current = desired + twoPi * Math.round((yaw.current - desired) / twoPi)
      } else {
        targetYaw.current += delta * (state.phase === 'entry' ? 0.05 : 0.02)
      }
      const drift = Math.sin(clock.elapsedTime * 0.5) * 0.02
      targetTilt.current = THREE.MathUtils.clamp(BASE_TILT + drift + pointer.y * 0.03, MIN_TILT, MAX_TILT)
    }

    yaw.current = THREE.MathUtils.lerp(yaw.current, targetYaw.current, ease)
    tilt.current = THREE.MathUtils.lerp(tilt.current, targetTilt.current, ease)
    device.rotation.set(tilt.current, yaw.current, pointer.x * 0.02)

    const hover = hoverGateRef.current
    const focus = focusGateRef.current
    const awake = state.plateHovered || hover || state.phase === 'casting' ? 1 : 0
    const pulse = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.6)

    // per-gate highlight + lift
    for (const group of gateGroups) {
      const lit = group.key === hover || group.key === focus || activeGates.has(group.key)
      const strong = group.key === focus || activeGates.has(group.key)
      const targetLift = group.key === hover || group.key === focus ? HOVER_LIFT : 0
      group.objects.forEach((obj, i) => {
        obj.position.y = THREE.MathUtils.lerp(obj.position.y, group.baseY[i] + targetLift, slowEase)
        const mesh = obj as THREE.Mesh
        if (!mesh.isMesh || !mesh.material) return
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach((m) => {
          const std = asStandardMaterial(m)
          if (!std) return
          const isRelief = obj.name.includes('trigram') || obj.name.includes('label')
          std.emissive.set(strong ? '#d8521f' : isRelief ? '#e0a23a' : '#c07722')
          const target = lit ? (strong ? 0.85 + pulse * 0.25 : 0.45 + pulse * 0.18) : isRelief ? 0.12 : 0.05
          std.emissiveIntensity = THREE.MathUtils.lerp(std.emissiveIntensity, target, slowEase)
          std.envMapIntensity = 1.0 + (lit ? 0.7 : 0) + awake * 0.2
        })
      })
    }

    // frame / bezel / star-ring breathe a faint gold glow when the wheel is awake (cached list)
    for (const mesh of glowMeshes) {
      if (!mesh.material) continue
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const isStar = mesh.name.includes('star')
      mats.forEach((m) => {
        const std = asStandardMaterial(m)
        if (!std) return
        std.emissive.set('#bb7d2c')
        std.emissiveIntensity = THREE.MathUtils.lerp(
          std.emissiveIntensity,
          (isStar ? 0.08 : 0.05) + awake * (0.22 + pulse * 0.14),
          slowEase,
        )
        std.envMapIntensity = 1.15 + awake * 0.5
      })
    }

    // taiji video brightens slightly on center hover (no pause — it stays live)
    const tm = taijiMaterial.uniforms as ReturnType<typeof makeTaijiTextureUniforms>
    tm.uOpacity.value = THREE.MathUtils.lerp(tm.uOpacity.value, taijiHoverRef.current ? 1.0 : 0.94, slowEase)
    // force the VideoTexture to upload the current frame (robust across browsers/headless)
    if (taijiVideo.readyState >= 2) taijiTex.needsUpdate = true
  })

  // drag layer: ONLY moves the compass while dragging — never touches gate hover
  function handleDragMove(event: ThreeEvent<PointerEvent>) {
    if (!draggingRef.current) return
    const dx = event.nativeEvent.clientX - dragStart.current.x
    const dy = event.nativeEvent.clientY - dragStart.current.y
    targetYaw.current = dragStart.current.yaw + dx * 0.009
    targetTilt.current = THREE.MathUtils.clamp(dragStart.current.tilt + dy * 0.0022, MIN_TILT, MAX_TILT)
  }

  // ring: resolve which gate is under the cursor
  function handleRingMove(event: ThreeEvent<PointerEvent>) {
    if (draggingRef.current) return
    const key = gateKeyFromObjectName(event.object.name)
    if (key !== hoverGateRef.current) {
      hoverGateRef.current = key
      onHoverGate(key)
      if (key) dispatch({ type: 'SET_PLATE_HOVER', hovered: true })
    }
  }

  function handleRingOut() {
    if (draggingRef.current) return
    if (hoverGateRef.current) {
      hoverGateRef.current = null
      onHoverGate(null)
    }
  }

  function handleGateClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation()
    const key = gateKeyFromObjectName(event.object.name)
    if (!key) return
    focusGateRef.current = focusGateRef.current === key ? null : key
  }

  function handleDragStart(event: ThreeEvent<PointerEvent>) {
    draggingRef.current = true
    dragStart.current = {
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
      yaw: targetYaw.current,
      tilt: targetTilt.current,
    }
    ;(event.nativeEvent.target as HTMLElement | null)?.setPointerCapture?.(event.nativeEvent.pointerId)
  }

  function handleDragEnd(event: ThreeEvent<PointerEvent>) {
    draggingRef.current = false
    ;(event.nativeEvent.target as HTMLElement | null)?.releasePointerCapture?.(event.nativeEvent.pointerId)
  }

  return (
    <group ref={deviceRef} name="BaguaRingV7Device" position={[0, 0.18, 0.1]} scale={DEVICE_SCALE}>
      {/* drag layer behind everything */}
      <mesh
        name="device_drag_hit"
        position={[0, -0.3, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
      >
        <circleGeometry args={[6.2, 96]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* taiji center: single live looping video filling the hollow wheel center, facing +Y */}
      <mesh material={taijiMaterial} position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={17}>
        <planeGeometry args={[6.05, 6.05]} />
      </mesh>
      {/* taiji hover sensor */}
      <mesh
        name="taiji_hit"
        position={[0, 0.3, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={40}
        onPointerEnter={(e) => {
          e.stopPropagation()
          taijiHoverRef.current = true
        }}
        onPointerLeave={(e) => {
          e.stopPropagation()
          taijiHoverRef.current = false
        }}
      >
        <circleGeometry args={[2.3, 64]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
      </mesh>

      {/* the bagua wheel — gates are interactive */}
      <primitive
        object={ringScene}
        onPointerMove={handleRingMove}
        onPointerOut={handleRingOut}
        onClick={handleGateClick}
      />

    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.baguaWheelV8)
