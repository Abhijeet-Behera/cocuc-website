'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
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
import styles from '../christmasStory.module.css'

export default function ChristmasStoryExperience() {
  const prefersReducedMotion = useReducedMotion()
  const journeyRef = useRef(null)
  const conclusionRef = useRef(null)
  const chapterRefs = useRef([])

  const [activeChapter, setActiveChapter] = useState(0)
  const [maxReachedChapter, setMaxReachedChapter] = useState(0)
  const [roadProgress, setRoadProgress] = useState(0)
  const [showFloatingNav, setShowFloatingNav] = useState(false)
  const [checkpointThresholds, setCheckpointThresholds] = useState(() =>
    STORY_CHAPTERS.map((ch) => ch.roadProgress)
  )

  // Efficient scroll-progress tracking along the continuous journey container
  const { scrollYProgress } = useScroll({
    target: journeyRef,
    offset: ['start 72%', 'end 68%'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  })

  const landscapeParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['-3%', '3%']
  )

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    setRoadProgress(latest)
  })

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setShowFloatingNav(latest > 0.01 && latest < 0.995)
  })

  // Efficient IntersectionObserver tracking for active & completed chapters
  useEffect(() => {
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
  }, [])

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
    scrollToChapter(0)
  }, [scrollToChapter])

  const handleScrollToConclusion = useCallback(() => {
    if (!conclusionRef.current) return
    conclusionRef.current.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [prefersReducedMotion])

  return (
    <div className={styles.page}>
      {/* Full-screen opening Hero */}
      <ChristmasHero onBeginJourney={handleBeginJourney} />

      {/* Continuous Illustrated Biblical Journey with ONE Winding SVG Road */}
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

        {/* ONE continuous winding SVG road + seven interactive nodes */}
        <JourneyRoad
          containerRef={journeyRef}
          chapterRefs={chapterRefs}
          chapters={STORY_CHAPTERS}
          activeChapter={activeChapter}
          maxReachedChapter={maxReachedChapter}
          scrollProgress={roadProgress}
          onSelectChapter={scrollToChapter}
          onCheckpointsComputed={setCheckpointThresholds}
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
            const checkpoint =
              checkpointThresholds[index] ?? chapter.roadProgress
            // Trigger chapter transition once the moving road path passes its checkpoint
            const isCheckpointPassed = roadProgress >= checkpoint - 0.015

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

      {/* Final Conclusion — The Greatest Gift */}
      <ChristmasConclusion sectionRef={conclusionRef} />

      {/* Floating Journey Navigation & Optional Background Music */}
      <JourneyProgress
        chapters={STORY_CHAPTERS}
        activeChapter={activeChapter}
        maxReachedChapter={maxReachedChapter}
        scrollProgress={roadProgress}
        isVisible={showFloatingNav}
        onSelectChapter={scrollToChapter}
      />

      <MusicPlayer />
    </div>
  )
}
