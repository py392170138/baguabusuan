import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { RitualPhase } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials } from './materials'
import { VideoPlane } from './VideoPlane'

type RitualCoinsV7Props = {
  phase: RitualPhase
  coinBurstToken: number
  onCoinPointer?: (hovered: boolean) => void
}

const COIN_SRC = [
  ICHING_ASSETS.models.coinQianlongV7,
  ICHING_ASSETS.models.coinJiaqingV7,
  ICHING_ASSETS.models.coinDaoguangV7,
]
// rest layout (x, y, z), scale, rest-roll — clustered in the LOWER-LEFT foreground, clear of
// the wheel, resting over the turtle shell. jiaqing (middle) is the larger forward "main" coin.
const LAYOUT = [
  { pos: [-7.75, -0.75, 4.9] as const, scale: 2.0, roll: -0.2 },
  { pos: [-6.7, -0.5, 5.4] as const, scale: 2.2, roll: 0.05 },
  { pos: [-6.0, -0.95, 5.1] as const, scale: 2.0, roll: 0.18 },
]
// turtle shell (occult divining vessel) sits behind/under the coin cluster as a cradle
const TURTLE_POS: [number, number, number] = [-7.0, -1.9, 3.1]
const TURTLE_SCALE = 1.9
const TURTLE_YAW = 0.42
// cluster centre — coin-burst effect & idle anchor
const CLUSTER_CENTER: [number, number, number] = [-6.7, 0.2, 5.0]
// warm fill so the metallic coins/turtle read in the otherwise dim lower-left corner
const CLUSTER_LIGHT: [number, number, number] = [-5.4, 1.3, 5.2]
// face normal is +Y; the camera looks steeply down, so ~1.0rad faces the disc at the camera
const REST_TILT = 1.0

export function RitualCoinsV7({ phase, coinBurstToken, onCoinPointer }: RitualCoinsV7Props) {
  const gltf0 = useGLTF(COIN_SRC[0])
  const gltf1 = useGLTF(COIN_SRC[1])
  const gltf2 = useGLTF(COIN_SRC[2])
  const turtleGltf = useGLTF(ICHING_ASSETS.models.turtleShellV8)
  const groupRef = useRef<THREE.Group>(null)

  // turtle shell: one static bronze vessel, materials tuned to sit with the coins/wheel
  const turtle = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(turtleGltf.scene)
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.renderOrder = 22
      const std = asStandardMaterial(mesh.material as THREE.Material)
      if (std) {
        std.envMapIntensity = 1.25
        std.emissive.set('#2c1908')
        std.emissiveIntensity = 0.11
      }
    })
    return clone
  }, [turtleGltf.scene])

  const coins = useMemo(() => {
    return [gltf0.scene, gltf1.scene, gltf2.scene].map((scene) => {
      const clone = cloneSceneWithUniqueMaterials(scene)
      clone.traverse((o) => {
        if (o.name.includes('collision_proxy')) o.visible = false
        const mesh = o as THREE.Mesh
        if (mesh.isMesh) mesh.renderOrder = 24
      })
      return clone
    })
  }, [gltf0.scene, gltf1.scene, gltf2.scene])

  // cache coin meshes (+ gold flag) once so the frame loop doesn't traverse every frame
  const coinMeshes = useMemo(() => {
    const out: { mesh: THREE.Mesh; gold: boolean }[] = []
    coins.forEach((c) =>
      c.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (mesh.isMesh && mesh.material) {
          out.push({ mesh, gold: o.name.includes('front_characters') || o.name.includes('edge_wear') })
        }
      }),
    )
    return out
  }, [coins])

  useFrame(({ clock }, delta) => {
    const root = groupRef.current
    if (!root) return
    const active = phase === 'casting'
    root.visible = phase !== 'entry'
    const slow = 1 - Math.pow(0.001, delta)

    root.children.forEach((wrap, index) => {
      const { pos, roll } = LAYOUT[index]
      const stagger = index * 0.7
      if (active) {
        const flight = clock.elapsedTime * (6.0 + index * 0.6) + stagger
        wrap.position.x = pos[0] + Math.sin(clock.elapsedTime * 1.6 + index) * 0.16
        wrap.position.y = pos[1] + Math.abs(Math.sin(clock.elapsedTime * 4.6 + stagger)) * 1.0
        wrap.position.z = pos[2] + Math.cos(clock.elapsedTime * 1.5 + index) * 0.12
        wrap.rotation.x = flight
        wrap.rotation.y = Math.sin(flight) * 0.6
        wrap.rotation.z = roll + clock.elapsedTime * (2.0 + index * 0.4)
      } else {
        wrap.position.x = THREE.MathUtils.lerp(wrap.position.x, pos[0], slow)
        wrap.position.y = THREE.MathUtils.lerp(wrap.position.y, pos[1] + Math.sin(clock.elapsedTime * 0.8 + index) * 0.04, slow)
        wrap.position.z = THREE.MathUtils.lerp(wrap.position.z, pos[2], slow)
        wrap.rotation.x = THREE.MathUtils.lerp(wrap.rotation.x, REST_TILT, slow)
        wrap.rotation.y = THREE.MathUtils.lerp(wrap.rotation.y, 0, slow)
        wrap.rotation.z = THREE.MathUtils.lerp(wrap.rotation.z, roll, slow)
      }
    })

    for (const { mesh, gold } of coinMeshes) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      mats.forEach((m) => {
        const std = asStandardMaterial(m)
        if (!std) return
        std.emissive.set(active ? '#a83c12' : gold ? '#7a4a18' : '#3a2410')
        std.emissiveIntensity = THREE.MathUtils.lerp(std.emissiveIntensity, active ? 0.4 : gold ? 0.22 : 0.08, slow)
        std.envMapIntensity = active ? 1.5 : 1.1
      })
    }
  })

  return (
    <group name="RitualCoinsV7">
      {/* warm fill aimed at the lower-left vessel cluster (keeps the rest of the scene unchanged) */}
      <pointLight position={CLUSTER_LIGHT} intensity={26} distance={17} decay={2} color="#ffce86" />
      {/* turtle-shell divining vessel — static, sits behind/under the coin cluster (lower-left) */}
      <group position={TURTLE_POS} scale={TURTLE_SCALE} rotation={[0, TURTLE_YAW, 0]} visible={phase !== 'entry'}>
        <primitive object={turtle} />
      </group>

      <group
        ref={groupRef}
        onPointerOver={(e) => {
          e.stopPropagation()
          onCoinPointer?.(true)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          onCoinPointer?.(false)
        }}
      >
        {coins.map((coin, index) => (
          <group key={index} position={LAYOUT[index].pos as unknown as [number, number, number]} scale={LAYOUT[index].scale}>
            <primitive object={coin} />
          </group>
        ))}
      </group>
      {/* coin-burst — mounted only during a cast (unmounts after, freeing the decoder) */}
      {(phase === 'casting' || phase === 'hexagramReveal') && (
        <VideoPlane
          src={ICHING_ASSETS.video.coinCastBurstV4Color}
          matteSrc={ICHING_ASSETS.video.coinCastBurstV4Matte}
          visible={coinBurstToken > 0}
          playKey={coinBurstToken}
          position={CLUSTER_CENTER}
          scale={[4.8, 4.8, 1]}
          opacity={0.96}
          blend="additive"
          depthTest={false}
          oneShot
        />
      )}
    </group>
  )
}

COIN_SRC.forEach((src) => useGLTF.preload(src))
useGLTF.preload(ICHING_ASSETS.models.turtleShellV8)
