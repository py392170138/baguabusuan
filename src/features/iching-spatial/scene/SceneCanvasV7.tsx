import { Environment, Preload } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { HexagramRecord, IChingAction, IChingState } from '../state'
import { ExperienceSceneV7 } from './ExperienceSceneV7'

type SceneCanvasV7Props = {
  state: IChingState
  dispatch: React.Dispatch<IChingAction>
  hexagrams: HexagramRecord[]
  taijiFluidPaused: boolean
  onHoverGate: (key: string | null) => void
}

export function SceneCanvasV7({ state, dispatch, hexagrams, taijiFluidPaused, onHoverGate }: SceneCanvasV7Props) {
  return (
    <Canvas
      dpr={[1, 1.3]}
      camera={{ fov: 36, near: 0.1, far: 180, position: [0, 10.4, 16.6] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.98
        gl.outputColorSpace = THREE.SRGBColorSpace
      }}
    >
      <fogExp2 attach="fog" args={['#020100', 0.013]} />
      <ambientLight intensity={0.22} />
      <directionalLight position={[-4.8, 7.5, 7.4]} intensity={1.1} color="#fff0cc" />
      <directionalLight position={[5.5, 2.2, 6.8]} intensity={0.55} color="#ffb25a" />
      <pointLight position={[0, 3.4, 5.6]} intensity={16} distance={18} color="#d7973a" />
      <pointLight position={[3.4, 0.8, 5.8]} intensity={9} distance={13} color="#cf3c24" />
      <Suspense fallback={null}>
        <Environment files={ICHING_ASSETS.environment.reflection} background={false} environmentIntensity={0.6} />
        <ExperienceSceneV7
          state={state}
          dispatch={dispatch}
          hexagrams={hexagrams}
          taijiFluidPaused={taijiFluidPaused}
          onHoverGate={onHoverGate}
        />
        <Preload all />
      </Suspense>
    </Canvas>
  )
}
