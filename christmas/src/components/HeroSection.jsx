'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { ArrowRight, MapPin, Send } from 'lucide-react'
import BroadcastMarquee from '@/components/BroadcastMarquee'
import MemoryVerses from './MemoryVerses'
import christmasSanctuaryBgImg from '../herosection_elements/christmas_sanctuary_bg.jpg'
import christmasCornerBookImg from '../herosection_elements/christmas_corner_book.png'
import woodenBookEaselSvg from '../herosection_elements/wooden-book-easel.svg'
import styles from './HeroSection.module.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const resolveSrc = (asset) => (typeof asset === 'string' ? asset : asset?.src || '')

const MAP_URL =
  'https://www.google.com/maps/place/Union+Church,+Unit+4+Main+St,+Unit+4,+Bhouma+Nagar,+Bhubaneswar,+Odisha+751001/@20.2761087,85.8342424,18z/data=!4m6!3m5!1s0x3a19a7594579150b:0x23298f0ac9cae304!8m2!3d20.2764338!4d85.833986!16s%2Fg%2F11b8tb49mb?entry=ttu&g_ep=EgoyMDI2MDUzMS4wIKXMDSoASAFQAw%3D%3D'

/* Fairy light positions around the top & right rim of the Christmas Corner Book */
const BOOK_FAIRY_LIGHTS = [
  { x: '10%', y: '10%', delay: '0s' },
  { x: '34%', y: '3%', delay: '0.45s' },
  { x: '62%', y: '0%', delay: '0.9s' },
  { x: '88%', y: '4%', delay: '0.25s' },
  { x: '98%', y: '24%', delay: '0.7s' },
  { x: '96%', y: '50%', delay: '1.1s' },
  { x: '93%', y: '76%', delay: '0.4s' },
]

/* Calculate live DD:HH:MM:SS remaining until Dec 25 00:00:00 IST (UTC+05:30) */
function getISTChristmasCountdown() {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
  const nowUtc = Date.now()
  const nowIst = new Date(nowUtc + IST_OFFSET_MS)

  let targetYear = nowIst.getUTCFullYear()
  const month = nowIst.getUTCMonth()
  const day = nowIst.getUTCDate()

  if (month === 11 && day === 25) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00' }
  }
  if (month === 11 && day > 25) {
    targetYear += 1
  }

  const targetUtcMs = Date.UTC(targetYear, 11, 25, 0, 0, 0) - IST_OFFSET_MS
  const diff = Math.max(0, targetUtcMs - nowUtc)

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const pad = (n) => String(n).padStart(2, '0')
  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  }
}

/* Single character ticker: outgoing digit glides up & fades, incoming enters from bottom */
function RollingDigit({ char }) {
  const [slot, setSlot] = useState({ current: char, previous: null, seq: 0 })

  useEffect(() => {
    if (char === slot.current) return
    setSlot((prev) => ({
      current: char,
      previous: prev.current === '-' ? null : prev.current,
      seq: prev.seq + 1,
    }))
  }, [char, slot.current])

  if (slot.seq === 0 || !slot.previous) {
    return (
      <span className={styles.digitSlot}>
        <span className={styles.digitStatic}>{slot.current}</span>
      </span>
    )
  }

  return (
    <span className={styles.digitSlot}>
      <span key={`out-${slot.seq}`} className={styles.digitExitUp} aria-hidden="true">
        {slot.previous}
      </span>
      <span key={`in-${slot.seq}`} className={styles.digitEnterUp}>
        {slot.current}
      </span>
    </span>
  )
}

