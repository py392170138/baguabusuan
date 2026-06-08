import { useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { HexagramRecord, RitualPhase } from '../state'
import { cloneSceneWithUniqueMaterials } from './materials'

type HexagramOrbitProps = {
  phase: RitualPhase
  currentHexagram: HexagramRecord | null
  hexagrams: HexagramRecord[]
}

type GlyphPlane = {
  id: string
  texture: THREE.Texture
  position: THREE.Vector3
  rotationZ: number
}

export function HexagramOrbit({ phase, currentHexagram, hexagrams }: HexagramOrbitProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.hexagramOrbit)
  const atlas = useTexture(ICHING_ASSETS.textures.hexagramAtlas)
  const orbit = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    clone.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || !mesh.material) return
      mesh.renderOrder = 3
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((material) => {
        if ('transparent' in material) material.transparent = true
        if ('opacity' in material) material.opacity = 0.16
        if ('depthWrite' in material) material.depthWrite = false
        if ('color' in material && material.color instanceof THREE.Color) material.color.set('#8d5d24')
        material.needsUpdate = true
      })
    })
    return clone
  }, [gltf.scene])
  const glyphPlanes = useMemo<GlyphPlane[]>(() => {
    atlas.colorSpace = THREE.SRGBColorSpace
    orbit.updateMatrixWorld(true)

    return hexagrams.map((record, index) => {
      const anchor = orbit.getObjectByName(`hexagram_anchor_${String(index).padStart(2, '0')}`)
      const position = new THREE.Vector3()
      if (anchor) {
        anchor.getWorldPosition(position)
      } else {
        const angle = (index / 64) * Math.PI * 2
        position.set(Math.cos(angle) * 6, 0.72, Math.sin(angle) * 6)
      }

      const texture = atlas.clone()
      const [u0, v0, u1, v1] = record.uv_webgl
      texture.colorSpace = THREE.SRGBColorSpace
      texture.repeat.set(u1 - u0, v1 - v0)
      texture.offset.set(u0, v0)
      texture.needsUpdate = true

      return {
        id: record.id,
        texture,
        position: position.clone().add(new THREE.Vector3(0, 0.12, 0)),
        rotationZ: -Math.atan2(position.z, position.x),
      }
    })
  }, [atlas, hexagrams, orbit])

  useFrame((_, delta) => {
    const visible = phase === 'hexagramReveal' || phase === 'result'
    orbit.visible = visible
    orbit.rotation.y += delta * 0.01
    const highlight = orbit.getObjectByName('hexagram_highlight_ring')
    if (highlight) highlight.rotation.y += delta * 0.44
  })

  const visible = phase === 'hexagramReveal' || phase === 'result'

  return (
    <group visible={visible} position={[0, -0.06, -1.18]} scale={[0.74, 0.74, 0.74]}>
      <primitive object={orbit} />
      {glyphPlanes.map((item) => {
        const active = item.id === currentHexagram?.id
        return (
          <mesh
            key={item.id}
            position={item.position}
            rotation={[-Math.PI / 2, 0, item.rotationZ]}
            scale={active ? [0.48, 0.48, 1] : [0.28, 0.28, 1]}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={item.texture}
              transparent
              opacity={active ? 0.34 : 0.07}
              color={active ? '#e2ac56' : '#9b6f31'}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )
      })}
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.hexagramOrbit)
