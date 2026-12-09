'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import pineGarlandImg from '../images/pine-garland.svg'
import redBaubleImg from '../images/red-bauble.svg'
import churchHillImg from '../images/church-hill.svg'
import snowflakeIcon from '../icons/snowflake.svg'
import starSparkleIcon from '../icons/star-sparkle.svg'
import styles from './BurgundyBackdrop.module.css'

const resolveSrc = (asset) => (typeof asset === 'string' ? asset : asset?.src || '')

const MARGIN_FLAKES = [
  { id: 'bf-1', top: '4%',  left: '6%',   size: 24, delay: '0s',    opacity: 0.36 },
  { id: 'bf-2', top: '9%',  right: '7%',  size: 26, delay: '-1.8s', opacity: 0.34 },
  { id: 'bf-3', top: '20%', left: '3%',   size: 20, delay: '-3.1s', opacity: 0.28 },
  { id: 'bf-4', top: '26%', right: '3.5%',size: 22, delay: '-0.9s', opacity: 0.30 },
  { id: 'bf-5', top: '38%', left: '4.5%', size: 25, delay: '-2.4s', opacity: 0.26 },
  { id: 'bf-6', top: '44%', right: '4%',  size: 19, delay: '-4.2s', opacity: 0.28 },
  { id: 'bf-7', top: '57%', left: '3%',   size: 22, delay: '-1.3s', opacity: 0.28 },
  { id: 'bf-8', top: '64%', right: '5%',  size: 24, delay: '-3.5s', opacity: 0.30 },
  { id: 'bf-9', top: '76%', left: '5%',   size: 20, delay: '-2.1s', opacity: 0.28 },
  { id: 'bf-10',top: '83%', right: '4%',  size: 22, delay: '-0.5s', opacity: 0.32 },
  { id: 'bf-11',top: '93%', left: '7%',   size: 18, delay: '-2.9s', opacity: 0.30 },
  { id: 'bf-12',top: '94%', right: '8%',  size: 20, delay: '-1.6s', opacity: 0.30 },
]

const MARGIN_STARS = [
  { id: 'bs-1', top: '3%',  left: '26%',  size: 20, delay: '0.2s' },
  { id: 'bs-2', top: '4.5%',right: '24%', size: 22, delay: '1.1s' },
  { id: 'bs-3', top: '14%', left: '5.5%', size: 16, delay: '0.7s' },
  { id: 'bs-4', top: '17%', right: '6%',  size: 18, delay: '1.9s' },
  { id: 'bs-5', top: '33%', right: '4.5%',size: 16, delay: '0.4s' },
  { id: 'bs-6', top: '51%', left: '4%',   size: 18, delay: '1.4s' },
  { id: 'bs-7', top: '71%', right: '5.5%',size: 16, delay: '2.3s' },
  { id: 'bs-8', top: '89%', left: '4.5%', size: 18, delay: '0.9s' },
]

/**
 * InteractiveCanvas
 * Renders ambient floating champagne-gold & burgundy snow motes that gently swirl away
 * from the cursor, plus a festive stardust/snow-sparkle trail on pointer movement.
 */
