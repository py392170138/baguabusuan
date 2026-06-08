import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { RitualPhase } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials, forEachMaterial } from './materials'
import { useVideoTexture } from './useVideoTexture'
import { makeVideoAlphaUniforms, VIDEO_ALPHA_FRAGMENT_SHADER, VIDEO_ALPHA_VERTEX_SHADER } from './videoAlphaShader'

type TaijiCoreProps = {
  phase: RitualPhase
  hovered: boolean
}

export function TaijiCore({ phase, hovered }: TaijiCoreProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.taijiDisc)
  const { texture } = useVideoTexture(ICHING_ASSETS.video.taijiFluidColor)
  const { texture: matteTexture } = useVideoTexture(ICHING_ASSETS.video.taijiFluidMatte)
  const taijiSymbolTexture = useMemo(() => createTaijiSymbolTexture(), [])
  const taiji = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    forEachMaterial(clone, (material) => {
      const standard = asStandardMaterial(material)
      if (!standard) return
      standard.envMapIntensity = 0.9
      standard.roughness = Math.min(Math.max(standard.roughness, 0.2), 0.55)
    })
    return clone
  }, [gltf.scene])

  useMemo(() => {
    const mask = taiji.getObjectByName('taiji_video_mask') as THREE.Mesh | undefined
    if (mask) mask.visible = false

    ;['taiji_white_fish', 'taiji_black_fish'].forEach((name) => {
      const mesh = taiji.getObjectByName(name) as THREE.Mesh | undefined
      const material = mesh?.material
      if (!material || Array.isArray(material) || !(material instanceof THREE.MeshStandardMaterial)) return
      material.color = new THREE.Color(name === 'taiji_black_fish' ? '#080706' : '#ead8b7')
      material.emissiveMap = texture
      material.emissive = new THREE.Color(name === 'taiji_black_fish' ? '#243040' : '#ead9b6')
      material.emissiveIntensity = name === 'taiji_black_fish' ? 0.42 : 0.72
      material.envMapIntensity = 1.15
      material.needsUpdate = true
    })
  }, [taiji, texture])

  useFrame((_, delta) => {
    const speed = phase === 'casting' ? 0.18 : 0.08
    taiji.rotation.y += delta * speed
  })

  const fluidOpacity = hovered ? 0.28 : phase === 'casting' ? 0.24 : phase === 'hexagramReveal' || phase === 'result' ? 0.2 : 0.12
  const fluidUniforms = useMemo(() => makeVideoAlphaUniforms(texture, matteTexture, fluidOpacity, true), [fluidOpacity, matteTexture, texture])

  return (
    <group position={[0, 0.32, 0]}>
      <primitive object={taiji} />
      <mesh name="taiji_readable_symbol_plane" position={[0, 0.585, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.28, 3.28, 1]} renderOrder={24}>
        <circleGeometry args={[1, 160]} />
        <meshBasicMaterial
          map={taijiSymbolTexture}
          transparent
          opacity={0.94}
          depthWrite={false}
          depthTest={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh name="taiji_fluid_alpha_plane" position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.78, 3.78, 1]} renderOrder={26}>
        <circleGeometry args={[1, 160]} />
        <shaderMaterial
          uniforms={fluidUniforms}
          vertexShader={VIDEO_ALPHA_VERTEX_SHADER}
          fragmentShader={VIDEO_ALPHA_FRAGMENT_SHADER}
          transparent
          blending={THREE.NormalBlending}
          depthWrite={false}
          depthTest={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function createTaijiSymbolTexture() {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.47
  const warmWhite = '#e7d4ad'
  const inkBlack = '#070605'

  ctx.clearRect(0, 0, size, size)
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.clip()

  ctx.fillStyle = warmWhite
  ctx.fillRect(0, 0, size, size)

  ctx.fillStyle = inkBlack
  ctx.beginPath()
  ctx.arc(cx, cy, radius, Math.PI / 2, Math.PI * 1.5, false)
  ctx.arc(cx, cy - radius / 2, radius / 2, Math.PI * 1.5, Math.PI / 2, true)
  ctx.arc(cx, cy + radius / 2, radius / 2, Math.PI * 1.5, Math.PI / 2, false)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = warmWhite
  ctx.beginPath()
  ctx.arc(cx, cy - radius / 2, radius * 0.11, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = inkBlack
  ctx.beginPath()
  ctx.arc(cx, cy + radius / 2, radius * 0.11, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

useGLTF.preload(ICHING_ASSETS.models.taijiDisc)
