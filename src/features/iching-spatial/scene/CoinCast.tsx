import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { RitualPhase } from '../state'
import { cloneSceneWithUniqueMaterials } from './materials'
import { VideoPlane } from './VideoPlane'

type CoinCastProps = {
  phase: RitualPhase
  coinBurstToken: number
}

export function CoinCast({ phase, coinBurstToken }: CoinCastProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.coins)
  const groupRef = useRef<THREE.Group>(null)
  const coins = useMemo(() => {
    return Array.from({ length: 3 }, (_, index) => {
      const coin = cloneSceneWithUniqueMaterials(gltf.scene)
      coin.traverse((object) => {
        if (object.name === 'coin_collision_proxy') object.visible = false
      })
      coin.scale.setScalar(0.72)
      coin.rotation.set(0, 0, index * 0.28)
      return coin
    })
  }, [gltf.scene])

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return
    const active = phase === 'casting'
    groupRef.current.visible = phase !== 'entry'
    groupRef.current.children.forEach((coin, index) => {
      const lift = active ? Math.abs(Math.sin(clock.elapsedTime * 4.4 + index)) * 1.05 : 0
      coin.position.x = (index - 1) * 1.24 + Math.sin(clock.elapsedTime * 1.2 + index) * (active ? 0.16 : 0.03)
      coin.position.y = 1.04 + lift
      coin.position.z = 4.62 + Math.cos(clock.elapsedTime * 1.6 + index) * 0.1
      if (active) {
        coin.rotation.x += delta * (5.2 + index)
        coin.rotation.y += delta * (3.6 + index * 0.4)
      } else {
        coin.rotation.x = -0.24 + index * 0.04 + Math.sin(clock.elapsedTime * 0.9 + index) * 0.025
        coin.rotation.y = 0.1 - index * 0.05
      }
      coin.rotation.z += delta * (active ? 3.8 + index * 0.7 : 0.08)
    })
  })

  return (
    <group name="CoinCast">
      <group ref={groupRef}>
        {coins.map((coin, index) => (
          <group key={index} name={`ritual_coin_${String(index).padStart(2, '0')}`}>
            <primitive object={coin} />
            <RitualCoinFace />
          </group>
        ))}
      </group>
      <VideoPlane
        src={ICHING_ASSETS.video.coinBurstColor}
        matteSrc={ICHING_ASSETS.video.coinBurstMatte}
        visible={coinBurstToken > 0}
        playKey={coinBurstToken}
        position={[0, 1.22, 1.02]}
        scale={[6.4, 6.4, 1]}
        opacity={1}
        blend="additive"
        depthTest={false}
        oneShot
      />
    </group>
  )
}

function RitualCoinFace() {
  return (
    <group name="procedural_coin_face">
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.08, 72]} />
        <meshStandardMaterial
          color="#a86a2a"
          emissive="#6a320d"
          emissiveIntensity={0.46}
          metalness={0.86}
          roughness={0.28}
          envMapIntensity={1.2}
        />
      </mesh>
      <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.17, 0.38, 72]} />
        <meshStandardMaterial
          color="#d39a42"
          emissive="#8c4e19"
          emissiveIntensity={0.58}
          metalness={0.9}
          roughness={0.22}
          envMapIntensity={1.25}
        />
      </mesh>
      <mesh position={[0, 0.064, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
        <boxGeometry args={[0.17, 0.17, 0.018]} />
        <meshBasicMaterial color="#050302" />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.045, 0.09, 4]} />
        <meshBasicMaterial color="#050302" transparent opacity={0.86} />
      </mesh>
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.coins)
