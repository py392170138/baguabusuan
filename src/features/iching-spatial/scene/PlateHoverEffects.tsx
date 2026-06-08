import { ICHING_ASSETS } from '../assets'
import type { IChingState } from '../state'
import { VideoPlane } from './VideoPlane'

type PlateHoverEffectsProps = {
  state: IChingState
}

export function PlateHoverEffects({ state }: PlateHoverEffectsProps) {
  const hover = state.plateHovered
  const active = hover || state.phase === 'casting'
  const result = state.phase === 'result' || state.phase === 'hexagramReveal'
  const goldOpacity = hover ? 0.34 : active ? 0.22 : result ? 0.1 : 0

  return (
    <group name="PlateHoverEffects">
      <VideoPlane
        src={ICHING_ASSETS.video.plateGoldWakeColor}
        matteSrc={ICHING_ASSETS.video.plateGoldWakeMatte}
        visible={active || result}
        position={[0, 0.98, 0.08]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[9.4, 9.4, 1]}
        opacity={goldOpacity}
        blend="additive"
        depthTest={false}
      />
    </group>
  )
}