function InteractiveCanvas({ hostRef }) {
  const canvasRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const glowEl = glowRef.current
    if (!host || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let isVisible = true

    const mouse = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      active: false,
      speed: 0,
      lastX: 0,
      lastY: 0,
    }

    const ambientMotes = []
    const trailParticles = []

    const initAmbientMotes = () => {
      ambientMotes.length = 0
      const count = width < 640 ? 28 : width < 1024 ? 46 : 68
      for (let i = 0; i < count; i++) {
        const isGold = i % 3 !== 0
        ambientMotes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: 0.18 + Math.random() * 0.34,
          r: 1.4 + Math.random() * 2.8,
          baseAlpha: 0.18 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          isGold,
        })
      }
    }

    const resize = () => {
      const rect = host.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (ambientMotes.length === 0) initAmbientMotes()
    }

    resize()

    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
      },
      { threshold: 0 }
    )
    io.observe(host)

    const spawnTrail = (x, y, count) => {
      if (prefersReducedMotion) return
      for (let i = 0; i < count; i++) {
        if (trailParticles.length > 90) trailParticles.shift()
        const angle = Math.random() * Math.PI * 2
        const speed = 0.35 + Math.random() * 1.15
        const kind = Math.random() < 0.38 ? 'star' : Math.random() < 0.72 ? 'gold' : 'burgundy'
        trailParticles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          size: kind === 'star' ? 4.5 + Math.random() * 4.5 : 1.8 + Math.random() * 2.8,
          life: 1,
          decay: 0.016 + Math.random() * 0.014,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.06,
          kind,
        })
      }
    }

    const onPointerMove = (e) => {
      const rect = host.getBoundingClientRect()
      const relX = e.clientX - rect.left
      const relY = e.clientY - rect.top
      const inside = relX >= -40 && relX <= rect.width + 40 && relY >= -40 && relY <= rect.height + 40

      mouse.active = inside
      if (!inside) return

      const dx = relX - mouse.lastX
      const dy = relY - mouse.lastY
      mouse.speed = Math.hypot(dx, dy)
      mouse.lastX = relX
      mouse.lastY = relY
      mouse.targetX = relX
      mouse.targetY = relY

      if (mouse.x < -5000) {
        mouse.x = relX
        mouse.y = relY
      }

      if (mouse.speed > 3) {
        spawnTrail(relX, relY, mouse.speed > 18 ? 3 : 1)
      }
    }

    const onPointerLeave = () => {
      mouse.active = false
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave, { passive: true })

    const drawFourPointStar = (x, y, radius, rot, alpha) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.beginPath()
      const inner = radius * 0.28
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2
        const aMid = a + Math.PI / 4
        if (i === 0) ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius)
        else ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius)
        ctx.lineTo(Math.cos(aMid) * inner, Math.sin(aMid) * inner)
      }
      ctx.closePath()
      ctx.fillStyle = `rgba(226, 179, 84, ${alpha})`
      ctx.fill()
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 250, 232, ${Math.min(1, alpha * 1.3)})`
      ctx.fill()
      ctx.restore()
    }

    let time = 0
    const render = () => {
      rafId = requestAnimationFrame(render)
      if (!isVisible || document.hidden) return

      time += 0.016

      // Smooth cursor inertia for lantern glow
      if (mouse.active) {
        mouse.x += (mouse.targetX - mouse.x) * 0.14
        mouse.y += (mouse.targetY - mouse.y) * 0.14
        if (glowEl) {
          glowEl.style.opacity = '1'
          glowEl.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) translate(-50%, -50%)`
        }
      } else if (glowEl) {
        glowEl.style.opacity = '0'
      }

      ctx.clearRect(0, 0, width, height)

      // Ambient drifting gold & burgundy motes (reactive to cursor proximity)
      for (let i = 0; i < ambientMotes.length; i++) {
        const m = ambientMotes[i]
        if (!prefersReducedMotion) {
          m.x += m.vx + Math.sin(time * 0.8 + m.phase) * 0.18
          m.y += m.vy

          if (mouse.active) {
            const dx = m.x - mouse.x
            const dy = m.y - mouse.y
            const dist = Math.hypot(dx, dy)
            if (dist < 150 && dist > 1) {
              const force = (1 - dist / 150) * 1.15
              m.x += (dx / dist) * force
              m.y += (dy / dist) * force
            }
          }

          if (m.y > height + 10) {
            m.y = -10
            m.x = Math.random() * width
          }
          if (m.x < -10) m.x = width + 10
          if (m.x > width + 10) m.x = -10
        }

        let proximityBoost = 0
        if (mouse.active) {
          const dist = Math.hypot(m.x - mouse.x, m.y - mouse.y)
          if (dist < 190) proximityBoost = (1 - dist / 190) * 0.45
        }

        const pulse = 0.72 + Math.sin(time * 1.6 + m.phase) * 0.28
        const alpha = Math.min(0.88, m.baseAlpha * pulse + proximityBoost)
        const radius = m.r + proximityBoost * 2.2

        ctx.beginPath()
        ctx.arc(m.x, m.y, radius, 0, Math.PI * 2)
        ctx.fillStyle = m.isGold
          ? `rgba(218, 168, 72, ${alpha})`
          : `rgba(148, 28, 42, ${alpha * 0.82})`
        ctx.fill()
      }

      // Mouse-hover stardust / sparkle trail
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const p = trailParticles[i]
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.985
        p.vy *= 0.985
        p.rot += p.vRot
        p.life -= p.decay

        if (p.life <= 0) {
          trailParticles.splice(i, 1)
          continue
        }

        const alpha = p.life * 0.78
        if (p.kind === 'star') {
          drawFourPointStar(p.x, p.y, p.size * (0.65 + p.life * 0.35), p.rot, alpha)
        } else {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
          ctx.fillStyle =
            p.kind === 'gold'
              ? `rgba(232, 184, 88, ${alpha})`
              : `rgba(138, 20, 36, ${alpha * 0.85})`
          ctx.fill()
        }
      }
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [hostRef])

  return (
    <>
      <div ref={glowRef} className={styles.cursorLantern} aria-hidden="true" />
      <canvas ref={canvasRef} className={styles.interactiveCanvas} aria-hidden="true" />
    </>
  )
}

