import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { HexagramRecord, IChingAction, IChingState } from '../state'
import { HexagramOrbit } from './HexagramOrbit'
import { InteractiveBaguaTaijiDevice } from './InteractiveBaguaTaijiDevice'
import { JijiReveal } from './JijiReveal'
import { PlateHoverEffects } from './PlateHoverEffects'
import { RitualCoinsV4 } from './RitualCoinsV4'
import { YaoStack } from './YaoStack'

type ExperienceSceneProps = {
  state: IChingState
  dispatch: React.Dispatch<IChingAction>
  hexagrams: HexagramRecord[]
  taijiFluidPaused: boolean
}

export function ExperienceScene({ state, dispatch, hexagrams, taijiFluidPaused }: ExperienceSceneProps) {
  const rootRef = useRef<THREE.Group>(null)
  const { camera, pointer, size, viewport } = useThree()
  const lookTarget = useMemo(() => new THREE.Vector3(0, 0.58, 0), [])

  useFrame((_, delta) => {
    camera.lookAt(lookTarget)

    if (!rootRef.current) return
    const parallaxY = pointer.x * 0.018
    const parallaxX = -0.012 - pointer.y * 0.006
    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, parallaxY, 1 - Math.pow(0.001, delta))
    rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, parallaxX, 1 - Math.pow(0.001, delta))
  })

  const scale =
    size.width < 520 ? 0.40 : viewport.width < 6.4 ? 0.54 : viewport.width < 9.2 ? 0.66 : viewport.width < 12.6 ? 0.78 : 0.86

  return (
    <group ref={rootRef} scale={scale} position={[0, -0.36, 0]}>
      <InteractiveBaguaTaijiDevice state={state} dispatch={dispatch} forceFluidPause={taijiFluidPaused} />
      <PlateHoverEffects state={state} />
      <RitualCoinsV4 phase={state.phase} coinBurstToken={state.coinBurstToken} />
      <YaoStack lines={state.lines} phase={state.phase} />
      <HexagramOrbit phase={state.phase} currentHexagram={state.currentHexagram} hexagrams={hexagrams} />
      <JijiReveal visible={state.jijiVisible} />
    </group>
  )
}
