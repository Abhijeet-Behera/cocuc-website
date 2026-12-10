'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react'
import ScriptureBlock from './ScriptureBlock'
import CinematicPhoto from './CinematicPhoto'
import styles from '../christmasStory.module.css'

export default function StoryChapter({
  chapter,
  chapterRef,
  isActive,
  isCheckpointPassed = false,
  prevChapter,
  nextChapter,
  onNavigate,
  onNavigateConclusion,
}) {
  const prefersReducedMotion = useReducedMotion()

  const isConcluding = chapter.layout === 'concluding'
  const isFeatured = Boolean(chapter.isFeatured)

  const revealContent = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
      }

  const artworkEl = (
    <CinematicPhoto
      src={chapter.image.src}
      alt={chapter.image.alt}
      width={chapter.image.width}
      height={chapter.image.height}
      sizes={
        isConcluding
          ? '(max-width: 768px) 92vw, 960px'
          : '(max-width: 768px) 90vw, (max-width: 1200px) 48vw, 660px'
      }
      isFeatured={isFeatured}
      captionTitle={chapter.eventTitle}
      captionChapter={`Ch. ${chapter.number}`}
      fallbackHeading={`Chapter ${chapter.number} · ${chapter.scriptureRef}`}
      fallbackScene={chapter.image.fallbackScene}
    />
  )

  const textCardEl = (
    <motion.div
      className={`${styles.chapterTextCol} ${isConcluding ? styles.concludingTextCard : ''}`}
      {...revealContent}
    >
      <div className={styles.chapterMetaRow}>
        <span className={styles.chapterNumberBadge}>
          <span className={styles.chapterNumberDot} aria-hidden="true" />
          Chapter {chapter.number}
        </span>
        <span className={styles.scripturePill}>
          <BookOpen size={13} aria-hidden="true" />
          {chapter.scriptureRef}
        </span>
      </div>

      <p className={styles.chapterEventLabel}>{chapter.eventTitle}</p>
      <h2 className={styles.chapterTitle}>{chapter.title}</h2>
      <p className={styles.chapterIntro}>{chapter.intro}</p>

      <div className={styles.narrativeBody}>
        {chapter.narrative.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      <ScriptureBlock
        verseText={chapter.keyVerseText}
        verseRef={chapter.keyVerseRef}
      />

      <div className={styles.reflectionBox}>
        <span className={styles.reflectionLabel}>Spiritual Reflection</span>
        <p className={styles.reflectionText}>{chapter.reflection}</p>
      </div>

      <nav
        className={styles.chapterNav}
        aria-label={`Navigation for Chapter ${chapter.number}`}
      >
        {prevChapter ? (
          <button
            type="button"
            className={styles.chapterNavBtn}
            onClick={() => onNavigate(prevChapter.index)}
          >
            <ChevronLeft size={15} aria-hidden="true" />
            <span>
              {prevChapter.number} · {prevChapter.shortLabel}
            </span>
          </button>
        ) : (
          <span />
        )}

        {nextChapter ? (
          <button
            type="button"
            className={`${styles.chapterNavBtn} ${styles.chapterNavBtnNext}`}
            onClick={() => onNavigate(nextChapter.index)}
          >
            <span>
              {nextChapter.number} · {nextChapter.shortLabel}
            </span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.chapterNavBtn} ${styles.chapterNavBtnNext}`}
            onClick={onNavigateConclusion}
          >
            <span>The Greatest Gift</span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        )}
      </nav>
    </motion.div>
  )

  const layoutClass =
    chapter.layout === 'text-right'
      ? styles.layoutTextRight
      : styles.layoutTextLeft

  return (
    <article
      id={chapter.id}
      ref={chapterRef}
      data-chapter-index={chapter.index}
      data-checkpoint-passed={isCheckpointPassed ? 'true' : 'false'}
      aria-label={`Chapter ${chapter.number}: ${chapter.eventTitle}`}
      className={`${styles.chapter} ${isFeatured ? styles.chapterFeatured : ''} ${
        isActive ? styles.chapterActive : ''
      } ${isCheckpointPassed ? styles.chapterTriggered : ''}`}
    >
      {isConcluding ? (
        <div className={styles.concludingWrapper}>
          {artworkEl}
          {textCardEl}
        </div>
      ) : (
        <div className={`${styles.chapterGrid} ${layoutClass}`}>
          {textCardEl}
          <div
            className={styles.chapterSpacer}
            data-road-corridor="true"
            aria-hidden="true"
          />
          <div className={styles.chapterMediaCol}>{artworkEl}</div>
        </div>
      )}
    </article>
  )
}