export default function HeroSection() {
  const router = useRouter()
  const rootRef = useRef(null)
  const marqueeRef = useRef(null)
  const userPausedRef = useRef(false)
  const portalBackdropRef = useRef(null)
  const portalSpreadRef = useRef(null)
  const portalCoverRef = useRef(null)
  const portalInnerGlowRef = useRef(null)
  const portalWhiteFlashRef = useRef(null)

  const [paused, setPaused] = useState(false)
  const [isOpeningBook, setIsOpeningBook] = useState(false)
  const [countdown, setCountdown] = useState({
    days: '--',
    hours: '--',
    minutes: '--',
    seconds: '--',
  })

  /* Live 1-second IST Christmas Countdown ticker */
  useEffect(() => {
    setCountdown(getISTChristmasCountdown())
    const timer = setInterval(() => {
      setCountdown(getISTChristmasCountdown())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef)
      const mm = gsap.matchMedia()

      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          fine: '(min-width: 1024px) and (pointer: fine)',
        },
        (ctx) => {
          const { motion, fine } = ctx.conditions
          if (!motion) return undefined

          const cleanups = []
          const listen = (el, type, fn) => {
            if (!el) return
            el.addEventListener(type, fn)
            cleanups.push(() => el.removeEventListener(type, fn))
          }

          const sTitleWrap = `.${styles.heroTitle}`
          const sPhoto = `.${styles.heroPhoto}`
          const sEyebrow = `.${styles.heroEyebrow}`
          const sSub = `.${styles.heroSub}`
          const sPsalmP = `.${styles.heroPsalm} p`
          const sPsalmCite = `.${styles.heroPsalm} cite`
          const sActions = `.${styles.heroActions}`
          const sLedgeBook = `.${styles.ledgeBookBtn}`
          const sMobileBook = `.${styles.mobileBookBtn}`
          const sCountdown = `.${styles.countdownWrap}`
          const sWay = `.${styles.way}`
          const sVerseCard = `.${styles.verseRail} [class*="verseCard"]`

          // 1. Entrance choreography
          const psalmSplit = SplitText.create(q(sPsalmP), { type: 'words' })
          cleanups.push(() => {
            psalmSplit.revert()
          })

          gsap
            .timeline({ defaults: { ease: 'power3.out', duration: 0.9 } })
            .from(q(sPhoto), { scale: 1.08, autoAlpha: 0, duration: 1.8 }, 0)
            .from(q(sEyebrow), { x: -30, autoAlpha: 0 }, 0.35)
            .from(q(sTitleWrap), { yPercent: 105, autoAlpha: 0, duration: 0.95 }, 0.48)
            .from(q(sSub), { autoAlpha: 0, x: -20 }, 0.72)
            .from(psalmSplit.words, { autoAlpha: 0, y: 14, filter: 'blur(6px)', stagger: 0.025 }, 0.95)
            .from(q(sPsalmCite), { autoAlpha: 0 }, 1.35)
            .from(q(sActions), { autoAlpha: 0, y: 20 }, 1.25)
            .from(q(`${sLedgeBook}, ${sMobileBook}`), { autoAlpha: 0, y: 22, scale: 0.9, duration: 1.05 }, 1.1)
            .from(q(sCountdown), { autoAlpha: 0, y: 24, scale: 0.96 }, 1.2)
            .from(q(sWay), { autoAlpha: 0, y: 24 }, 1.4)
            .from(q(sVerseCard), { autoAlpha: 0, y: 48, stagger: 0.12 }, 1.5)

          // 2. Ambient loops (neon steeple cross pulse, gentle book float, marquee)
          gsap.to(q(`.${styles.crossGlow}`), {
            opacity: 0.62,
            scale: 1.26,
            duration: 2.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          })
          gsap.to(q(`.${styles.bookFloat}`), {
            y: -4,
            duration: 3.6,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          })
          marqueeRef.current = gsap.to(q(`.${styles.wayTrack}`), {
            xPercent: -50,
            duration: 22,
            ease: 'none',
            repeat: -1,
            paused: userPausedRef.current,
          })

          // 3. Synchronized scroll parallax for backdrop & foreground stone-ledge book
          gsap
            .timeline({
              scrollTrigger: {
                trigger: rootRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            })
            .to(q(`.${styles.heroMedia}, .${styles.heroPropLayer}`), { yPercent: 10, ease: 'none' }, 0)
            .to(q(`.${styles.heroCopy}`), { y: -70, autoAlpha: 0.2, ease: 'none' }, 0)

          // 4. Canvas snowfall (70 desktop, 35 mobile/touch)
          const canvas = q(`.${styles.heroSnow}`)[0]
          if (canvas) {
            const g = canvas.getContext('2d')
            const resize = () => {
              canvas.width = canvas.clientWidth
              canvas.height = canvas.clientHeight
            }
            resize()
            listen(window, 'resize', resize)
            const flakes = Array.from({ length: fine ? 70 : 35 }, () => ({
              x: Math.random(),
              y: Math.random(),
              r: Math.random() * 1.8 + 0.4,
              v: Math.random() * 0.04 + 0.02,
            }))
            let visible = true
            ScrollTrigger.create({
              trigger: rootRef.current,
              start: 'top bottom',
              end: 'bottom top',
              onToggle: (self) => {
                visible = self.isActive
              },
            })
            const snowTick = (time, delta) => {
              if (!visible || !g) return
              g.clearRect(0, 0, canvas.width, canvas.height)
              g.fillStyle = 'rgba(237, 239, 247, 0.72)'
              for (const f of flakes) {
                f.y = (f.y + (f.v * delta) / 1000) % 1
                g.beginPath()
                g.arc(
                  f.x * canvas.width + Math.sin(time + f.r * 9) * 8,
                  f.y * canvas.height,
                  f.r,
                  0,
                  Math.PI * 2
                )
                g.fill()
              }
            }
            gsap.ticker.add(snowTick)
            cleanups.push(() => gsap.ticker.remove(snowTick))
          }

          // 5. Desktop pointer interactions
          if (fine) {
            const to = (el, prop, duration = 0.6) =>
              gsap.quickTo(el, prop, { duration, ease: 'power3' })
            const norm = (e, el) => {
              const b = el.getBoundingClientRect()
              return {
                x: (e.clientX - b.left) / b.width - 0.5,
                y: (e.clientY - b.top) / b.height - 0.5,
                b,
              }
            }

            const parallaxEls = q(`.${styles.heroParallax}`)
            if (parallaxEls.length) {
              const parallaxTrackers = parallaxEls.map((el) => ({
                px: to(el, 'x', 1.2),
                py: to(el, 'y', 1.2),
              }))
              listen(rootRef.current, 'pointermove', (e) => {
                const { x, y } = norm(e, rootRef.current)
                for (const t of parallaxTrackers) {
                  t.px(x * -22)
                  t.py(y * -16)
                }
              })
            }

            q(`.${styles.magnetic}`).forEach((el) => {
              const mx = to(el, 'x')
              const my = to(el, 'y')
              listen(el, 'pointermove', (e) => {
                const n = norm(e, el)
                mx(n.x * 12)
                my(n.y * 8)
              })
              listen(el, 'pointerleave', () => {
                mx(0)
                my(0)
              })
            })

            const bookAnchorEl = q(sLedgeBook)[0]
            const tiltEl = bookAnchorEl?.querySelector(`.${styles.bookTilt}`)
            if (tiltEl && bookAnchorEl) {
              gsap.set(tiltEl, { transformPerspective: 800 })
              const rx = to(tiltEl, 'rotationX')
              const ry = to(tiltEl, 'rotationY')
              listen(bookAnchorEl, 'pointermove', (e) => {
                const n = norm(e, bookAnchorEl)
                rx(n.y * -14)
                ry(n.x * 20)
              })
              listen(bookAnchorEl, 'pointerleave', () => {
                rx(0)
                ry(0)
              })
            }

            // Flexible 3D hover tilt & pointer follow on Christmas Countdown
            const countdownStageEl = q(`.${styles.countdown3d}`)[0]
            const countdownWrapEl = q(sCountdown)[0]
            if (countdownStageEl && countdownWrapEl) {
              gsap.set(countdownStageEl, { transformPerspective: 950 })
              const crx = to(countdownStageEl, 'rotationX', 0.55)
              const cry = to(countdownStageEl, 'rotationY', 0.55)
              const cx = to(countdownStageEl, 'x', 0.55)
              const cy = to(countdownStageEl, 'y', 0.55)

              listen(countdownWrapEl, 'pointermove', (e) => {
                const n = norm(e, countdownWrapEl)
                crx(n.y * -18)
                cry(n.x * 22)
                cx(n.x * 14)
                cy(n.y * 10)
              })
              listen(countdownWrapEl, 'pointerleave', () => {
                crx(0)
                cry(0)
                cx(0)
                cy(0)
              })
            }

            const railEl = q(`.${styles.verseRail}`)[0]
            listen(railEl, 'pointermove', (e) => {
              const card = e.target?.closest?.('[class*="verseCard"]')
              if (!card) return
              const b = card.getBoundingClientRect()
              card.style.setProperty('--mx', `${e.clientX - b.left}px`)
              card.style.setProperty('--my', `${e.clientY - b.top}px`)
            })
          }

          return () => cleanups.forEach((fn) => fn())
        }
      )
    },
    { scope: rootRef }
  )

  /* 3D Physical Hardcover Book Opening -> Zoom Out -> Subtle White Flash Teleport */
  useEffect(() => {
    if (!isOpeningBook) return undefined

    document.body.style.overflow = 'hidden'

    const tl = gsap.timeline({
      onComplete: () => {
        try {
          sessionStorage.setItem('christmas_book_teleport', '1')
        } catch {
          // Ignore storage error
        }
        router.push('/christmas-story')
      },
    })

    gsap.set(portalBackdropRef.current, { opacity: 0 })
    gsap.set(portalSpreadRef.current, {
      xPercent: -25,
      scale: 0.82,
      rotateX: 8,
      opacity: 0,
    })
    gsap.set(portalCoverRef.current, {
      rotationY: 0,
      transformOrigin: 'left center',
    })
    gsap.set(portalInnerGlowRef.current, { opacity: 0, scale: 0.4 })
    gsap.set(portalWhiteFlashRef.current, { opacity: 0, scale: 0.35 })

    tl.to(portalBackdropRef.current, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0)
      .to(
        portalSpreadRef.current,
        { opacity: 1, scale: 1.05, rotateX: 4, duration: 0.42, ease: 'power3.out' },
        0
      )
      .to(
        portalSpreadRef.current,
        { xPercent: 0, rotateX: 0, scale: 1.15, duration: 0.82, ease: 'power2.inOut' },
        0.35
      )
      .to(
        portalCoverRef.current,
        { rotationY: -172, duration: 0.85, ease: 'power2.inOut' },
        0.35
      )
      .to(
        portalInnerGlowRef.current,
        { opacity: 0.9, scale: 1.35, duration: 0.65, ease: 'power2.out' },
        0.62
      )
      .to(
        portalSpreadRef.current,
        { scale: 10.5, duration: 0.74, ease: 'expo.in' },
        1.18
      )
      .to(
        portalWhiteFlashRef.current,
        { opacity: 0.92, scale: 2.6, duration: 0.56, ease: 'power2.inOut' },
        1.32
      )

    return () => {
      document.body.style.overflow = ''
      tl.kill()
    }
  }, [isOpeningBook, router])

  const handleBookClick = () => {
    if (isOpeningBook) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      router.push('/christmas-story')
      return
    }
    setIsOpeningBook(true)
  }

  const togglePause = () => {
    const nextPaused = !paused
    userPausedRef.current = nextPaused
    setPaused(nextPaused)
    marqueeRef.current?.paused(nextPaused)
  }

  const renderWayGroup = (hidden) => (
    <span className={styles.wayGroup} aria-hidden={hidden || undefined}>
      <span lang="or">&ldquo;ମୁଁ <strong className={styles.wayGold}>ପଥ</strong>, ସତ୍ୟ ଓ ଜୀବନ&rdquo;</span>
      <i>&#10022;</i>
      <span>&ldquo;I am <strong className={styles.wayGold}>the way</strong>, the truth, and the life&rdquo;</span>
      <i>&#10022;</i>
      <span lang="hi">&ldquo;<strong className={styles.wayGold}>मार्ग</strong> और सत्य और जीवन मैं ही हूँ&rdquo;</span>
      <i>&#10022;</i>
    </span>
  )

  const countdownUnits = [
    { key: 'days', value: countdown.days, label: 'DAYS' },
    { key: 'hours', value: countdown.hours, label: 'HOURS' },
    { key: 'minutes', value: countdown.minutes, label: 'MINUTES' },
    { key: 'seconds', value: countdown.seconds, label: 'SECONDS' },
  ]

  return (
    <section
      className={`${styles.hero} christmasHero`}
      ref={rootRef}
      aria-labelledby="hero-title"
    >
      {/* Background photorealistic Christmas sanctuary night scene + neon red cross glow */}
      <div className={styles.heroMedia} aria-hidden="true">
        <div className={styles.heroParallax}>
          <div className={styles.heroPhoto}>
            <img
              src={resolveSrc(christmasSanctuaryBgImg)}
              alt=""
              fetchPriority="high"
              draggable={false}
            />
            <span className={styles.crossGlow} />
          </div>
        </div>
      </div>

      {/* Directional dark midnight gradient + bokeh ambiance */}
      <div className={styles.heroShade} aria-hidden="true" />
      <div className={styles.bokehLayer} aria-hidden="true">
        <span className={`${styles.bokehOrb} ${styles.bokehOrb1}`} />
        <span className={`${styles.bokehOrb} ${styles.bokehOrb2}`} />
        <span className={`${styles.bokehOrb} ${styles.bokehOrb3}`} />
      </div>

      <canvas className={styles.heroSnow} aria-hidden="true" />

      {/* Desktop Photo-Locked Foreground Plane: Clickable Christmas Corner Book Resting on Courtyard Stone Ledge */}
      <div className={styles.heroPropLayer} aria-hidden="true">
        <div className={styles.heroParallax}>
          <div className={styles.heroPropPhoto}>
            <button
              type="button"
              className={styles.ledgeBookBtn}
              onClick={handleBookClick}
              title="Open The Christmas Story"
              aria-label="Open The Christmas Story book"
            >
              <span className={styles.bookHalo} aria-hidden="true" />
              <span className={styles.ledgeShadow} aria-hidden="true" />
              <img
                src={resolveSrc(woodenBookEaselSvg)}
                alt=""
                draggable={false}
                className={styles.bookEasel}
                aria-hidden="true"
              />
              <span className={styles.bookFloat}>
                <span className={styles.bookArtFrame}>
                  <img
                    className={styles.bookTilt}
                    src={resolveSrc(christmasCornerBookImg)}
                    alt="Christmas Corner"
                    draggable={false}
                  />
                  <span className={styles.bookFairyRing} aria-hidden="true">
                    {BOOK_FAIRY_LIGHTS.map((b, i) => (
                      <span
                        key={i}
                        className={styles.fairyBulb}
                        style={{ left: b.x, top: b.y, animationDelay: b.delay }}
                      />
                    ))}
                  </span>
                </span>
              </span>
              <span className={styles.bookTooltip}>Open Christmas Story &rarr;</span>
            </button>
          </div>
        </div>
      </div>

      <div className={styles.marqueeSlot}>
        <BroadcastMarquee />
      </div>

      {/* Main 12-Column Stage */}
      <div className={styles.heroStage}>
        {/* Cols 1-6: Left Editorial Welcome Block */}
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>Welcome to</p>
          <div className={styles.heroTitleMask}>
            <h1 className={styles.heroTitle} id="hero-title">
              <span className={styles.titleBase}>CHURCH OF CHRIST</span>
              <span className={styles.titleFill} aria-hidden="true">CHURCH OF CHRIST</span>
            </h1>
          </div>
          <p className={styles.heroSub}>UNION CHURCH, BHUBANESWAR</p>

          <blockquote className={styles.heroPsalm}>
            <p>
              &ldquo;He who dwells in the secret place of the Most High shall abide
              under the shadow of the Almighty.&rdquo;
            </p>
            <div className={styles.psalmRefWrap}>
              <span className={styles.psalmRuleLeft} aria-hidden="true" />
              <cite>Psalm 91:1</cite>
              <span className={styles.psalmRuleRight} aria-hidden="true" />
            </div>
          </blockquote>

          <div className={styles.heroActions}>
            <Link href="/about" className={`${styles.btn} ${styles.btnGold} ${styles.magnetic}`}>
              <Send size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>Explore</span>
            </Link>
            <a
              href={MAP_URL}
              className={`${styles.btn} ${styles.btnIce} ${styles.magnetic}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>Locate on Map</span>
            </a>
          </div>
        </div>

        {/* Tablet/Mobile Fallback Stage for Interactive Christmas Corner Book (hidden on desktop >= 1024px) */}
        <div className={styles.heroCenter}>
          <button
            type="button"
            className={styles.mobileBookBtn}
            onClick={handleBookClick}
            title="Open The Christmas Story"
            aria-label="Open The Christmas Story book"
          >
            <div className={styles.mobileBookStage}>
              <span className={styles.bookHalo} aria-hidden="true" />
              <span className={styles.bookFloat}>
                <img
                  className={styles.mobileBookImg}
                  src={resolveSrc(christmasCornerBookImg)}
                  alt="The Christmas Story"
                  draggable={false}
                />
              </span>
            </div>
            <div className={styles.cornerEditorial}>
              <h2 className={styles.cornerTitle}>The Christmas Story</h2>
              <p className={styles.cornerDesc}>
                The Journey of Our Saviour &middot; 7 Sacred Chapters
              </p>
              <span className={styles.cornerCta}>
                <span>Open Book</span>
                <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
              </span>
            </div>
          </button>
        </div>

        {/* Cols 9-12: Interactive 3D IST Countdown + John 14:6 Marquee */}
        <aside className={styles.heroSide}>
          <div className={styles.countdownWrap} aria-label="Christmas Countdown in Indian Standard Time">
            <div className={styles.countdown3d}>
              <div className={styles.countdownHeader}>
                <span className={styles.countdownRuleLeft} aria-hidden="true" />
                <p className={styles.countdownTitle}>Christmas Countdown!</p>
                <span className={styles.countdownRuleRight} aria-hidden="true" />
              </div>
              <div className={styles.countdownRow}>
                {countdownUnits.map((unit, idx) => (
                  <div key={unit.key} className={styles.countdownCluster}>
                    <div className={styles.countdownCell}>
                      <div className={styles.countdownTile}>
                        <RollingDigit char={unit.value[0] ?? '-'} />
                        <RollingDigit char={unit.value[1] ?? '-'} />
                      </div>
                      <span className={styles.countdownUnit}>{unit.label}</span>
                    </div>
                    {idx < countdownUnits.length - 1 && (
                      <span className={styles.countdownColon} aria-hidden="true">
                        <span>&#8226;</span>
                        <span>&#8226;</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.way}>
            <div className={styles.wayHeader}>
              <span className={styles.wayHeaderRule} aria-hidden="true" />
              <p className={styles.wayTitle}>
                <span className={styles.wayTitleDim}>JESUS SAID</span>
                <span className={styles.wayTitleBright}>JOHN 14:6</span>
              </p>
              <span className={styles.wayHeaderRule} aria-hidden="true" />
            </div>
            <div className={styles.wayWindow}>
              <div className={styles.wayTrack}>
                {renderWayGroup(false)}
                {renderWayGroup(true)}
              </div>
            </div>
            <button
              type="button"
              className={`${styles.wayPause} ${paused ? styles.wayPauseResume : styles.wayPauseActive}`}
              onClick={togglePause}
              aria-label={paused ? 'Resume verse marquee' : 'Pause verse marquee'}
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
          </div>
        </aside>
      </div>

      {/* Bottom Memory Verses Rail */}
      <div className={styles.verseRail}>
        <MemoryVerses />
      </div>

      {/* Global Portal: Rigid 3D Hardcover Book Opening -> Zoom-Out -> Subtle White Flash */}
      {isOpeningBook &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className={styles.bookPortalOverlay} aria-hidden="true">
            <div ref={portalBackdropRef} className={styles.portalBackdrop} />

            <div ref={portalSpreadRef} className={styles.portalBookSpread}>
              <div className={styles.portalPageRight}>
                <div className={styles.portalPageFrame}>
                  <span className={styles.portalPageTitle}>The Christmas Story</span>
                  <span className={styles.portalPageScripture}>The Journey of Our Saviour</span>
                  <span className={styles.portalPageLine} />
                  <span className={styles.portalPageLineShort} />
                </div>
              </div>

              <div ref={portalInnerGlowRef} className={styles.portalInnerGlow} />

              <div ref={portalCoverRef} className={styles.portalCoverDoor}>
                <div className={styles.portalCoverOuter}>
                  <div className={styles.portalCoverEmbossedFrame}>
                    <span className={styles.portalCoverStar}>&#10022;</span>
                    <span className={styles.portalCoverTitle}>The Christmas<br />Story</span>
                    <span className={styles.portalCoverRule} />
                    <span className={styles.portalCoverSub}>Union Church</span>
                  </div>
                </div>
                <div className={styles.portalCoverInner}>
                  <div className={styles.portalPageFrame}>
                    <span className={styles.portalPageScripture}>&ldquo;Unto us a Child is born&rdquo;</span>
                    <span className={styles.portalPageLine} />
                    <span className={styles.portalPageLineShort} />
                    <span className={styles.portalPageScripture}>Luke 2:11</span>
                  </div>
                </div>
              </div>
            </div>

            <div ref={portalWhiteFlashRef} className={styles.portalWhiteLight} />
          </div>,
          document.body
        )}
    </section>
  )
}
