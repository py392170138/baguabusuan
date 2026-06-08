import { useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { HexagramRecord, RitualPhase } from '../state'
import { cloneSceneWithUniqueMaterials } from './materials'
import { VideoPlane } from './VideoPlane'

type BaguaRingProps = {
  phase: RitualPhase
  activeHexagram: HexagramRecord | null
  hovered: boolean
}

export function BaguaRing({ phase, activeHexagram, hovered }: BaguaRingProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.baguaRing)
  const atlas = useTexture(ICHING_ASSETS.textures.baguaAtlas)
  const ring = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    atlas.colorSpace = THREE.SRGBColorSpace
    Array.from({ length: 8 }, (_, index) => {
      const gate = clone.getObjectByName(`bagua_gate_${String(index).padStart(2, '0')}`) as THREE.Mesh | undefined
      if (!gate) return
      const material = new THREE.MeshStandardMaterial({
        color: '#4a2a10',
        emissive: '#c9933d',
        emissiveIntensity: 0.34,
        metalness: 0.82,
        roughness: 0.24,
        envMapIntensity: 1.35,
      })
      const texture = atlas.clone()
      texture.colorSpace = THREE.SRGBColorSpace
      texture.repeat.set(1 / 4, 1 / 2)
      texture.offset.set((index % 4) / 4, 1 - (Math.floor(index / 4) + 1) / 2)
      texture.needsUpdate = true
      material.emissiveMap = texture
      gate.material = material
    })
    return clone
  }, [atlas, gltf.scene])

  useFrame(({ clock }, delta) => {
    const activeBoost = phase === 'casting' || phase === 'hexagramReveal' || phase === 'result' ? 1 : 0.5
    ring.rotation.y -= delta * 0.028 * activeBoost
    Array.from({ length: 8 }, (_, index) => {
      const gate = ring.getObjectByName(`bagua_gate_${String(index).padStart(2, '0')}`) as THREE.Mesh | undefined
      const material = gate?.material
      if (!material || Array.isArray(material) || !(material instanceof THREE.MeshStandardMaterial)) return
      const sweep = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.15 - index * 0.72)
      const current = activeHexagram ? 0.22 : 0
      material.emissiveIntensity = 0.28 + sweep * 0.92 * activeBoost + current
    })
  })

  const sweepOpacity =
    (phase === 'casting' || phase === 'hexagramReveal' ? 0.34 : phase === 'result' ? 0.22 : 0.1) + (hovered ? 0.22 : 0)

  return (
    <group position={[0, 0.5, 0]}>
      <primitive object={ring} />
      <VideoPlane
        src={ICHING_ASSETS.video.baguaSweepColor}
        matteSrc={ICHING_ASSETS.video.baguaSweepMatte}
        visible
        position={[0, 0.88, 0]}
        scale={[8.8, 8.8, 1]}
        opacity={sweepOpacity}
        blend="additive"
        depthTest={false}
      />
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.baguaRing)
