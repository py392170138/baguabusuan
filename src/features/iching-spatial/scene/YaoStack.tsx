import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { RitualPhase, YaoLine } from '../state'

type YaoStackProps = {
  lines: YaoLine[]
  phase: RitualPhase
}

export function YaoStack({ lines, phase }: YaoStackProps) {
  const gltf = useGLTF(ICHING_ASSETS.models.yaoBars)
  const groupRef = useRef<THREE.Group>(null)
  const templates = useMemo(
    () => ({
      yang: gltf.scene.getObjectByName('yao_yang_bar'),
      yinLeft: gltf.scene.getObjectByName('yao_yin_left'),
      yinRight: gltf.scene.getObjectByName('yao_yin_right'),
      pulse: gltf.scene.getObjectByName('yao_cinnabar_pulse'),
    }),
    [gltf.scene],
  )

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    groupRef.current.visible = phase !== 'entry'
    groupRef.current.children.forEach((child, index) => {
      const line = lines[index]
      const targetScale = line ? 1 : 0.001
      child.scale.x = THREE.MathUtils.lerp(child.scale.x, targetScale, 0.16)
      if (line?.moving) child.rotation.y = Math.sin(clock.elapsedTime * 5.2) * 0.05
    })
  })

  return (
    <group ref={groupRef} name="YaoStack" position={[-3.48, 0.86, 1.2]} rotation={[0, 0.18, 0]} scale={[0.72, 0.72, 0.72]}>
      {Array.from({ length: 6 }, (_, index) => {
        const line = lines[index]
        const y = index * 0.34
        const visibleScale = line ? 0.001 : 0.001

        return (
          <group key={index} position={[0, y, 0]} scale={[visibleScale, 1, 1]}>
            {line?.type === 'yang' && templates.yang && <primitive object={templates.yang.clone(true)} />}
            {line?.type === 'yin' && templates.yinLeft && <primitive object={templates.yinLeft.clone(true)} />}
            {line?.type === 'yin' && templates.yinRight && <primitive object={templates.yinRight.clone(true)} />}
            {line?.moving && templates.pulse && <primitive object={templates.pulse.clone(true)} />}
          </group>
        )
      })}
    </group>
  )
}

useGLTF.preload(ICHING_ASSETS.models.yaoBars)
