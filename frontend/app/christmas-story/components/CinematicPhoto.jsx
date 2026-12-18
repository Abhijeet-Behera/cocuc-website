'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import { CHRISTMAS_ASSETS } from '@/data/christmasStory'
import styles from '../christmasStory.module.css'

/**
 * Scroll-driven editorial photo transition:
 * - Vertical curtain clip-path wipe as the photo enters the viewport
 * - Dark atmospheric veil lifting away to reveal warm biblical lighting
 * - Smooth cinematic pull-back scale + continuous inner image & frame parallax
 * - Preserves checkpoint-triggered frame enlargement (.chapterTriggered)
 */
export default function CinematicPhoto({
  src,
  alt,
  width = 1024,
  height = 576,
  sizes,
  className = '',
  isFeatured = false,
  captionTitle,
  captionChapter,
  fallbackHeading,
  fallbackScene,
  enableParallax = true,
}) {
  const prefersReducedMotion = useReducedMotion()
  const containerRef = useRef(null)
  const [imgError, setImgError] = useState(false)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 96%', 'end 8%'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 92,
    damping: 26,
    mass: 0.35,
  })

  // Curtain wipe unveiling the photo from top edge downward -> fully revealed
  const clipTop = useTransform(smoothProgress, [0, 0.34], [28, 0])
  const clipPath = useTransform(
    clipTop,
    (v) => `inset(${v.toFixed(2)}% 0% 0% 0% round 14px)`
  )

  // Subtle dark theatrical veil lifting off as the image blooms into view
  const veilOpacity = useTransform(smoothProgress, [0, 0.36], [0.78, 0])

  // Editorial floating parallax drift on the frame + opposite inner photo parallax
  const frameY = useTransform(
    smoothProgress,
    [0, 1],
    enableParallax ? [34, -24] : [0, 0]
  )
  const innerY = useTransform(
    smoothProgress,
    [0, 1],
    enableParallax ? ['-6%', '6%'] : ['0%', '0%']
  )
  // Smooth cinematic camera pull-back during reveal (stays >= 1.14 to prevent parallax edge gaps)
  const innerScale = useTransform(
    smoothProgress,
    [0, 0.38, 1],
    enableParallax ? [1.26, 1.16, 1.14] : [1.08, 1, 1]
  )

  return (
    <div ref={containerRef} className={styles.cinematicPhotoHost}>
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: frameY,
              }
        }
      >
        <figure className={`${styles.artworkFrame} ${className}`}>
          <motion.div
            className={styles.artworkCurtain}
            style={
              prefersReducedMotion
                ? undefined
                : {
                    clipPath,
                  }
            }
          >
            {!imgError ? (
              <motion.div
                className={styles.artworkParallaxInner}
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: innerY,
                        scale: innerScale,
                      }
                }
              >
                <Image
                  src={src}
                  alt={alt}
                  width={width}
                  height={height}
                  sizes={sizes}
                  loading="lazy"
                  className={styles.artworkImage}
                  onError={() => setImgError(true)}
                />
              </motion.div>
            ) : (
              <div className={styles.artworkFallback} role="img" aria-label={alt}>
                <Image
                  src={CHRISTMAS_ASSETS.decorations.star}
                  alt=""
                  width={56}
                  height={56}
                  className={styles.artworkFallbackStar}
                  aria-hidden="true"
                />
                {fallbackHeading && (
                  <p className={styles.artworkFallbackHeading}>{fallbackHeading}</p>
                )}
                {fallbackScene && (
                  <p className={styles.artworkFallbackScene}>{fallbackScene}</p>
                )}
                <span className={styles.artworkFallbackNote}>
                  Illustration artwork awaiting upload
                </span>
              </div>
            )}

            {/* Theatrical dark reveal veil lifting smoothly on scroll */}
            {!prefersReducedMotion && (
              <motion.div
                className={styles.artworkRevealVeil}
                style={{ opacity: veilOpacity }}
                aria-hidden="true"
              />
            )}

            {isFeatured && (
              <div className={styles.artworkGoldAura} aria-hidden="true" />
            )}
            <div className={styles.artworkVignette} aria-hidden="true" />

            {(captionTitle || captionChapter) && (
              <figcaption className={styles.artworkCaptionBar}>
                {captionTitle && (
                  <span className={styles.artworkCaptionTitle}>{captionTitle}</span>
                )}
                {captionChapter && (
                  <span className={styles.artworkCaptionChapter}>
                    {captionChapter}
                  </span>
                )}
              </figcaption>
            )}
          </motion.div>
        </figure>
      </motion.div>
    </div>
  )
}
