import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { ICHING_ASSETS } from '../assets'
import type { RitualPhase } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials, forEachMaterial } from './materials'

type BronzeMirrorProps = {
  phase: RitualPhase
}

export function BronzeMirror({ phase }: BronzeMirrorProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.bronzeMirror)
  const mirror = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    forEachMaterial(clone, (material) => {
      const standard = asStandardMaterial(material)
      if (!standard) return
      standard.metalness = Math.max(standard.metalness, 0.78)
      standard.roughness = Math.min(Math.max(standard.roughness, 0.28), 0.58)
      standard.envMapIntensity = 1.1
    })
    return clone
  }, [gltf.scene])

  useFrame((_, delta) => {
    const phaseBoost = phase === 'entry' ? 1.35 : 1
    const inner = mirror.getObjectByName('mirror_inner_disc')
    const outer = mirror.getObjectByName('mirror_outer_ring')
    const relief = mirror.getObjectByName('mirror_relief_pattern')
    const grooves = mirror.getObjectByName('mirror_highlight_grooves')
    if (inner) inner.rotation.y += delta * 0.05 * phaseBoost
    if (outer) outer.rotation.y -= delta * 0.035 * phaseBoost
    if (relief) relief.rotation.y += delta * 0.018
    if (grooves) grooves.rotation.y += delta * 0.12
  })

  return <primitive object={mirror} position={[0, 0, 0]} />
}

useGLTF.preload(ICHING_ASSETS.models.bronzeMirror)