/**
 * BurgundyBackdrop
 * Lowest-layer Burgundy Christmas Elegance prototype spanning from #church-updates
 * down to right above <footer> on the homepage.
 */
export default function BurgundyBackdrop() {
  const pathname = usePathname()
  const [targetContainer, setTargetContainer] = useState(null)
  const backdropRef = useRef(null)

  const isHomePage = pathname === '/' || pathname === ''

  useEffect(() => {
    if (!isHomePage) {
      setTargetContainer(null)
      return
    }

    const updatesEl = document.getElementById('church-updates')
    const wrapper = updatesEl?.parentElement
    if (!wrapper) return

    wrapper.setAttribute('data-christmas-burgundy', 'true')
    setTargetContainer(wrapper)

    return () => {
      wrapper.removeAttribute('data-christmas-burgundy')
    }
  }, [isHomePage])

  if (!isHomePage || !targetContainer) return null

  const garlandSrc = resolveSrc(pineGarlandImg)
  const baubleSrc = resolveSrc(redBaubleImg)
  const churchSrc = resolveSrc(churchHillImg)
  const flakeSrc = resolveSrc(snowflakeIcon)
  const starSrc = resolveSrc(starSparkleIcon)

  return createPortal(
    <div ref={backdropRef} className={styles.backdropRoot} data-burgundy-backdrop="true" aria-hidden="true">
      {/* Base Burgundy & Champagne-Ivory Atmospheric Canvas */}
      <div className={styles.baseAtmosphere} />

      {/* Top Corner Evergreen Garlands & Red Snowflake Baubles (below Hero, framing Church Updates) */}
      <div className={`${styles.topCorner} ${styles.topLeft}`}>
        <img src={garlandSrc} alt="" draggable={false} className={styles.topGarlandImg} />
        <img src={baubleSrc} alt="" draggable={false} className={`${styles.topBaubleImg} ${styles.baubleLeft}`} />
      </div>
      <div className={`${styles.topCorner} ${styles.topRight}`}>
        <img src={garlandSrc} alt="" draggable={false} className={styles.topGarlandImg} />
        <img src={baubleSrc} alt="" draggable={false} className={`${styles.topBaubleImg} ${styles.baubleRight}`} />
      </div>

      {/* Subtle Soft-Glow Church Silhouette Watermark on Right Flank near Church Updates */}
      <img src={churchSrc} alt="" draggable={false} className={styles.watermarkChurch} />

      {/* Side-Margin Burgundy & Champagne Snowflakes */}
      {MARGIN_FLAKES.map((sf) => (
        <img
          key={sf.id}
          src={flakeSrc}
          alt=""
          draggable={false}
          className={styles.marginFlake}
          style={{
            top: sf.top,
            left: sf.left,
            right: sf.right,
            width: sf.size,
            height: sf.size,
            opacity: sf.opacity,
            animationDelay: sf.delay,
          }}
        />
      ))}

      {/* Twinkling Bethlehem Star Sparkles */}
      {MARGIN_STARS.map((st) => (
        <img
          key={st.id}
          src={starSrc}
          alt=""
          draggable={false}
          className={styles.marginStar}
          style={{
            top: st.top,
            left: st.left,
            right: st.right,
            width: st.size,
            height: st.size,
            animationDelay: st.delay,
          }}
        />
      ))}

      {/* Bottom Corner Snowy Hills & Evergreen Pine Framing (right above Footer) */}
      <div className={styles.bottomEdge}>
        <svg
          className={styles.bottomHills}
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="bg-hill-far" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9d3540" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#69121e" stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id="bg-hill-near" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f5e6e0" stopOpacity="0.88" />
              <stop offset="38%" stopColor="#d99d99" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#7a1622" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M0,78 Q280,28 580,74 T1140,62 L1440,84 L1440,160 L0,160 Z"
            fill="url(#bg-hill-far)"
          />
          <path
            d="M0,112 Q240,66 520,108 T1040,98 T1440,102 L1440,160 L0,160 Z"
            fill="url(#bg-hill-near)"
          />
        </svg>

        <img src={garlandSrc} alt="" draggable={false} className={`${styles.bottomPine} ${styles.bottomPineLeft}`} />
        <img src={garlandSrc} alt="" draggable={false} className={`${styles.bottomPine} ${styles.bottomPineRight}`} />
      </div>

      {/* Special Interactive Mouse-Hover Glow + Stardust Canvas */}
      <InteractiveCanvas hostRef={backdropRef} />
    </div>,
    targetContainer
  )
}

