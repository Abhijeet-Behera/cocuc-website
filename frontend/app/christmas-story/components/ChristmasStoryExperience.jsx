'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import Image from 'next/image'
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion'
import { CHRISTMAS_ASSETS, STORY_CHAPTERS } from '@/data/christmasStory'
import ChristmasHero from './ChristmasHero'
import JourneyRoad from './JourneyRoad'
import StoryChapter from './StoryChapter'
import JourneyProgress from './JourneyProgress'
import MusicPlayer from './MusicPlayer'
import ChristmasConclusion from './ChristmasConclusion'
import MobileStorybook from './MobileStorybook'
import styles from '../christmasStory.module.css'

const MOBILE_MEDIA_QUERY = '(max-width: 767px)'

function subscribeMobileQuery(callback) {
  if (typeof window === 'undefined') return () => {}
  const mq = window.matchMedia(MOBILE_MEDIA_QUERY)
  mq.addEventListener('change', callback)
  return () => mq.removeEventListener('change', callback)
}

function getMobileSnapshot() {
  if (typeof window === 'undefined') return false
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches
}

function getMobileServerSnapshot() {
  return false
}

export default function ChristmasStoryExperience() {
  const prefersReducedMotion = useReducedMotion()
  const isMobileViewport = useSyncExternalStore(
    subscribeMobileQuery,
    getMobileSnapshot,
    getMobileServerSnapshot
  )

  const journeyAndConclusionRef = useRef(null)
  const journeyRef = useRef(null)
  const mobileStorybookRef = useRef(null)
  const conclusionRef = useRef(null)
  const conclusionStarRef = useRef(null)
  const chapterRefs = useRef([])

  const [activeChapter, setActiveChapter] = useState(0)
  const [maxReachedChapter, setMaxReachedChapter] = useState(0)
  const [totalSpanHeight, setTotalSpanHeight] = useState(6000)
  const [viewportCenterY, setViewportCenterY] = useState(0)
  const [showFloatingNav, setShowFloatingNav] = useState(false)
  const [roadMetrics, setRoadMetrics] = useState({
    nodeYs: [],
    starY: 5400,
  })

  // Measure the full combined span (Journey + Conclusion) for desktop/tablet vertical road tracking
  useEffect(() => {
    if (isMobileViewport) return
    const el = journeyAndConclusionRef.current
    if (!el) return

    const updateHeight = () => {
      setTotalSpanHeight(Math.max(1, el.scrollHeight))
    }
    updateHeight()

    const ro = new ResizeObserver(updateHeight)
    ro.observe(el)
    window.addEventListener('resize', updateHeight, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateHeight)
    }
  }, [isMobileViewport])

  // Align scrollYProgress 0..1 with viewport vertical center (50vh) for desktop/tablet road
  const { scrollYProgress } = useScroll({
    target: journeyAndConclusionRef,
    offset: ['start 50%', 'end 50%'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.0005,
  })

  // Subtle parallax on the painterly Judean landscape layer (desktop/tablet)
  const landscapeParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion || isMobileViewport ? ['0%', '0%'] : ['-3%', '3%']
  )

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (isMobileViewport) return
    setViewportCenterY(latest * totalSpanHeight)
  })

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (isMobileViewport) return
    const currentY = latest * totalSpanHeight
    setShowFloatingNav(currentY > 40 && currentY < roadMetrics.starY - 120)
  })

  // IntersectionObserver tracking for desktop/tablet vertical chapters
  useEffect(() => {
    if (isMobileViewport) return
    const elements = chapterRefs.current.filter(Boolean)
    if (elements.length === 0) return

    const visibilityMap = new Map()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute('data-chapter-index'))
          if (!Number.isNaN(idx)) {
            visibilityMap.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0)
          }
        })

        let bestIdx = -1
        let bestRatio = 0
        visibilityMap.forEach((ratio, idx) => {
          if (ratio > bestRatio) {
            bestRatio = ratio
            bestIdx = idx
          }
        })

        if (bestIdx !== -1) {
          setActiveChapter(bestIdx)
          setMaxReachedChapter((prev) => Math.max(prev, bestIdx))
        }
      },
      {
        rootMargin: '-25% 0px -30% 0px',
        threshold: [0.05, 0.2, 0.4, 0.65],
      }
    )

    elements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [isMobileViewport])

  const scrollToChapter = useCallback(
    (index) => {
      const target = chapterRefs.current[index]
      if (!target) return
      setActiveChapter(index)
      setMaxReachedChapter((prev) => Math.max(prev, index))
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      })
    },
    [prefersReducedMotion]
  )

  const handleBeginJourney = useCallback(() => {
    if (isMobileViewport && mobileStorybookRef.current) {
      mobileStorybookRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
      return
    }
    scrollToChapter(0)
  }, [isMobileViewport, prefersReducedMotion, scrollToChapter])

  const handleScrollToConclusion = useCallback(() => {
    if (!conclusionRef.current) return
    conclusionRef.current.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [prefersReducedMotion])

  const handleMobileChapterChange = useCallback((idx) => {
    setActiveChapter(idx)
    setMaxReachedChapter((prev) => Math.max(prev, idx))
  }, [])

  const journeyProgressRatio = Math.max(
    0,
    Math.min(1, viewportCenterY / Math.max(1, roadMetrics.starY))
  )
  const isStarReached = isMobileViewport
    ? true
    : viewportCenterY >= roadMetrics.starY - 28

  return (
    <div className={styles.page}>
      {/* Full-screen opening Hero */}
      <ChristmasHero onBeginJourney={handleBeginJourney} />

      {/* Unified canvas wrapping the Story Journey + Conclusion */}
      <div ref={journeyAndConclusionRef} className={styles.journeyCanvasWrap}>
        {isMobileViewport ? (
          /* Mobile (< 768px): Horizontal Swipeable Storybook (Chapters 01–07 + The Greatest Gift Finale) */
          <MobileStorybook
            chapters={STORY_CHAPTERS}
            sectionRef={mobileStorybookRef}
            activeChapter={activeChapter}
            onActiveChapterChange={handleMobileChapterChange}
          />
        ) : (
          <>
            {/* Tablet & Desktop (>= 768px): Preserved Vertical Sweeping S-Curve Road Experience */}
            <section
              ref={journeyRef}
              className={styles.journeySection}
              aria-label="Seven chapters of the Christmas Story along the Judean road"
            >
              {/* Painterly master landscape environmental depth + subtle olive tree silhouettes */}
              <div className={styles.landscapeAtmosphere} aria-hidden="true">
                <motion.div
                  className={styles.landscapeBackdropImage}
                  style={{ y: landscapeParallaxY }}
                >
                  <Image
                    src={CHRISTMAS_ASSETS.landscape}
                    alt=""
                    fill
                    loading="lazy"
                    sizes="1150px"
                    style={{ objectFit: 'cover', objectPosition: 'center top' }}
                  />
                </motion.div>

                <div className={styles.landscapeColorWash} />

                <Image
                  src={CHRISTMAS_ASSETS.decorations.oliveTree}
                  alt=""
                  width={150}
                  height={170}
                  className={styles.oliveAccent}
                  style={{ top: '12%', left: '2%' }}
                />
                <Image
                  src={CHRISTMAS_ASSETS.decorations.oliveTree}
                  alt=""
                  width={130}
                  height={148}
                  className={styles.oliveAccent}
                  style={{ top: '40%', right: '3%' }}
                />
                <Image
                  src={CHRISTMAS_ASSETS.decorations.oliveTree}
                  alt=""
                  width={145}
                  height={165}
                  className={styles.oliveAccent}
                  style={{ top: '72%', left: '3%' }}
                />
              </div>

              {/* ONE continuous winding SVG road + shooting star fading near the Bethlehem Star */}
              <JourneyRoad
                containerRef={journeyRef}
                chapterRefs={chapterRefs}
                conclusionStarRef={conclusionStarRef}
                chapters={STORY_CHAPTERS}
                activeChapter={activeChapter}
                maxReachedChapter={maxReachedChapter}
                viewportCenterY={viewportCenterY}
                onSelectChapter={scrollToChapter}
                onMetricsComputed={setRoadMetrics}
              />

              {/* Seven storytelling chapters arranged along the winding road */}
              <div className={styles.chaptersTrack}>
                <header className={styles.journeyIntroBanner}>
                  <p className={styles.journeyIntroKicker}>Seven Sacred Moments</p>
                  <p className={styles.journeyIntroText}>
                    Follow the winding road from Nazareth to Bethlehem and behold how
                    God fulfilled His promise of a Saviour.
                  </p>
                </header>

                {STORY_CHAPTERS.map((chapter, index) => {
                  const nodeY = roadMetrics.nodeYs[index]
                  const isCheckpointPassed =
                    typeof nodeY === 'number'
                      ? viewportCenterY >= nodeY - 26
                      : journeyProgressRatio >= chapter.roadProgress

                  return (
                    <StoryChapter
                      key={chapter.id}
                      chapter={chapter}
                      chapterRef={(el) => {
                        chapterRefs.current[index] = el
                      }}
                      isActive={activeChapter === index}
                      isCheckpointPassed={isCheckpointPassed}
                      prevChapter={index > 0 ? STORY_CHAPTERS[index - 1] : null}
                      nextChapter={
                        index < STORY_CHAPTERS.length - 1
                          ? STORY_CHAPTERS[index + 1]
                          : null
                      }
                      onNavigate={scrollToChapter}
                      onNavigateConclusion={handleScrollToConclusion}
                    />
                  )
                })}
              </div>
            </section>

            {/* Tablet & Desktop Conclusion — The Greatest Gift */}
            <ChristmasConclusion
              sectionRef={conclusionRef}
              starRef={conclusionStarRef}
              isStarReached={isStarReached}
            />
          </>
        )}
      </div>

      {/* Tablet & Desktop Floating Journey Navigation (Mobile uses integrated storybook bar) */}
      {!isMobileViewport && (
        <JourneyProgress
          chapters={STORY_CHAPTERS}
          activeChapter={activeChapter}
          maxReachedChapter={maxReachedChapter}
          scrollProgress={journeyProgressRatio}
          isVisible={showFloatingNav}
          onSelectChapter={scrollToChapter}
        />
      )}

      <MusicPlayer />
    </div>
  )
}
