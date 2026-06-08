import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'

function ensureVideoTextureHost() {
  let host = document.getElementById('iching-video-texture-host')
  if (!host) {
    host = document.createElement('div')
    host.id = 'iching-video-texture-host'
    host.setAttribute('aria-hidden', 'true')
    host.style.position = 'fixed'
    host.style.left = '-2px'
    host.style.top = '-2px'
    host.style.width = '1px'
    host.style.height = '1px'
    host.style.overflow = 'hidden'
    host.style.opacity = '0'
    host.style.pointerEvents = 'none'
    document.body.appendChild(host)
  }
  return host
}

export function useVideoTexture(src: string, loop = true) {
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)

  const video = useMemo(() => {
    const element = document.createElement('video')
    element.src = src
    element.crossOrigin = 'anonymous'
    element.loop = loop
    element.muted = true
    element.playsInline = true
    element.autoplay = true
    element.preload = 'auto'
    element.width = 1
    element.height = 1
    element.load()
    return element
  }, [src, loop])

  const texture = useMemo(() => {
    const videoTexture = new THREE.VideoTexture(video)
    videoTexture.colorSpace = THREE.SRGBColorSpace
    videoTexture.minFilter = THREE.LinearFilter
    videoTexture.magFilter = THREE.LinearFilter
    videoTexture.generateMipmaps = false
    videoTexture.needsUpdate = true
    return videoTexture
  }, [video])

  useEffect(() => {
    const host = ensureVideoTextureHost()
    host.appendChild(video)
    const handleReady = () => setReady(true)
    const handlePlaying = () => setPlaying(true)
    const handlePause = () => setPlaying(false)
    video.addEventListener('loadeddata', handleReady)
    video.addEventListener('canplay', handleReady)
    video.addEventListener('playing', handlePlaying)
    video.addEventListener('pause', handlePause)
    video.addEventListener('ended', handlePause)
    video.play().catch(() => undefined)

    return () => {
      video.removeEventListener('loadeddata', handleReady)
      video.removeEventListener('canplay', handleReady)
      video.removeEventListener('playing', handlePlaying)
      video.removeEventListener('pause', handlePause)
      video.removeEventListener('ended', handlePause)
      video.pause()
      video.remove()
      texture.dispose()
    }
  }, [texture, video])

  return { texture, video, ready, playing }
}
