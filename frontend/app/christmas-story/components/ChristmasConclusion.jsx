'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { CHRISTMAS_ASSETS, CONCLUSION_CONTENT } from '@/data/christmasStory'
import CinematicPhoto from './CinematicPhoto'
import styles from '../christmasStory.module.css'

export default function ChristmasConclusion({
  sectionRef,
  starRef,
  isStarReached = false,
}) {
  const prefersReducedMotion = useReducedMotion()

  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] },
        }

  return (
    <section
      id="the-greatest-gift"
      ref={sectionRef}
      className={styles.conclusionSection}
      aria-labelledby="conclusion-heading"
    >
      {/* Luminous Nativity atmospheric background */}
      <div className={styles.conclusionBgWrap} aria-hidden="true">
        <Image
          src={CHRISTMAS_ASSETS.conclusionImage}
          alt=""
          fill
          loading="lazy"
          sizes="100vw"
          className={styles.conclusionBgImage}
        />
        <div className={styles.conclusionBgOverlay} />
      </div>

      <div className={styles.conclusionInner}>
        <div
          ref={starRef}
          className={`${styles.conclusionStarAnchor} ${
            isStarReached ? styles.conclusionStarLit : ''
          }`}
          aria-hidden="true"
        >
          <span className={styles.conclusionStarBloom} />
          <motion.div {...reveal(0.04)}>
            <Image
              src={CHRISTMAS_ASSETS.decorations.star}
              alt=""
              width={62}
              height={62}
              className={styles.heroStarIcon}
            />
          </motion.div>
        </div>

        <div className={styles.conclusionArtworkWrap}>
          <CinematicPhoto
            src={CHRISTMAS_ASSETS.conclusionImage}
            alt="The Nativity scene in Bethlehem showing Mary, Joseph, and baby Jesus illuminated by warm oil lamps"
            width={1024}
            height={576}
            sizes="(max-width: 768px) 92vw, 600px"
            className={styles.conclusionArtwork}
            isFeatured
          />
        </div>

        <motion.h2
          id="conclusion-heading"
          className={styles.conclusionHeading}
          {...reveal(0.18)}
        >
          {CONCLUSION_CONTENT.heading}
        </motion.h2>

        <motion.div className={styles.conclusionQuoteGlass} {...reveal(0.24)}>
          <p className={styles.conclusionMessage}>
            &ldquo;{CONCLUSION_CONTENT.message}&rdquo;
          </p>
        </motion.div>

        <motion.blockquote
          className={styles.conclusionVerseCard}
          {...reveal(0.32)}
        >
          <p className={styles.conclusionVerse}>
            &ldquo;{CONCLUSION_CONTENT.verseText}&rdquo;
          </p>
          <footer className={styles.conclusionVerseRef}>
            {CONCLUSION_CONTENT.verseRef}
          </footer>
        </motion.blockquote>

        <motion.p className={styles.conclusionBlessing} {...reveal(0.4)}>
          {CONCLUSION_CONTENT.blessing}
        </motion.p>

        <motion.div {...reveal(0.46)}>
          <Link href={CONCLUSION_CONTENT.ctaHref} className={styles.returnHomeBtn}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{CONCLUSION_CONTENT.ctaLabel}</span>
          </Link>
        </motion.div>

        <motion.p className={styles.churchSignoff} {...reveal(0.52)}>
          Church of Christ – Union Church, Bhubaneswar
        </motion.p>
      </div>
    </section>
  )
}
