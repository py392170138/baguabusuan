import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { RitualPhase } from '../state'
import { asStandardMaterial, cloneSceneWithUniqueMaterials } from './materials'
import { VideoPlane } from './VideoPlane'

type RitualCoinsV4Props = {
  phase: RitualPhase
  coinBurstToken: number
}

const BASE_POSITIONS: [number, number, number][] = [
  [-1.18, -0.02, 4.02],
  [0, 0.08, 4.18],
  [1.18, -0.02, 4.02],
]

export function RitualCoinsV4({ phase, coinBurstToken }: RitualCoinsV4Props) {
  const gltf = useGLTF(ICHING_ASSETS.models.coinsV4)
  const groupRef = useRef<THREE.Group>(null)
  const coinScene = useMemo(() => {
    const clone = cloneSceneWithUniqueMaterials(gltf.scene)
    clone.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || !mesh.material) return
      mesh.renderOrder = 22
    })
    return clone
  }, [gltf.scene])

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return
    const active = phase === 'casting'
    const visible = phase !== 'entry'
    groupRef.current.visible = visible

    for (let index = 0; index < 3; index += 1) {
      const coin = groupRef.current.getObjectByName(`coin_${String(index).padStart(2, '0')}`)
      if (!coin) continue
      const [baseX, baseY, baseZ] = BASE_POSITIONS[index]
      const stagger = index * 0.72
      const flip = active ? clock.elapsedTime * (5.8 + index * 0.5) + stagger : 0
      const lift = active ? Math.abs(Math.sin(clock.elapsedTime * 4.6 + stagger)) * 0.84 : Math.sin(clock.elapsedTime * 0.8 + index) * 0.035
      coin.position.x = baseX + (active ? Math.sin(clock.elapsedTime * 1.7 + index) * 0.12 : 0)
      coin.position.y = baseY + lift
      coin.position.z = baseZ + (active ? Math.cos(clock.elapsedTime * 1.5 + index) * 0.11 : 0)
      coin.rotation.x = THREE.MathUtils.lerp(coin.rotation.x, active ? flip : -0.62 + index * 0.08, 1 - Math.pow(0.001, delta))
      coin.rotation.y = THREE.MathUtils.lerp(coin.rotation.y, active ? Math.sin(flip) * 0.72 : 0.10 - index * 0.08, 1 - Math.pow(0.001, delta))
      coin.rotation.z += delta * (active ? 2.4 + index * 0.42 : 0.045)
    }

    groupRef.current.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || !mesh.material) return
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((material) => {
        const standard = asStandardMaterial(material)
        if (!standard) return
        standard.emissive.set(active ? '#9f3b12' : '#553014')
        standard.emissiveIntensity = THREE.MathUtils.lerp(standard.emissiveIntensity, active ? 0.34 : 0.12, 1 - Math.pow(0.002, delta))
        standard.envMapIntensity = active ? 1.45 : 1.05
      })
    })
  })

  return (
    <group name="RitualCoinsV4">
      <group ref={groupRef} position={[0, 0.18, -0.02]} scale={0.88}>
        <primitive object={coinScene} />
      </group>
      <VideoPlane
        src={ICHING_ASSETS.video.coinCastBurstV4Color}
        matteSrc={ICHING_ASSETS.video.coinCastBurstV4Matte}
        visible={coinBurstToken > 0}
        playKey={coinBurstToken}
        position={[0, 0.92, 3.18]}
        scale={[5.0, 5.0, 1]}
        opacity={0.96}
        blend="additive"
        depthTest={false}
        oneShot
      />
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.coinsV4)
