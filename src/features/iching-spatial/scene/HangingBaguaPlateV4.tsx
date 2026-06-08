import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { IChingState } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials } from './materials'

type HangingBaguaPlateV4Props = {
  state: IChingState
}

export function HangingBaguaPlateV4({ state }: HangingBaguaPlateV4Props) {
  const gltf = useGLTF(ICHING_ASSETS.models.hangingBaguaPlateV4)
  const groupRef = useRef<THREE.Group>(null)
  const scene = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    clone.traverse((object) => {
      if (object.name.startsWith('coin_')) object.visible = false
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.renderOrder = object.name.includes('gold') || object.name.includes('bagua_gate') ? 14 : 8
    })
    return clone
  }, [gltf.scene])

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return
    const hover = state.plateHovered ? 1 : 0
    const casting = state.phase === 'casting' ? 0.78 : 0
    const result = state.phase === 'result' || state.phase === 'hexagramReveal' ? 0.34 : 0
    const awake = Math.max(hover, casting, result)
    const pulse = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.6)

    groupRef.current.traverse((object) => {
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
          object.name.includes('hexagram_micro')
        const isTaiji = object.name.includes('taiji_')
        if (isGold) {
          standard.emissive.set('#c27a24')
          standard.emissiveIntensity = THREE.MathUtils.lerp(
            standard.emissiveIntensity,
            0.10 + awake * (0.38 + pulse * 0.16),
            1 - Math.pow(0.002, delta),
          )
          standard.envMapIntensity = 1.02 + awake * 0.65
        }
        if (isTaiji) {
          standard.envMapIntensity = 0.78 + awake * 0.22
        }
      })
    })

    const pointerOffsetX = (state.platePointer.x - 0.5) * 0.016
    const pointerOffsetZ = (state.platePointer.y - 0.58) * -0.018
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, pointerOffsetX, 1 - Math.pow(0.001, delta))
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, pointerOffsetZ, 1 - Math.pow(0.001, delta))
  })

  return (
    <group ref={groupRef} name="HangingBaguaPlateV4" position={[0, 0.12, 0.08]} scale={0.96}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.hangingBaguaPlateV4)
