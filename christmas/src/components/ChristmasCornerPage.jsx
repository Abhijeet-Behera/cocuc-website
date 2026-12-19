'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ArrowLeft, BookOpen, Music, Sparkles, Star } from 'lucide-react'
import herosectionBgImg from '../herosection_elements/herosection_bg.png'
import christmasCornerBookImg from '../herosection_elements/christmas_corner_book.png'
import styles from './ChristmasCornerPage.module.css'

const resolveSrc = (asset) => (typeof asset === 'string' ? asset : asset?.src || '')

const CORNER_SECTIONS = [
  {
    id: 'reflections',
    icon: BookOpen,
    kicker: 'Season Reflections',
    title: 'Word for the Advent Season',
    note: 'Devotionals, pastor messages, and scripture meditations prepared for our congregation.',
  },
  {
    id: 'carols',
    icon: Music,
    kicker: 'Hymns & Worship',
    title: 'Carols & Choir Offerings',
    note: 'Traditional Christmas hymns, Odia worship songs, and festive fellowship recordings.',
  },
  {
    id: 'gatherings',
    icon: Star,
    kicker: 'Fellowship',
    title: 'Candlelight & Celebration',
    note: 'Service schedules, candlelight moments, and church family gatherings coming soon.',
  },
]

export default function ChristmasCornerPage() {
  const rootRef = useRef(null)
  const veilRef = useRef(null)
  const canvasRef = useRef(null)
  const [showArrivalVeil, setShowArrivalVeil] = useState(false)

  /* Seamless white-light arrival dissolve when teleported from HeroSection book */
  useEffect(() => {
    let fromTeleport = false
    try {
      fromTeleport = sessionStorage.getItem('christmas_book_teleport') === '1'
      if (fromTeleport) {
        sessionStorage.removeItem('christmas_book_teleport')
      }
    } catch {
      fromTeleport = false
    }

    if (!fromTeleport) return undefined

    setShowArrivalVeil(true)
    const ctx = gsap.context(() => {
      if (!veilRef.current) return
      gsap.fromTo(
        veilRef.current,
        { opacity: 1 },
        {
          opacity: 0,
          duration: 0.85,
          ease: 'power2.out',
          onComplete: () => setShowArrivalVeil(false),
        }
      )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  /* Subtle snowfall & entrance reveal */
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        gsap.fromTo(
          `.${styles.revealItem}`,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out', delay: 0.15 }
        )
      }
    }, rootRef)

    if (prefersReduced) {
      return () => ctx.revert()
    }

    const canvas = canvasRef.current
    if (!canvas) return () => ctx.revert()
    const g = canvas.getContext('2d')

    const resize = () => {
      canvas.width = canvas.clientWidth
      canvas.height = canvas.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const flakes = Array.from({ length: 45 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.5,
      v: Math.random() * 0.03 + 0.015,
    }))

    const tick = (time, delta) => {
      if (!g) return
      g.clearRect(0, 0, canvas.width, canvas.height)
      g.fillStyle = 'rgba(234, 246, 255, 0.55)'
      for (const f of flakes) {
        f.y = (f.y + (f.v * delta) / 1000) % 1
        g.beginPath()
        g.arc(
          f.x * canvas.width + Math.sin(time + f.r * 9) * 7,
          f.y * canvas.height,
          f.r,
          0,
          Math.PI * 2
        )
        g.fill()
      }
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', resize)
      ctx.revert()
    }
  }, [])

  return (
    <section ref={rootRef} className={styles.page}>
      {showArrivalVeil && <div ref={veilRef} className={styles.arrivalVeil} aria-hidden="true" />}

      {/* Ambient Winter Night backdrop */}
      <div className={styles.bgWrap} aria-hidden="true">
        <img
          src={resolveSrc(herosectionBgImg)}
          alt=""
          draggable={false}
          className={styles.bgPhoto}
        />
        <div className={styles.bgShade} />
        <canvas ref={canvasRef} className={styles.snowCanvas} />
      </div>

      <div className={styles.container}>
        <div className={`${styles.topBar} ${styles.revealItem}`}>
          <Link href="/" className={styles.backLink}>
            <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>

        <header className={styles.heroHeader}>
          <div className={`${styles.bookMedallion} ${styles.revealItem}`}>
            <div className={styles.bookHalo} aria-hidden="true" />
            <img
              src={resolveSrc(christmasCornerBookImg)}
              alt="Christmas Corner"
              draggable={false}
              className={styles.bookImg}
            />
          </div>

          <p className={`${styles.eyebrow} ${styles.revealItem}`}>
            <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
            <span>Church of Christ &middot; Union Church, Bhubaneswar</span>
          </p>

          <h1 className={`${styles.title} ${styles.revealItem}`}>Christmas Corner</h1>

          <p className={`${styles.subtitle} ${styles.revealItem}`}>
            &ldquo;For unto you is born this day in the city of David a Saviour,
            which is Christ the Lord.&rdquo; &mdash; <span>Luke 2:11</span>
          </p>
        </header>

        <div className={styles.cardsGrid}>
          {CORNER_SECTIONS.map((item) => {
            const Icon = item.icon
            return (
              <article key={item.id} className={`${styles.card} ${styles.revealItem}`}>
                <div className={styles.cardTop}>
                  <span className={styles.cardIcon}>
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className={styles.cardKicker}>{item.kicker}</span>
                </div>
                <h2 className={styles.cardTitle}>{item.title}</h2>
                <p className={styles.cardText}>{item.note}</p>
                <span className={styles.cardStatus}>Details coming soon</span>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

