'use client'

import { useEffect, useState, useRef } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import ChristmasElements from './ChristmasElements'
import styles from './Preloader.module.css'

let hasPreloaded = false;

export default function Preloader() {
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(true)
  const containerRef  = useRef(null)
  const crossWrapRef  = useRef(null)   // wrapper — centred at viewport centre
  const vertBarRef    = useRef(null)   // vertical bar — animates scaleY from top
  const horizBarRef   = useRef(null)   // horizontal bar — animates scaleX from centre
  const crossGlowRef  = useRef(null)   // soft radial bloom behind cross
  const pathname = usePathname()

  if (pathname === '/feedback' || pathname === '/feedback/') {
    hasPreloaded = true;
  }

  useEffect(() => {
    if (pathname === '/feedback' || pathname === '/feedback/' || hasPreloaded) {
      setVisible(false)
      if (typeof window !== 'undefined') {
        document.documentElement.removeAttribute('data-preloader-active')
        window.__preloaderDone = true
        window.dispatchEvent(new Event('preloader-complete'))
      }
      return
    }

    // Explicitly mark preloader active so chatbot & floating widgets remain hidden until completion
    if (typeof window !== 'undefined') {
      window.__preloaderDone = false
      document.documentElement.setAttribute('data-preloader-active', 'true')
    }

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    document.body.style.pointerEvents = 'none'

    const preventScroll = (e) => e.preventDefault()
    window.addEventListener('wheel',     preventScroll, { passive: false })
    window.addEventListener('touchmove', preventScroll, { passive: false })

    const tl = gsap.timeline({
      onComplete: () => {
        hasPreloaded = true
        document.body.style.overflow = ''
        document.documentElement.style.overflow = ''
        document.body.style.pointerEvents = ''
        window.removeEventListener('wheel',     preventScroll)
        window.removeEventListener('touchmove', preventScroll)
        setVisible(false)
        if (typeof window !== 'undefined') {
          document.documentElement.removeAttribute('data-preloader-active')
          window.__preloaderDone = true
          window.dispatchEvent(new Event('preloader-complete'))
        }
      }
    })

    // ── Progress bar (parallel, 5s) ──────────────────────────────────────────
    tl.to({ val: 0 }, {
      val: 100,
      duration: 5,
      ease: 'power1.inOut',
      onUpdate: function () { setProgress(Math.round(this.targets()[0].val)) }
    }, 0)
    tl.to(`.${styles.progressFill}`, { width: '100%', duration: 5, ease: 'power1.inOut' }, 0)

    // ── Initial states ────────────────────────────────────────────────────────
    const lines = gsap.utils.toArray(`.${styles.line}`)
    gsap.set(lines, { opacity: 0, scale: 0.8, y: 150 })

    gsap.set(crossWrapRef.current,  { xPercent: -50, yPercent: -50, opacity: 0 })
    gsap.set(vertBarRef.current,    { scaleY: 0, transformOrigin: 'top center', xPercent: -50 })
    gsap.set(horizBarRef.current,   { scaleX: 0, transformOrigin: 'center center', yPercent: -50 })
    gsap.set(crossGlowRef.current,  { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.6 })

    // ── PHASE 1: Words pop in (white) + settle to warm golden (#f2e0d0) ────
    // stagger = 0.65s | pop 0.55s | elastic 0.9s
    // Word 0: @0.10 → done ~1.70
    // Word 1: @0.75 → done ~2.35
    // Word 2: @1.40 → done ~3.00
    const targetYPercents = [-40, 0, 40]

    lines.forEach((line, i) => {
      const popAt = i * 0.65 + 0.1
      const disAt = popAt + 0.55
      const elAt  = disAt + 0.15

      tl.to(line, { opacity: 1, y: 0, scale: 1, color: '#ffffff', duration: 0.55, ease: 'back.out(1.4)' }, popAt)
      tl.to(line, { yPercent: targetYPercents[i], scaleX: 1.6, scaleY: 1.2, skewX: 12, color: '#ffffff', duration: 0.15, ease: 'power2.in' }, disAt)
      tl.to(line, { scaleX: 1.3, scaleY: 1.3, skewX: 0, color: '#f4dcaf', duration: 0.9, ease: 'elastic.out(1, 0.55)' }, elAt)
    })

    // ── PHASE 2: All words converge & vanish (@3.05) ─────────────────────────
    tl.to(`.${styles.line}`, {
      yPercent: 0, scale: 0, opacity: 0, skewX: 0,
      duration: 0.32, stagger: 0.05, ease: 'power4.in'
    }, 3.05)
    // Done ~3.45

    // ── PHASE 3: Latin cross draws in ────────────────────────────────────────
    // 3a. Cross wrapper fades in gently
    tl.to(crossWrapRef.current, { opacity: 1, duration: 0.2, ease: 'power1.out' }, 3.48)

    // 3b. Vertical bar draws DOWN from top (scaleY 0 → 1, origin: top)
    tl.to(vertBarRef.current, {
      scaleY: 1,
      duration: 0.55,
      ease: 'power3.out'
    }, 3.5)

    // 3c. Horizontal bar sweeps from centre outward (scaleX 0 → 1, origin: centre)
    tl.to(horizBarRef.current, {
      scaleX: 1,
      duration: 0.38,
      ease: 'power2.out'
    }, 3.85)

    // 3d. Soft glow blooms behind the cross
    tl.to(crossGlowRef.current, {
      opacity: 1, scale: 1,
      duration: 0.5,
      ease: 'power2.out'
    }, 3.85)

    // ── PHASE 4: Cross zooms → bars dissolve on red bg → glow fades → slide up ──
    tl.to(crossWrapRef.current, {
      scale: 14,
      duration: 0.45,
      ease: 'expo.in'
    }, 4.65)

    tl.to(crossWrapRef.current, {
      opacity: 0,
      duration: 0.42,
      ease: 'sine.inOut'
    }, 4.73)

    tl.to(crossGlowRef.current, {
      scale: 2.6,
      opacity: 0.55,
      duration: 0.35,
      ease: 'power2.out'
    }, 4.65)

    tl.to(crossGlowRef.current, {
      opacity: 0,
      duration: 0.38,
      ease: 'power1.inOut'
    }, 5.0)

    // 4d. Slide up — red background stays exactly as-is
    tl.to(containerRef.current, {
      yPercent: -100,
      duration: 0.6,
      ease: 'power2.inOut'
    }, 5.2)

    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
      document.body.style.pointerEvents = ''
      window.removeEventListener('wheel',     preventScroll)
      window.removeEventListener('touchmove', preventScroll)
      tl.kill()
    }
  }, [pathname])

  if (pathname === '/feedback' || pathname === '/feedback/') return null
  if (!visible) return null

  return (
    <div ref={containerRef} className={styles.preloader}>

      {/* Christmas overlay decorations (garlands, red snowflake baubles, snowflakes, church & manger) */}
      <ChristmasElements />

      {/* Radial glow behind the cross */}
      <div ref={crossGlowRef} className={styles.crossGlow} />

      {/* Latin cross — two independent bars */}
      <div ref={crossWrapRef} className={styles.crossWrap}>
        <div ref={vertBarRef}  className={styles.vertBar}  />
        <div ref={horizBarRef} className={styles.horizBar} />
      </div>

      {/* Text + progress */}
      <div className={styles.content}>
        <div className={styles.textContainer}>
          <div className={styles.lineWrapper}><div className={styles.line} style={{ opacity: 0, transform: 'translateY(150px) scale(0.8)' }}>Worship</div></div>
          <div className={styles.lineWrapper}><div className={styles.line} style={{ opacity: 0, transform: 'translateY(150px) scale(0.8)' }}>Fellowship</div></div>
          <div className={styles.lineWrapper}><div className={styles.line} style={{ opacity: 0, transform: 'translateY(150px) scale(0.8)' }}>Witness</div></div>
        </div>

        <div className={styles.progressContainer}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} />
          </div>
          <div className={styles.progressText}>{progress}%</div>
        </div>
      </div>

    </div>
  )
}

