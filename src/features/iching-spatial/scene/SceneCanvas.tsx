import { Environment, OrbitControls, Preload } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import * as THREE from 'three'
import { ICHING_ASSETS } from '../assets'
import type { HexagramRecord, IChingAction, IChingState } from '../state'
import { ExperienceScene } from './ExperienceScene'

type SceneCanvasProps = {
  state: IChingState
  dispatch: React.Dispatch<IChingAction>
  hexagrams: HexagramRecord[]
  taijiFluidPaused: boolean
}

export function SceneCanvas({ state, dispatch, hexagrams, taijiFluidPaused }: SceneCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 36, near: 0.1, far: 180, position: [0, 10.8, 16.8] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.96
        gl.outputColorSpace = THREE.SRGBColorSpace
      }}
    >
      <fogExp2 attach="fog" args={['#020100', 0.014]} />
      <ambientLight intensity={0.2} />
      <directionalLight position={[-4.8, 7.5, 7.4]} intensity={1.05} color="#fff0cc" />
      <directionalLight position={[5.5, 2.2, 6.8]} intensity={0.5} color="#ffb25a" />
      <pointLight position={[0, 3.2, 5.4]} intensity={15} distance={16} color="#d7973a" />
      <pointLight position={[3.4, 0.8, 5.8]} intensity={8} distance={12} color="#cf3c24" />
      <Suspense fallback={null}>
        <Environment files={ICHING_ASSETS.environment.reflection} background={false} environmentIntensity={0.56} />
        <ExperienceScene state={state} dispatch={dispatch} hexagrams={hexagrams} taijiFluidPaused={taijiFluidPaused} />
        <Preload all />
      </Suspense>
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableRotate={false}
        target={[0, 0.58, 0]}
      />
    </Canvas>
  )
}
