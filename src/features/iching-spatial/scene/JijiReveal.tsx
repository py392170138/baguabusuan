import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import { VideoPlane } from './VideoPlane'

type JijiRevealProps = {
  visible: boolean
}

export function JijiReveal({ visible }: JijiRevealProps) {
  const groupRef = useRef<THREE.Group>(null)
  // the jiji water-fire video only mounts for a few seconds after completion, then
  // unmounts (so the result/idle state holds no extra video decoder)
  const [videoMounted, setVideoMounted] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (visible) {
      setVideoMounted(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setVideoMounted(false), 5200)
    } else {
      setVideoMounted(false)
    }
    return () => window.clearTimeout(timer.current)
  }, [visible])

  useFrame(() => {
    if (!groupRef.current) return
    const target = visible ? 1 : 0.001
    groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, target, 0.055)
    groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, target, 0.055)
  })

  return (
    <group ref={groupRef} name="JijiReveal" position={[0, 0.90, 0.18]} scale={[0.001, 1, 0.001]}>
      {videoMounted && (
        <VideoPlane
          src={ICHING_ASSETS.video.jijiColor}
          matteSrc={ICHING_ASSETS.video.jijiMatte}
          visible
          position={[0, 0.18, 0]}
          scale={[3.65, 2.45, 1]}
          opacity={0.24}
          blend="normal"
          depthTest={false}
        />
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.22, 0]} scale={[2.8, 2.8, 1]} visible={visible} renderOrder={28}>
        <ringGeometry args={[0.38, 1, 160]} />
        <meshBasicMaterial color="#b43b26" transparent opacity={0.10} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}
