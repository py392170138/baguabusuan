import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { IChingAction, IChingState } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials, forEachMaterial } from './materials'

type HangingBaguaPlateProps = {
  state: IChingState
  dispatch: React.Dispatch<IChingAction>
}

type CoinBase = {
  object: THREE.Object3D
  position: THREE.Vector3
  rotation: THREE.Euler
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export function HangingBaguaPlate({ state, dispatch }: HangingBaguaPlateProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.hangingBaguaPlate)
  const groupRef = useRef<THREE.Group>(null)
  const lastPointerRef = useRef({ x: 0.5, y: 0.5 })

  const { plate, glowMaterials, coinBases } = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    const glow: THREE.MeshStandardMaterial[] = []

    clone.traverse((object) => {
      if (object.name.includes("gold") || object.name.includes("bagua_gate") || object.name.includes("plate_outer_tick")) {
        forEachMaterial(object, (material) => {
          const standard = asStandardMaterial(material)
          if (!standard) return
          standard.emissive = new THREE.Color("#d3912f")
          standard.emissiveIntensity = object.name.includes("gold_wake") ? 0.34 : 0.18
          standard.envMapIntensity = 1.2
          glow.push(standard)
        })
      } else {
        forEachMaterial(object, (material) => {
          const standard = asStandardMaterial(material)
          if (!standard) return
          standard.envMapIntensity = object.name.includes("taiji") ? 0.7 : 1.0
          standard.roughness = Math.min(Math.max(standard.roughness, 0.24), 0.64)
        })
      }
    })

    const coins: CoinBase[] = [0, 1, 2].flatMap((index) => {
      const object = clone.getObjectByName(`coin_${index.toString().padStart(2, "0")}`)
      if (!object) return []
      return [
        {
          object,
          position: object.position.clone(),
          rotation: object.rotation.clone(),
        },
      ]
    })

    return { plate: clone, glowMaterials: glow, coinBases: coins }
  }, [gltf.scene])

  useFrame(({ clock }, delta) => {
    const wake = state.plateHovered || state.phase === "casting" ? 1 : state.phase === "result" ? 0.38 : 0.12
    const pointerX = state.platePointer.x - 0.5
    const pointerY = state.platePointer.y - 0.5

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, pointerX * 0.055, 1 - Math.pow(0.001, delta))
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -pointerY * 0.045, 1 - Math.pow(0.001, delta))
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, state.plateHovered ? 0.16 : 0, 1 - Math.pow(0.004, delta))
    }

    glowMaterials.forEach((material, index) => {
      const ripple = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.2 + index * 0.19)
      material.emissiveIntensity = 0.12 + wake * (0.18 + ripple * 0.26)
    })

    coinBases.forEach((base, index) => {
      const active = state.phase === "casting"
      const settle = state.phase === "result" ? 0.08 : 0
      const lift = active ? Math.abs(Math.sin(clock.elapsedTime * 5.8 + index * 1.7)) * 0.72 : settle
      base.object.position.x = THREE.MathUtils.lerp(base.object.position.x, base.position.x + (active ? Math.sin(clock.elapsedTime * 2.4 + index) * 0.12 : 0), 0.18)
      base.object.position.y = THREE.MathUtils.lerp(base.object.position.y, base.position.y + lift, 0.18)
      base.object.position.z = THREE.MathUtils.lerp(base.object.position.z, base.position.z + (active ? 0.36 : state.plateHovered ? 0.08 : 0), 0.18)
      base.object.rotation.x += delta * (active ? 8.5 + index : 0.18)
      base.object.rotation.y += delta * (active ? 3.8 + index * 0.5 : 0.05)
      if (!active) {
        base.object.rotation.z = THREE.MathUtils.lerp(base.object.rotation.z, base.rotation.z, 0.08)
      }
    })
  })

  function updatePointer(event: ThreeEvent<PointerEvent>) {
    const x = clamp01(event.point.x / 11.4 + 0.5)
    const y = clamp01(0.5 - event.point.y / 11.4)
    const last = lastPointerRef.current
    if (Math.abs(last.x - x) < 0.015 && Math.abs(last.y - y) < 0.015) return
    lastPointerRef.current = { x, y }
    dispatch({ type: "SET_PLATE_POINTER", x, y })
  }

  return (
    <group ref={groupRef} name="HangingBaguaPlate">
      <primitive object={plate} />
      <mesh
        name="plate_hover_hit_area"
        position={[0, 0, 1.15]}
        onPointerEnter={(event) => {
          updatePointer(event)
          dispatch({ type: "SET_PLATE_HOVER", hovered: true })
        }}
        onPointerMove={updatePointer}
        onPointerLeave={() => dispatch({ type: "SET_PLATE_HOVER", hovered: false })}
      >
        <circleGeometry args={[5.8, 96]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.hangingBaguaPlate)
