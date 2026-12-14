'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Sparkles,
} from 'lucide-react'
import { CHRISTMAS_ASSETS, CONCLUSION_CONTENT } from '@/data/christmasStory'
import ScriptureBlock from './ScriptureBlock'
import styles from './MobileStorybook.module.css'

// Per-chapter focal positioning so key biblical subjects stay perfectly framed on mobile
const PHOTO_FOCAL_POINTS = {
  'chapter-01': '62% center',
  'chapter-02': '54% center',
  'chapter-03': '46% center',
  'chapter-04': '62% center',
  'chapter-05': '50% center',
  'chapter-06': '52% center',
  'chapter-07': '54% center',
}

/**
 * Builds ONE continuous undulating horizontal wave road SVG path connecting
 * Chapters 01–07 (alternating troughs & crests) and rising up to END cleanly
 * at the Bethlehem Star on Slide 8 (The Greatest Gift finale).
 */
function buildHorizontalWaveRoad(slideWidth, chapterCount, waveHeight) {
  const totalSlides = chapterCount + 1
  const totalWidth = Math.max(1, slideWidth * totalSlides)
  const troughY = Math.round(waveHeight * 0.68)
  const crestY = Math.round(waveHeight * 0.28)

  const chapterNodes = Array.from({ length: chapterCount }, (_, idx) => {
    const isCrest = idx % 2 === 1
    return {
      index: idx,
      x: (idx + 0.5) * slideWidth,
      y: isCrest ? crestY : troughY,
      isCrest,
      isFinale: false,
    }
  })

  // Slide 8 (index 7): The Bethlehem Star sits at the high finale crest where the journey ends
  const finaleNode = {
    index: chapterCount,
    x: (chapterCount + 0.5) * slideWidth,
    y: crestY + 4,
    isCrest: true,
    isFinale: true,
  }

  const allNodes = [...chapterNodes, finaleNode]
  const startPt = { x: 0, y: Math.round(waveHeight * 0.52) }

  // End the road path cleanly just before the Bethlehem Star (never extending past or overlapping it)
  const endBeforeStarPt = {
    x: Math.max(chapterNodes[chapterCount - 1].x + 20, finaleNode.x - 30),
    y: finaleNode.y + 4,
  }

  const pathPoints = [startPt, ...chapterNodes, endBeforeStarPt]

  let d = `M ${pathPoints[0].x.toFixed(1)} ${pathPoints[0].y.toFixed(1)}`
  const samples = [{ x: pathPoints[0].x, len: 0 }]
  let cumulativeLen = 0

  const sampleSegment = (p0, cp1, cp2, p1, steps = 20) => {
    let prevX = p0.x
    let prevY = p0.y
    for (let s = 1; s <= steps; s++) {
      const t = s / steps
      const mt = 1 - t
      const x =
        mt * mt * mt * p0.x +
        3 * mt * mt * t * cp1.x +
        3 * mt * t * t * cp2.x +
        t * t * t * p1.x
      const y =
        mt * mt * mt * p0.y +
        3 * mt * mt * t * cp1.y +
        3 * mt * t * t * cp2.y +
        t * t * t * p1.y
      cumulativeLen += Math.hypot(x - prevX, y - prevY)
      samples.push({ x, len: cumulativeLen })
      prevX = x
      prevY = y
    }
  }

  for (let i = 0; i < pathPoints.length - 1; i++) {
    const p0 = pathPoints[i]
    const p1 = pathPoints[i + 1]
    const dx = p1.x - p0.x
    const cp1 = { x: p0.x + dx * 0.45, y: p0.y }
    const cp2 = { x: p1.x - dx * 0.45, y: p1.y }
    d += ` C ${cp1.x.toFixed(1)} ${cp1.y.toFixed(1)}, ${cp2.x.toFixed(1)} ${cp2.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
    sampleSegment(p0, cp1, cp2, p1)
  }

  return {
    totalSlides,
    totalWidth,
    chapterNodes,
    finaleNode,
    allNodes,
    endX: endBeforeStarPt.x,
    d,
    samples,
    totalLen: cumulativeLen || 1,
  }
}

function mapHorizontalXToArcFraction(samples, totalLen, targetX) {
  if (!samples.length || totalLen <= 0) return 0
  if (targetX <= samples[0].x) return 0
  const last = samples[samples.length - 1]
  if (targetX >= last.x) return 1

  let lo = 0
  let hi = samples.length - 1
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1
    if (samples[mid].x <= targetX) lo = mid
    else hi = mid
  }
  const a = samples[lo]
  const b = samples[hi]
  const span = b.x - a.x
  const frac = span > 0 ? (targetX - a.x) / span : 0
  return Math.max(0, Math.min(1, (a.len + frac * (b.len - a.len)) / totalLen))
}

/**
 * Generates a delicate hanging cord path from a wave node down to the top
 * clasp of the chapter photograph:
 * - Short taut cord on trough chapters (Ch 1, 3, 5, 7)
 * - Gracefully undulating golden ribbon cord on crest chapters (Ch 2, 4, 6, Finale)
 */
function buildHangingCordPath(x, nodeY, waveHeight, isCrest) {
  const bottomY = waveHeight + 2
  const startY = nodeY + 14
  const span = Math.max(10, bottomY - startY)
  if (!isCrest) {
    return `M ${x.toFixed(1)} ${startY.toFixed(1)} C ${(x - 2).toFixed(1)} ${(startY + span * 0.5).toFixed(1)}, ${(x + 2).toFixed(1)} ${(startY + span * 0.78).toFixed(1)}, ${x.toFixed(1)} ${bottomY.toFixed(1)}`
  }
  return `M ${x.toFixed(1)} ${startY.toFixed(1)} C ${(x + 11).toFixed(1)} ${(startY + span * 0.34).toFixed(1)}, ${(x - 11).toFixed(1)} ${(startY + span * 0.68).toFixed(1)}, ${x.toFixed(1)} ${bottomY.toFixed(1)}`
}

export default function MobileStorybook({
  chapters,
  sectionRef,
  activeChapter,
  onActiveChapterChange,
}) {
  const prefersReducedMotion = useReducedMotion()
  const viewportRef = useRef(null)
  const waveBandRef = useRef(null)
  const roadPathRef = useRef(null)
  const starGroupRef = useRef(null)

  const totalSlides = chapters.length + 1
  const finaleIndex = chapters.length

  const [slideWidth, setSlideWidth] = useState(390)
  const [waveHeight, setWaveHeight] = useState(144)
  const [activeSlide, setActiveSlide] = useState(activeChapter)
  const [scrollRatio, setScrollRatio] = useState(0)
  const [maxVisited, setMaxVisited] = useState(0)
  const [pathLength, setPathLength] = useState(0)
  const [failedImages, setFailedImages] = useState({})

  // Measure horizontal slide viewport & wave header dimensions responsively
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return

    const updateSizes = () => {
      const w = Math.max(280, vp.clientWidth)
      setSlideWidth(w)
      if (waveBandRef.current) {
        setWaveHeight(Math.max(114, waveBandRef.current.clientHeight || 144))
      }
    }

    updateSizes()
    const ro = new ResizeObserver(updateSizes)
    ro.observe(vp)
    if (waveBandRef.current) ro.observe(waveBandRef.current)
    window.addEventListener('resize', updateSizes, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateSizes)
    }
  }, [])

  const waveGeo = useMemo(
    () => buildHorizontalWaveRoad(slideWidth, chapters.length, waveHeight),
    [slideWidth, chapters.length, waveHeight]
  )

  useEffect(() => {
    if (roadPathRef.current && waveGeo.d) {
      try {
        setPathLength(roadPathRef.current.getTotalLength())
      } catch {
        setPathLength(0)
      }
    }
  }, [waveGeo.d])

  // Passive RAF-throttled horizontal scroll listener driving active slide & wave progress
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return

    let frameId = 0

    const syncFromScroll = () => {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(() => {
        const w = Math.max(1, vp.clientWidth)
        const maxScroll = Math.max(1, w * (totalSlides - 1))
        const left = vp.scrollLeft
        const ratio = Math.max(0, Math.min(1, left / maxScroll))
        setScrollRatio(ratio)

        const idx = Math.max(0, Math.min(totalSlides - 1, Math.round(left / w)))
        setActiveSlide(idx)
        setMaxVisited((prev) => Math.max(prev, idx))
        onActiveChapterChange(Math.min(chapters.length - 1, idx))
      })
    }

    vp.addEventListener('scroll', syncFromScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frameId)
      vp.removeEventListener('scroll', syncFromScroll)
    }
  }, [chapters.length, totalSlides, onActiveChapterChange])

  // Map horizontal scroll position to the exact X along the wave road ending near the Bethlehem Star
  const targetX = (0.5 + scrollRatio * (totalSlides - 1)) * slideWidth
  const arcProgress = useMemo(
    () => mapHorizontalXToArcFraction(waveGeo.samples, waveGeo.totalLen, targetX),
    [waveGeo.samples, waveGeo.totalLen, targetX]
  )

  const dashOffset = pathLength > 0 ? pathLength * (1 - arcProgress) : 0
  const isFinaleActive = activeSlide === finaleIndex
  const isStarReached = scrollRatio >= 0.92 || isFinaleActive

  // Smoothly position & orient the shooting star along the wave, fading gently near the Bethlehem Star
  useEffect(() => {
    const groupEl = starGroupRef.current
    const pathEl = roadPathRef.current
    if (!groupEl || !pathEl || pathLength <= 0 || prefersReducedMotion) {
      if (groupEl) groupEl.style.opacity = '0'
      return
    }

    try {
      const dist = pathLength * arcProgress
      const pt = pathEl.getPointAtLength(dist)
      const ptBehind = pathEl.getPointAtLength(Math.max(0, dist - 4))
      const ptAhead = pathEl.getPointAtLength(Math.min(pathLength, dist + 4))
      const angleDeg =
        (Math.atan2(ptAhead.y - ptBehind.y, ptAhead.x - ptBehind.x) * 180) /
        Math.PI

      // Smoothly fade the shooting star out as it approaches the Bethlehem Star at the end
      const distToEnd = Math.max(0, waveGeo.endX - pt.x)
      const approachFade = Math.max(0, Math.min(1, distToEnd / 85))

      groupEl.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(0.72)`
      )
      groupEl.style.opacity = approachFade.toFixed(3)
    } catch {
      groupEl.style.opacity = '0'
    }
  }, [arcProgress, pathLength, prefersReducedMotion, waveGeo.endX])

  const goToSlide = useCallback(
    (index, shouldAlignTop = false) => {
      const vp = viewportRef.current
      if (!vp) return
      const clamped = Math.max(0, Math.min(totalSlides - 1, index))
      const targetLeft = clamped * vp.clientWidth
      vp.scrollTo({
        left: targetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
      setActiveSlide(clamped)
      setMaxVisited((prev) => Math.max(prev, clamped))
      onActiveChapterChange(Math.min(chapters.length - 1, clamped))

      if (shouldAlignTop && sectionRef?.current) {
        const rect = sectionRef.current.getBoundingClientRect()
        if (rect.top < 20) {
          sectionRef.current.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          })
        }
      }
    },
    [
      chapters.length,
      totalSlides,
      onActiveChapterChange,
      prefersReducedMotion,
      sectionRef,
    ]
  )

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      if (activeSlide < totalSlides - 1) {
        goToSlide(activeSlide + 1, true)
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      if (activeSlide > 0) {
        goToSlide(activeSlide - 1, true)
      }
    }
  }

  const currentChapter = chapters[Math.min(chapters.length - 1, activeSlide)]

  // Dirt road fades softly into starlight on approach to the final Bethlehem Star
  const dirtFadeStartX = Math.max(120, waveGeo.endX - 150)
  const dirtFadeEndX = Math.max(dirtFadeStartX + 32, waveGeo.endX - 16)
  const trailFadeStartX = Math.max(dirtFadeStartX, waveGeo.endX - 85)
  const trailFadeEndX = Math.max(trailFadeStartX + 18, waveGeo.endX)

  return (
    <section
      ref={sectionRef}
      id="mobile-christmas-storybook"
      className={styles.storybookSection}
      aria-label="Interactive Christmas Story Horizontal Storybook"
      onKeyDown={handleKeyDown}
    >
      <div className={styles.atmosphereLayer} aria-hidden="true" />

      {/* Compact Sticky Progress Indicator */}
      <div className={styles.stickyHeader}>
        <div className={styles.progressPill}>
          <div className={styles.progressTopRow}>
            <span className={styles.progressCounter}>
              {isFinaleActive
                ? 'The Greatest Gift'
                : `Chapter ${activeSlide + 1} of ${chapters.length}`}
            </span>
            <span className={styles.progressChapterName}>
              {isFinaleActive ? 'Finale' : currentChapter.shortLabel}
            </span>
            <span className={styles.swipeHint} aria-hidden="true">
              <MoveHorizontal size={12} />
              Swipe
            </span>
          </div>

          <div
            className={styles.dotsRow}
            role="tablist"
            aria-label="Christmas story chapters and finale"
          >
            {chapters.map((chapter) => {
              const isActive = chapter.index === activeSlide
              const isCompleted =
                chapter.index < activeSlide || chapter.index <= maxVisited
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to Chapter ${chapter.number}: ${chapter.eventTitle}`}
                  className={`${styles.dotBtn} ${isActive ? styles.dotActive : ''} ${
                    isCompleted && !isActive ? styles.dotCompleted : ''
                  }`}
                  onClick={() => goToSlide(chapter.index, true)}
                >
                  <span className={styles.dotBar} aria-hidden="true" />
                </button>
              )
            })}

            {/* Final milestone dot for The Greatest Gift */}
            <button
              type="button"
              role="tab"
              aria-selected={isFinaleActive}
              aria-label="Go to Finale: The Greatest Gift"
              className={`${styles.dotBtn} ${styles.dotFinale} ${
                isFinaleActive ? styles.dotActive : ''
              }`}
              onClick={() => goToSlide(finaleIndex, true)}
            >
              <span className={styles.dotBar} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroll-Snap Storybook Container (7 Chapters + Finale) */}
      <div
        ref={viewportRef}
        className={styles.horizontalViewport}
        role="region"
        aria-roledescription="carousel"
        aria-label="Seven chapters of the Christmas Story followed by The Greatest Gift. Swipe left or right to navigate."
        tabIndex={0}
      >
        <div
          className={styles.horizontalCanvas}
          style={{ width: `${totalSlides * 100}%` }}
        >
          {/* ONE Continuous Undulating Horizontal Wave Road Ending at the Bethlehem Star */}
          <div ref={waveBandRef} className={styles.waveBand}>
            <svg
              className={styles.waveSvg}
              viewBox={`0 0 ${waveGeo.totalWidth} ${waveHeight}`}
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="mobDirtBase" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6B533B" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#8A6E4F" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#68503A" stopOpacity="0.9" />
                </linearGradient>

                <linearGradient id="mobGoldRoad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#D5AD62" stopOpacity="0.86" />
                  <stop offset="50%" stopColor="#F2D48F" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#FFF5D4" stopOpacity="0.95" />
                </linearGradient>

                <linearGradient id="mobCordGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F2D48F" stopOpacity="0.92" />
                  <stop offset="60%" stopColor="#D5AD62" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#FFF5D4" stopOpacity="0.95" />
                </linearGradient>

                <radialGradient id="mobStarCorona" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="35%" stopColor="#FFF7D6" stopOpacity="0.88" />
                  <stop offset="70%" stopColor="#D5AD62" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#D5AD62" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="mobStarTail" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.95" />
                  <stop offset="35%" stopColor="#F2D48F" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#D5AD62" stopOpacity="0" />
                </linearGradient>

                <filter id="mobRoadGlow" x="-5%" y="-35%" width="110%" height="170%">
                  <feGaussianBlur stdDeviation="3.2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Dirt road dissolves smoothly before reaching the Bethlehem Star */}
                <linearGradient
                  id="mobDirtFadeAlpha"
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2={waveGeo.totalWidth}
                  y2="0"
                >
                  <stop offset="0%" stopColor="white" stopOpacity="1" />
                  <stop
                    offset={`${((dirtFadeStartX / waveGeo.totalWidth) * 100).toFixed(2)}%`}
                    stopColor="white"
                    stopOpacity="1"
                  />
                  <stop
                    offset={`${((dirtFadeEndX / waveGeo.totalWidth) * 100).toFixed(2)}%`}
                    stopColor="white"
                    stopOpacity="0"
                  />
                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                </linearGradient>
                <mask id="mobDirtFadeMask" maskUnits="userSpaceOnUse">
                  <rect
                    x="0"
                    y="0"
                    width={waveGeo.totalWidth}
                    height={waveHeight}
                    fill="url(#mobDirtFadeAlpha)"
                  />
                </mask>

                {/* Golden trail tapers gently right near the Bethlehem Star */}
                <linearGradient
                  id="mobTrailFadeAlpha"
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2={waveGeo.totalWidth}
                  y2="0"
                >
                  <stop offset="0%" stopColor="white" stopOpacity="1" />
                  <stop
                    offset={`${((trailFadeStartX / waveGeo.totalWidth) * 100).toFixed(2)}%`}
                    stopColor="white"
                    stopOpacity="1"
                  />
                  <stop
                    offset={`${((trailFadeEndX / waveGeo.totalWidth) * 100).toFixed(2)}%`}
                    stopColor="white"
                    stopOpacity="0"
                  />
                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                </linearGradient>
                <mask id="mobTrailFadeMask" maskUnits="userSpaceOnUse">
                  <rect
                    x="0"
                    y="0"
                    width={waveGeo.totalWidth}
                    height={waveHeight}
                    fill="url(#mobTrailFadeAlpha)"
                  />
                </mask>
              </defs>

              {/* Hanging golden cords connecting each wave node (including the Bethlehem Star) down to its photo */}
              {waveGeo.allNodes.map((node) => {
                const isLit =
                  node.index === activeSlide || node.index <= maxVisited
                return (
                  <path
                    key={`cord-${node.index}`}
                    d={buildHangingCordPath(
                      node.x,
                      node.y,
                      waveHeight,
                      node.isCrest
                    )}
                    stroke="url(#mobCordGrad)"
                    strokeWidth={node.isFinale ? 2.2 : isLit ? 2.2 : 1.5}
                    strokeOpacity={node.isFinale || isLit ? 0.95 : 0.55}
                    strokeLinecap="round"
                  />
                )
              })}

              {/* Earthy Judean dirt road layers (fade cleanly before the Bethlehem Star) */}
              <g mask="url(#mobDirtFadeMask)">
                <path
                  d={waveGeo.d}
                  stroke="#241D16"
                  strokeOpacity="0.65"
                  strokeWidth="22"
                  strokeLinecap="round"
                />

                <path
                  ref={roadPathRef}
                  d={waveGeo.d}
                  stroke="url(#mobDirtBase)"
                  strokeWidth="14"
                  strokeLinecap="round"
                />

                <path
                  d={waveGeo.d}
                  stroke="#C9AE89"
                  strokeOpacity="0.54"
                  strokeWidth="8"
                  strokeLinecap="round"
                />

                <path
                  d={waveGeo.d}
                  stroke="#F3EBDD"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  strokeDasharray="6 10"
                  strokeLinecap="round"
                />
              </g>

              {/* Progressive golden illumination tapering softly into the Bethlehem Star */}
              <g mask="url(#mobTrailFadeMask)">
                {pathLength > 0 && (
                  <path
                    d={waveGeo.d}
                    stroke="url(#mobGoldRoad)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={pathLength}
                    strokeDashoffset={dashOffset}
                    filter="url(#mobRoadGlow)"
                  />
                )}
              </g>

              {/* Shooting star gliding smoothly along the wave and fading near the Bethlehem Star */}
              <g ref={starGroupRef} style={{ opacity: 0 }}>
                <path
                  d="M 2 0 L -64 -6 Q -34 -1 -64 0 Q -34 1 -64 6 Z"
                  fill="url(#mobStarTail)"
                />
                <circle r="20" fill="url(#mobStarCorona)" />
                <path
                  d="M 0 -13 L 2 -2 L 13 0 L 2 2 L 0 13 L -2 2 L -13 0 L -2 -2 Z"
                  fill="#FFFDF5"
                />
                <circle r="3.6" fill="#FFFFFF" />
              </g>
            </svg>

            {/* Interactive chapter nodes (01–07) + Finale Bethlehem Star perched on the wave */}
            <div className={styles.waveNodesOverlay}>
              {waveGeo.chapterNodes.map((node) => {
                const chapter = chapters[node.index]
                const isActive = node.index === activeSlide
                const isCompleted =
                  node.index < activeSlide || node.index <= maxVisited
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    className={`${styles.waveNodeBtn} ${
                      isActive ? styles.waveNodeActive : ''
                    } ${isCompleted && !isActive ? styles.waveNodeCompleted : ''}`}
                    style={{ left: `${node.x}px`, top: `${node.y}px` }}
                    onClick={() => goToSlide(node.index, true)}
                    aria-label={`Chapter ${chapter.number}: ${chapter.eventTitle}`}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <span className={styles.waveNodeRing} aria-hidden="true" />
                    <span className={styles.waveNodeCore} aria-hidden="true">
                      {chapter.number}
                    </span>
                  </button>
                )
              })}

              {/* Finale Bethlehem Star anchor at the end of the journey */}
              <button
                type="button"
                className={`${styles.finaleStarNode} ${
                  isStarReached ? styles.finaleStarNodeLit : ''
                }`}
                style={{
                  left: `${waveGeo.finaleNode.x}px`,
                  top: `${waveGeo.finaleNode.y}px`,
                }}
                onClick={() => goToSlide(finaleIndex, true)}
                aria-label="Finale: The Greatest Gift"
                aria-current={isFinaleActive ? 'step' : undefined}
              >
                <span className={styles.finaleStarGlow} aria-hidden="true" />
                <Image
                  src={CHRISTMAS_ASSETS.decorations.star}
                  alt=""
                  width={54}
                  height={54}
                  className={styles.finaleStarImg}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Eight Full-Width Independent Slides: Chapters 01–07 + The Greatest Gift Finale */}
          <div className={styles.slidesRow}>
            {chapters.map((chapter, idx) => {
              const prevChapter = idx > 0 ? chapters[idx - 1] : null
              const nextChapter =
                idx < chapters.length - 1 ? chapters[idx + 1] : null
              const isFeatured = Boolean(chapter.isFeatured)
              const hasImgError = Boolean(failedImages[chapter.id])
              const focalPoint = PHOTO_FOCAL_POINTS[chapter.id] || 'center center'

              return (
                <article
                  key={chapter.id}
                  id={`mobile-${chapter.id}`}
                  aria-label={`Chapter ${chapter.number} of ${chapters.length}: ${chapter.eventTitle}`}
                  className={`${styles.chapterSlide} ${
                    isFeatured ? styles.slideFeatured : ''
                  }`}
                  style={{
                    flex: `0 0 calc(100% / ${totalSlides})`,
                    width: `calc(100% / ${totalSlides})`,
                  }}
                >
                  {/* Large Hanging Cinematic Chapter Photograph */}
                  <div className={styles.hangingPhotoWrap}>
                    <span className={styles.hangingClasp} aria-hidden="true" />

                    <figure className={styles.photoFrame}>
                      {!hasImgError ? (
                        <Image
                          src={chapter.image.src}
                          alt={chapter.image.alt}
                          width={chapter.image.width}
                          height={chapter.image.height}
                          sizes="94vw"
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          className={styles.photoImg}
                          style={{ objectPosition: focalPoint }}
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [chapter.id]: true,
                            }))
                          }
                        />
                      ) : (
                        <div
                          className={styles.photoFallback}
                          role="img"
                          aria-label={chapter.image.alt}
                        >
                          <Image
                            src={CHRISTMAS_ASSETS.decorations.star}
                            alt=""
                            width={48}
                            height={48}
                            aria-hidden="true"
                          />
                          <p className={styles.photoFallbackTitle}>
                            {chapter.title}
                          </p>
                          <p className={styles.photoFallbackCaption}>
                            {chapter.image.fallbackScene}
                          </p>
                        </div>
                      )}

                      {isFeatured && (
                        <div className={styles.photoGoldAura} aria-hidden="true" />
                      )}
                      <div className={styles.photoVignette} aria-hidden="true" />

                      {/* Subtle edge-peek chevron buttons signaling horizontal chapters */}
                      {prevChapter && (
                        <button
                          type="button"
                          className={`${styles.edgeArrowBtn} ${styles.edgeArrowLeft}`}
                          onClick={() => goToSlide(prevChapter.index, false)}
                          aria-label={`Previous chapter: ${prevChapter.eventTitle}`}
                        >
                          <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        className={`${styles.edgeArrowBtn} ${styles.edgeArrowRight}`}
                        onClick={() =>
                          goToSlide(
                            nextChapter ? nextChapter.index : finaleIndex,
                            false
                          )
                        }
                        aria-label={
                          nextChapter
                            ? `Next chapter: ${nextChapter.eventTitle}`
                            : 'Continue to The Greatest Gift finale'
                        }
                      >
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>

                      <figcaption className={styles.photoOverlayBar}>
                        <span className={styles.photoOverlayTitle}>
                          {chapter.eventTitle}
                        </span>
                        <span className={styles.photoScriptureBadge}>
                          <BookOpen size={11} aria-hidden="true" />
                          {chapter.scriptureRef}
                        </span>
                      </figcaption>
                    </figure>
                  </div>

                  {/* Frosted-Glass Story Reading Container (Natural Vertical Scroll) */}
                  <div className={styles.storyCard}>
                    <div className={styles.cardHeaderRow}>
                      <span className={styles.chapterBadge}>
                        <span
                          className={styles.chapterBadgeDot}
                          aria-hidden="true"
                        />
                        Chapter {chapter.number}
                      </span>
                    </div>

                    <p className={styles.eventSubtitle}>{chapter.eventTitle}</p>
                    <h2 className={styles.chapterHeading}>{chapter.title}</h2>
                    <p className={styles.introLead}>{chapter.intro}</p>

                    <div className={styles.narrativeList}>
                      {chapter.narrative.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>

                    <ScriptureBlock
                      verseText={chapter.keyVerseText}
                      verseRef={chapter.keyVerseRef}
                    />

                    <div className={styles.reflectionPanel}>
                      <span className={styles.reflectionHeading}>
                        Spiritual Reflection
                      </span>
                      <p className={styles.reflectionCopy}>
                        {chapter.reflection}
                      </p>
                    </div>

                    <nav
                      className={styles.navFooter}
                      aria-label={`Chapter ${chapter.number} navigation`}
                    >
                      <button
                        type="button"
                        className={styles.navActionBtn}
                        disabled={!prevChapter}
                        onClick={() =>
                          prevChapter && goToSlide(prevChapter.index, true)
                        }
                        aria-label={
                          prevChapter
                            ? `Previous: Chapter ${prevChapter.number}, ${prevChapter.shortLabel}`
                            : 'Previous chapter unavailable'
                        }
                      >
                        <ChevronLeft size={16} aria-hidden="true" />
                        <span>
                          {prevChapter
                            ? `${prevChapter.number} · ${prevChapter.shortLabel}`
                            : 'Previous'}
                        </span>
                      </button>

                      {nextChapter ? (
                        <button
                          type="button"
                          className={`${styles.navActionBtn} ${styles.navActionPrimary}`}
                          onClick={() => goToSlide(nextChapter.index, true)}
                          aria-label={`Next: Chapter ${nextChapter.number}, ${nextChapter.shortLabel}`}
                        >
                          <span>
                            {nextChapter.number} · {nextChapter.shortLabel}
                          </span>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`${styles.navActionBtn} ${styles.navActionPrimary}`}
                          onClick={() => goToSlide(finaleIndex, true)}
                          aria-label="Continue to The Greatest Gift finale"
                        >
                          <span>The Greatest Gift</span>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      )}
                    </nav>
                  </div>
                </article>
              )
            })}

            {/* Slide 8 — Finale: THE GREATEST GIFT (continues right after Chapter 07 & ends the journey) */}
            <article
              id="mobile-the-greatest-gift"
              aria-labelledby="mobile-conclusion-heading"
              className={`${styles.chapterSlide} ${styles.slideFeatured} ${styles.finaleSlide}`}
              style={{
                flex: `0 0 calc(100% / ${totalSlides})`,
                width: `calc(100% / ${totalSlides})`,
              }}
            >
              {/* Hanging Nativity Artwork directly beneath the glowing Bethlehem Star */}
              <div className={styles.hangingPhotoWrap}>
                <span className={styles.hangingClasp} aria-hidden="true" />

                <figure className={styles.photoFrame}>
                  <Image
                    src={CHRISTMAS_ASSETS.conclusionImage}
                    alt="The Nativity scene in Bethlehem showing Mary, Joseph, and baby Jesus illuminated by warm oil lamps"
                    width={1024}
                    height={576}
                    sizes="94vw"
                    loading="lazy"
                    className={styles.photoImg}
                    style={{ objectPosition: '60% center' }}
                  />
                  <div className={styles.photoGoldAura} aria-hidden="true" />
                  <div className={styles.photoVignette} aria-hidden="true" />

                  <button
                    type="button"
                    className={`${styles.edgeArrowBtn} ${styles.edgeArrowLeft}`}
                    onClick={() => goToSlide(chapters.length - 1, false)}
                    aria-label="Back to Chapter 07: The Wise Men Worship Jesus"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>

                  <figcaption className={styles.photoOverlayBar}>
                    <span className={styles.photoOverlayTitle}>
                      The Nativity of Our Saviour
                    </span>
                    <span className={styles.photoScriptureBadge}>
                      <Sparkles size={11} aria-hidden="true" />
                      {CONCLUSION_CONTENT.verseRef}
                    </span>
                  </figcaption>
                </figure>
              </div>

              {/* Finale Glassmorphism Conclusion Stack */}
              <div className={styles.finaleBody}>
                <h2
                  id="mobile-conclusion-heading"
                  className={styles.finaleHeading}
                >
                  {CONCLUSION_CONTENT.heading}
                </h2>

                <div className={styles.finaleGlassBox}>
                  <p className={styles.finaleMessage}>
                    &ldquo;{CONCLUSION_CONTENT.message}&rdquo;
                  </p>
                </div>

                <blockquote className={styles.finaleVerseGlass}>
                  <p className={styles.finaleVerseText}>
                    &ldquo;{CONCLUSION_CONTENT.verseText}&rdquo;
                  </p>
                  <footer className={styles.finaleVerseRef}>
                    {CONCLUSION_CONTENT.verseRef}
                  </footer>
                </blockquote>

                <p className={styles.finaleBlessing}>
                  {CONCLUSION_CONTENT.blessing}
                </p>

                <Link
                  href={CONCLUSION_CONTENT.ctaHref}
                  className={styles.finaleReturnBtn}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>{CONCLUSION_CONTENT.ctaLabel}</span>
                </Link>

                <p className={styles.finaleSignoff}>
                  Church of Christ – Union Church, Bhubaneswar
                </p>

                <nav
                  className={styles.finaleBackNav}
                  aria-label="Finale navigation"
                >
                  <button
                    type="button"
                    className={styles.navActionBtn}
                    onClick={() => goToSlide(chapters.length - 1, true)}
                    aria-label="Return to Chapter 07: Wise Men"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    <span>07 · Wise Men</span>
                  </button>

                  <button
                    type="button"
                    className={styles.navActionBtn}
                    onClick={() => goToSlide(0, true)}
                    aria-label="Restart journey from Chapter 01"
                  >
                    <span>Restart Journey</span>
                  </button>
                </nav>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
