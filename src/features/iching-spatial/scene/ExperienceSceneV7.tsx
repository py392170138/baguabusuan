import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { HexagramRecord, IChingAction, IChingState } from '../state'
import { BaguaRingV7 } from './BaguaRingV7'
import { HexagramOrbit } from './HexagramOrbit'
import { JijiReveal } from './JijiReveal'
import { RitualCoinsV7 } from './RitualCoinsV7'
import { VideoPlane } from './VideoPlane'

type ExperienceSceneV7Props = {
  state: IChingState
  dispatch: React.Dispatch<IChingAction>
  hexagrams: HexagramRecord[]
  taijiFluidPaused: boolean
  onHoverGate: (key: string | null) => void
}

export function ExperienceSceneV7({ state, dispatch, hexagrams, taijiFluidPaused, onHoverGate }: ExperienceSceneV7Props) {
  const rootRef = useRef<THREE.Group>(null)
  const { camera, pointer, size, viewport } = useThree()
  const lookTarget = useMemo(() => new THREE.Vector3(0, 0.5, 0), [])

  useFrame((_, delta) => {
    camera.lookAt(lookTarget)
    if (!rootRef.current) return
    const parallaxY = pointer.x * 0.02
    const parallaxX = -0.01 - pointer.y * 0.008
    const ease = 1 - Math.pow(0.001, delta)
    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, parallaxY, ease)
    rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, parallaxX, ease)
  })

  const scale =
    size.width < 520 ? 0.34 : viewport.width < 6.4 ? 0.46 : viewport.width < 9.2 ? 0.56 : viewport.width < 12.6 ? 0.66 : 0.74

  return (
    <group ref={rootRef} scale={scale} position={[0, 0.05, 0]}>
      <BaguaRingV7 state={state} dispatch={dispatch} forceFluidPause={taijiFluidPaused} onHoverGate={onHoverGate} />
      <RitualCoinsV7 phase={state.phase} coinBurstToken={state.coinBurstToken} />
      <HexagramOrbit phase={state.phase} currentHexagram={state.currentHexagram} hexagrams={hexagrams} />
      <JijiReveal visible={state.jijiVisible} />

      {/* gold wake sweep — mounted only while awake/casting (frees the decoder at idle) */}
      {(state.plateHovered || state.phase === 'casting') && (
        <VideoPlane
          src={ICHING_ASSETS.video.plateGoldWakeColor}
          matteSrc={ICHING_ASSETS.video.plateGoldWakeMatte}
          visible
          position={[0, 0.7, 1.6]}
          rotation={[-0.5, 0, 0]}
          scale={[10, 10, 1]}
          opacity={0.5}
          blend="additive"
          depthTest={false}
        />
      )}
    </group>
  )
}
