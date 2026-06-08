import { useEffect, useRef } from 'react'
import styles from '../IChingSpatialDemo.module.css'
import type { IChingState } from '../state'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
}

type RitualPointerEffectsProps = {
  state: IChingState
}

export function RitualPointerEffects({ state }: RitualPointerEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const lastTokenRef = useRef(state.coinBurstToken)
  const lastEmitRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    const activeCanvas = canvas
    const activeContext = context
    let raf = 0
    let previous = performance.now()

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = activeCanvas.getBoundingClientRect()
      activeCanvas.width = Math.max(1, Math.round(rect.width * dpr))
      activeCanvas.height = Math.max(1, Math.round(rect.height * dpr))
      activeContext.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function spawn(x: number, y: number, count: number, force = 1) {
      const particles = particlesRef.current
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = (0.22 + Math.random() * 0.72) * force
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.18 * force,
          life: 0,
          maxLife: 520 + Math.random() * 620,
          size: 1.2 + Math.random() * 2.4,
        })
      }
      if (particles.length > 180) particles.splice(0, particles.length - 180)
    }

    function tick(now: number) {
      const dt = Math.min(40, now - previous)
      previous = now
      const rect = activeCanvas.getBoundingClientRect()
      activeContext.clearRect(0, 0, rect.width, rect.height)

      if (state.plateHovered && now - lastEmitRef.current > 84) {
        lastEmitRef.current = now
        spawn(state.platePointer.x * rect.width, state.platePointer.y * rect.height, 2, 0.55)
      }
      if (lastTokenRef.current !== state.coinBurstToken) {
        lastTokenRef.current = state.coinBurstToken
        spawn(rect.width * 0.5, rect.height * 0.70, 26, 1.8)
      }

      const particles = particlesRef.current
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i]
        p.life += dt
        p.x += p.vx * dt * 0.08
        p.y += p.vy * dt * 0.08
        p.vy += 0.006 * dt
        const alpha = Math.max(0, 1 - p.life / p.maxLife)
        if (alpha <= 0) {
          particles.splice(i, 1)
          continue
        }
        const glow = activeContext.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 5)
        glow.addColorStop(0, `rgba(255, 206, 112, ${0.46 * alpha})`)
        glow.addColorStop(0.42, `rgba(207, 74, 32, ${0.20 * alpha})`)
        glow.addColorStop(1, 'rgba(207, 74, 32, 0)')
        activeContext.fillStyle = glow
        activeContext.beginPath()
        activeContext.arc(p.x, p.y, p.size * 5, 0, Math.PI * 2)
        activeContext.fill()
        activeContext.fillStyle = `rgba(255, 229, 166, ${0.72 * alpha})`
        activeContext.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size)
      }
      raf = window.requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)
    raf = window.requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(raf)
    }
  }, [state.coinBurstToken, state.plateHovered, state.platePointer.x, state.platePointer.y])

  return <canvas ref={canvasRef} className={styles.ritualPointerCanvas} aria-hidden="true" />
}
