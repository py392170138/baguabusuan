import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { useVideoTexture } from './useVideoTexture'
import { makeVideoAlphaUniforms, VIDEO_ALPHA_FRAGMENT_SHADER, VIDEO_ALPHA_VERTEX_SHADER } from './videoAlphaShader'

type VideoPlaneProps = {
  src: string
  matteSrc?: string
  visible: boolean
  playKey?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: [number, number, number]
  opacity?: number
  oneShot?: boolean
  blend?: 'normal' | 'additive'
  depthTest?: boolean
}

export function VideoPlane({
  src,
  matteSrc,
  visible,
  playKey = 0,
  position = [0, 0, 0],
  rotation = [-Math.PI / 2, 0, 0],
  scale = [1, 1, 1],
  opacity = 1,
  oneShot = false,
  blend = 'additive',
  depthTest = false,
}: VideoPlaneProps) {
  const { texture, video, ready } = useVideoTexture(src, !oneShot)
  const { texture: matteTexture, video: matteVideo, ready: matteReady } = useVideoTexture(matteSrc ?? src, !oneShot)
  const [endedPlayKey, setEndedPlayKey] = useState<number | null>(null)

  useEffect(() => {
    const videos = matteSrc ? [video, matteVideo] : [video]
    videos.forEach((item) => {
      item.loop = !oneShot
    })
    const handleEnded = () => {
      if (oneShot) setEndedPlayKey(playKey)
    }
    video.addEventListener('ended', handleEnded)
    if (visible) {
      videos.forEach((item) => {
        item.currentTime = 0
        item.play().catch(() => undefined)
      })
    } else {
      videos.forEach((item) => item.pause())
    }
    return () => video.removeEventListener('ended', handleEnded)
  }, [matteSrc, matteVideo, oneShot, playKey, video, visible])

  const texturesReady = ready && (!matteSrc || matteReady)
  const isVisible = visible && texturesReady && (!oneShot || endedPlayKey !== playKey)
  const blending = blend === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending
  const uniforms = useMemo(() => makeVideoAlphaUniforms(texture, matteTexture, opacity, Boolean(matteSrc)), [matteSrc, matteTexture, opacity, texture])

  return (
    <mesh position={position} rotation={rotation} scale={scale} visible={isVisible} renderOrder={30}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={VIDEO_ALPHA_VERTEX_SHADER}
        fragmentShader={VIDEO_ALPHA_FRAGMENT_SHADER}
        transparent
        blending={blending}
        depthWrite={false}
        depthTest={depthTest}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  )
}
