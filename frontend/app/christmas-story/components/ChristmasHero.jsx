'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { CHRISTMAS_ASSETS, HERO_CONTENT } from '@/data/christmasStory'
import styles from '../christmasStory.module.css'

// Deterministic star coordinates across the midnight-blue biblical sky
const SKY_STARS = [
  { id: 's1', top: '8%', left: '12%', size: 2.5, min: 0.25, max: 0.9, dur: '4.2s', delay: '0s' },
  { id: 's2', top: '14%', left: '24%', size: 2, min: 0.2, max: 0.85, dur: '5.1s', delay: '1.1s' },
  { id: 's3', top: '6%', left: '38%', size: 3, min: 0.3, max: 0.95, dur: '3.9s', delay: '0.6s' },
  { id: 's4', top: '18%', left: '52%', size: 2, min: 0.2, max: 0.8, dur: '4.8s', delay: '1.8s' },
  { id: 's5', top: '9%', left: '68%', size: 2.8, min: 0.25, max: 0.95, dur: '4.4s', delay: '0.3s' },
  { id: 's6', top: '16%', left: '82%', size: 2.2, min: 0.2, max: 0.85, dur: '5.5s', delay: '1.4s' },
  { id: 's7', top: '25%', left: '18%', size: 1.8, min: 0.15, max: 0.75, dur: '6.0s', delay: '2.1s' },
  { id: 's8', top: '28%', left: '76%', size: 2.4, min: 0.2, max: 0.85, dur: '4.7s', delay: '0.9s' },
  { id: 's9', top: '11%', left: '91%', size: 2, min: 0.2, max: 0.8, dur: '5.2s', delay: '1.7s' },
  { id: 's10', top: '22%', left: '6%', size: 2.2, min: 0.25, max: 0.85, dur: '4.5s', delay: '2.6s' },
  { id: 's11', top: '34%', left: '89%', size: 1.8, min: 0.15, max: 0.7, dur: '5.8s', delay: '0.4s' },
  { id: 's12', top: '31%', left: '32%', size: 1.6, min: 0.15, max: 0.7, dur: '6.2s', delay: '2.9s' },
  { id: 's13', top: '12%', left: '58%', size: 2.5, min: 0.3, max: 0.95, dur: '4.0s', delay: '1.3s' },
  { id: 's14', top: '20%', left: '44%', size: 1.8, min: 0.2, max: 0.75, dur: '5.3s', delay: '2.4s' },
  { id: 's15', top: '37%', left: '11%', size: 2, min: 0.18, max: 0.72, dur: '4.9s', delay: '0.8s' },
  { id: 's16', top: '7%', left: '78%', size: 2.6, min: 0.3, max: 0.92, dur: '4.3s', delay: '1.9s' },
]

export default function ChristmasHero({ onBeginJourney }) {
  const prefersReducedMotion = useReducedMotion()
  // Automatically uses /christmas/images/hero.webp if supplied; gracefully falls back to landscape artwork
  const [heroSrc, setHeroSrc] = useState(CHRISTMAS_ASSETS.hero)
  const [fallbackStep, setFallbackStep] = useState(0)

  const handleHeroImageError = () => {
    if (fallbackStep === 0) {
      setFallbackStep(1)
      setHeroSrc(CHRISTMAS_ASSETS.heroFallback)
    } else if (fallbackStep === 1) {
      setFallbackStep(2)
      setHeroSrc(CHRISTMAS_ASSETS.landscape)
    }
  }

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] },
        }

  return (
    <section className={styles.hero} aria-label="The Christmas Story Introduction">
      {/* Background illustration & starry Judean night atmosphere */}
      <div className={styles.heroBackdrop} aria-hidden="true">
        {fallbackStep < 3 && (
          <Image
            src={heroSrc}
            alt="Twilight sky and winding road across the hills of Judea toward Bethlehem"
            fill
            priority
            sizes="100vw"
            className={styles.heroBgImage}
            onError={handleHeroImageError}
          />
        )}

        <div className={styles.heroLandscapeVeil} />

        {/* Subtle animated twinkling stars */}
        <div className={styles.starfield}>
          {SKY_STARS.map((star) => (
            <span
              key={star.id}
              className={styles.star}
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                '--star-min': star.min,
                '--star-max': star.max,
                '--twinkle-duration': star.dur,
                '--twinkle-delay': star.delay,
              }}
            />
          ))}
        </div>

        {/* Soft layered Judean hillside silhouette transitioning into the journey */}
        <svg
          className={styles.heroHills}
          viewBox="0 0 1440 180"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 112 C 260 44, 520 132, 820 82 C 1080 38, 1280 96, 1440 74 L 1440 180 L 0 180 Z"
            fill="#172943"
            opacity="0.58"
          />
          <path
            d="M0 138 C 310 88, 620 156, 960 114 C 1180 86, 1340 124, 1440 118 L 1440 180 L 0 180 Z"
            fill="#101B30"
          />
        </svg>
      </div>

      {/* Main Hero Content */}
      <div className={styles.heroContent}>
        <motion.div {...fadeUp(0.05)}>
          <Image
            src={CHRISTMAS_ASSETS.decorations.star}
            alt=""
            width={68}
            height={68}
            priority
            className={styles.heroStarIcon}
            aria-hidden="true"
          />
        </motion.div>

        <motion.p className={styles.churchLabel} {...fadeUp(0.14)}>
          {HERO_CONTENT.churchLabel}
        </motion.p>

        <motion.h1 className={styles.heroTitle} {...fadeUp(0.24)}>
          {HERO_CONTENT.heading}
        </motion.h1>

        <motion.p className={styles.heroSubtitle} {...fadeUp(0.34)}>
          {HERO_CONTENT.subtitle}
        </motion.p>

        <motion.div {...fadeUp(0.42)} aria-hidden="true">
          <Image
            src={CHRISTMAS_ASSETS.decorations.road}
            alt=""
            width={220}
            height={26}
            className={styles.heroDivider}
          />
        </motion.div>

        <motion.p className={styles.heroLead} {...fadeUp(0.48)}>
          &ldquo;{HERO_CONTENT.supportingText}&rdquo;
        </motion.p>

        <motion.blockquote className={styles.heroVerseBox} {...fadeUp(0.58)}>
          <p className={styles.heroVerseText}>&ldquo;{HERO_CONTENT.verseText}&rdquo;</p>
          <footer className={styles.heroVerseRef}>{HERO_CONTENT.verseRef}</footer>
        </motion.blockquote>

        <motion.div {...fadeUp(0.68)}>
          <button
            type="button"
            className={styles.heroCta}
            onClick={onBeginJourney}
          >
            <span>{HERO_CONTENT.ctaLabel}</span>
            <ChevronDown size={18} aria-hidden="true" />
          </button>
        </motion.div>
      </div>

      {/* Subtle animated scroll indicator */}
      <button
        type="button"
        className={styles.scrollIndicator}
        onClick={onBeginJourney}
        aria-label="Scroll down to begin the Christmas story journey"
      >
        <span>Scroll</span>
        <span className={styles.scrollLine} aria-hidden="true" />
      </button>
    </section>
  )
}
