import { useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { IChingAction, IChingState } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials } from './materials'
import {
  makeTaijiFluidUniforms,
  makeTaijiTextureUniforms,
  TAIJI_FLUID_FRAGMENT_SHADER,
  TAIJI_STATIC_FRAGMENT_SHADER,
  TAIJI_TEXTURE_VERTEX_SHADER,
} from './taijiDiscShader'
import { useVideoTexture } from './useVideoTexture'

type InteractiveBaguaTaijiDeviceProps = {
  state: IChingState
  dispatch: React.Dispatch<IChingAction>
  forceFluidPause: boolean
}

const BASE_TILT = THREE.MathUtils.degToRad(-24)
const MIN_TILT = THREE.MathUtils.degToRad(-32)
const MAX_TILT = THREE.MathUtils.degToRad(-18)

export function InteractiveBaguaTaijiDevice({ state, dispatch, forceFluidPause }: InteractiveBaguaTaijiDeviceProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.baguaTaijiDeviceV5)
  const staticTexture = useTexture(ICHING_ASSETS.textures.taijiStaticV5)
  const { texture: fluidTexture, video: fluidVideo, ready: fluidReady } = useVideoTexture(ICHING_ASSETS.video.taijiFluidLoopV5, true)
  const deviceRef = useRef<THREE.Group>(null)
  const [taijiHovered, setTaijiHovered] = useState(false)
  const draggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0, yaw: 0, tilt: BASE_TILT })
  const yawRef = useRef(0)
  const targetYawRef = useRef(0)
  const tiltRef = useRef(BASE_TILT)
  const targetTiltRef = useRef(BASE_TILT)

  const staticMaterial = useMemo(() => {
    staticTexture.colorSpace = THREE.SRGBColorSpace
    staticTexture.needsUpdate = true
    return new THREE.ShaderMaterial({
      uniforms: makeTaijiTextureUniforms(staticTexture, 1),
      vertexShader: TAIJI_TEXTURE_VERTEX_SHADER,
      fragmentShader: TAIJI_STATIC_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  }, [staticTexture])

  const fluidMaterial = useMemo(() => {
    fluidTexture.colorSpace = THREE.SRGBColorSpace
    fluidTexture.needsUpdate = true
    return new THREE.ShaderMaterial({
      uniforms: makeTaijiFluidUniforms(fluidTexture, 0.46, 0),
      vertexShader: TAIJI_TEXTURE_VERTEX_SHADER,
      fragmentShader: TAIJI_FLUID_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      toneMapped: false,
      blending: THREE.NormalBlending,
    })
  }, [fluidTexture])

  const scene = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    clone.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.renderOrder = object.name.includes('taiji_') ? 18 : object.name.includes('gold') || object.name.includes('bagua_gate') ? 14 : 8
      mesh.frustumCulled = false
      if (object.name === 'taiji_texture_disc') {
        mesh.material = staticMaterial
        mesh.renderOrder = 20
        object.visible = true
      }
      if (object.name === 'taiji_fluid_overlay') {
        mesh.material = fluidMaterial
        mesh.renderOrder = 21
        object.visible = true
      }
    })
    return clone
  }, [fluidMaterial, gltf.scene, staticMaterial])

  useEffect(() => {
    if (!fluidReady) return
    if (taijiHovered || forceFluidPause) {
      fluidVideo.pause()
    } else {
      fluidVideo.play().catch(() => undefined)
    }
  }, [fluidReady, fluidVideo, forceFluidPause, taijiHovered])

  useFrame(({ clock, pointer }, delta) => {
    if (!deviceRef.current) return
    const hover = state.plateHovered ? 1 : 0
    const casting = state.phase === 'casting' ? 0.78 : 0
    const result = state.phase === 'result' || state.phase === 'hexagramReveal' ? 0.34 : 0
    const awake = Math.max(hover, casting, result)
    const pulse = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.7)

    if (!draggingRef.current) {
      targetYawRef.current += delta * (state.phase === 'entry' ? 0.03 : 0.006)
      const hoverTilt = hover ? pointer.y * 0.035 : Math.sin(clock.elapsedTime * 0.55) * 0.012
      targetTiltRef.current = THREE.MathUtils.clamp(BASE_TILT + hoverTilt, MIN_TILT, MAX_TILT)
    }

    yawRef.current = THREE.MathUtils.lerp(yawRef.current, targetYawRef.current, 1 - Math.pow(0.001, delta))
    tiltRef.current = THREE.MathUtils.lerp(tiltRef.current, targetTiltRef.current, 1 - Math.pow(0.001, delta))
    deviceRef.current.rotation.set(tiltRef.current, yawRef.current, pointer.x * 0.018)

    const fluidUniforms = fluidMaterial.uniforms as ReturnType<typeof makeTaijiFluidUniforms>
    fluidUniforms.uAwake.value = awake
    fluidUniforms.uOpacity.value = taijiHovered || forceFluidPause ? 0.38 : 0.48

    deviceRef.current.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || !mesh.material) return
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((material) => {
        const standard = asStandardMaterial(material)
        if (!standard) return
        const isGold =
          object.name.includes('gold') ||
          object.name.includes('bagua_gate') ||
          object.name.includes('outer_tick') ||
          object.name.includes('wake_node')
        if (!isGold) return
        standard.emissive.set('#c07722')
        standard.emissiveIntensity = THREE.MathUtils.lerp(
          standard.emissiveIntensity,
          0.08 + awake * (0.34 + pulse * 0.12),
          1 - Math.pow(0.002, delta),
        )
        standard.envMapIntensity = 1.08 + awake * 0.58
      })
    })
  })

  function handleDragStart(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation()
    draggingRef.current = true
    dragStartRef.current = {
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
      yaw: targetYawRef.current,
      tilt: targetTiltRef.current,
    }
    const target = event.nativeEvent.target as HTMLElement | null
    target?.setPointerCapture?.(event.nativeEvent.pointerId)
  }

  function handleDragMove(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation()
    if (!draggingRef.current) return
    const dx = event.nativeEvent.clientX - dragStartRef.current.x
    const dy = event.nativeEvent.clientY - dragStartRef.current.y
    targetYawRef.current = dragStartRef.current.yaw + dx * 0.0095
    targetTiltRef.current = THREE.MathUtils.clamp(dragStartRef.current.tilt + dy * 0.0022, MIN_TILT, MAX_TILT)
  }

  function handleDragEnd(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation()
    draggingRef.current = false
    const target = event.nativeEvent.target as HTMLElement | null
    target?.releasePointerCapture?.(event.nativeEvent.pointerId)
  }

  function handleTaijiEnter(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation()
    setTaijiHovered(true)
  }

  function handleTaijiLeave(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation()
    setTaijiHovered(false)
  }

  return (
    <group ref={deviceRef} name="InteractiveBaguaTaijiDevice" position={[0, 0.16, 0.26]} scale={0.96}>
      <primitive object={scene} />
      <mesh
        name="taiji_hit_area"
        position={[0, -0.16, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        renderOrder={82}
        onPointerEnter={handleTaijiEnter}
        onPointerOver={handleTaijiEnter}
        onPointerLeave={handleTaijiLeave}
        onPointerOut={handleTaijiLeave}
      >
        <circleGeometry args={[2.16, 96]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
      </mesh>
      <mesh
        name="device_drag_hit_area"
        position={[0, -0.42, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        renderOrder={81}
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
        onPointerEnter={(event) => {
          event.stopPropagation()
          dispatch({ type: 'SET_PLATE_HOVER', hovered: true })
        }}
        onPointerLeave={(event) => {
          event.stopPropagation()
          if (!draggingRef.current) dispatch({ type: 'SET_PLATE_HOVER', hovered: false })
        }}
      >
        <circleGeometry args={[5.42, 160]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
      </mesh>
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.baguaTaijiDeviceV5)
useTexture.preload(ICHING_ASSETS.textures.taijiStaticV5)
