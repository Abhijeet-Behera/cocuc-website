'use client'

import { useState } from 'react'
import { Compass, ChevronUp, ChevronDown } from 'lucide-react'
import styles from '../christmasStory.module.css'

export default function JourneyProgress({
  chapters,
  activeChapter,
  maxReachedChapter,
  scrollProgress,
  isVisible,
  onSelectChapter,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const current = chapters[activeChapter] || chapters[0]
  const progressPercent = Math.round(
    Math.max(0, Math.min(100, scrollProgress * 100))
  )

  const handleMobileSelect = (index) => {
    setDrawerOpen(false)
    onSelectChapter(index)
  }

  return (
    <>
      {/* Desktop: translucent horizontal frosted-glass tab stuck to the top while scrolling */}
      <nav
        aria-label="Christmas story chapter navigation"
        className={`${styles.desktopProgressNav} ${
          !isVisible ? styles.desktopProgressHidden : ''
        }`}
      >
        <div className={styles.progressHeader}>
          <span className={styles.progressHeaderLabel}>
            Journey · {current.number}/0{chapters.length}
          </span>
        </div>

        <span className={styles.progressDivider} aria-hidden="true" />

        <div className={styles.progressItemsRow}>
          {chapters.map((chapter) => {
            const isActive = chapter.index === activeChapter
            const isCompleted =
              chapter.index < activeChapter || chapter.index <= maxReachedChapter

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onSelectChapter(chapter.index)}
                className={`${styles.progressItem} ${
                  isActive ? styles.progressItemActive : ''
                } ${isCompleted && !isActive ? styles.progressItemCompleted : ''}`}
                aria-current={isActive ? 'step' : undefined}
                title={`Chapter ${chapter.number}: ${chapter.eventTitle}`}
              >
                <span className={styles.progressDot} aria-hidden="true" />
                <span className={styles.progressNum}>{chapter.number}</span>
                <span>– {chapter.shortLabel}</span>
              </button>
            )
          })}
        </div>

        <div
          className={styles.progressBarTrack}
          role="progressbar"
          aria-label="Story reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
        >
          <div
            className={styles.progressBarFill}
            style={{ width: `${Math.max(6, progressPercent)}%` }}
          />
        </div>
      </nav>

      {/* Tablet & Mobile: translucent compact top sticky pill + dropdown drawer */}
      <div
        className={`${styles.mobileProgressShell} ${
          !isVisible ? styles.mobileProgressHidden : ''
        }`}
      >
        <button
          type="button"
          className={styles.mobileProgressTrigger}
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          aria-controls="mobile-christmas-chapters"
          aria-label={`Current chapter ${current.number} of ${chapters.length}: ${current.shortLabel}. Toggle chapter navigation`}
        >
          <Compass size={14} aria-hidden="true" />
          <span className={styles.mobileProgressBadge}>
            {current.number}/0{chapters.length}
          </span>
          <span>{current.shortLabel}</span>
          {drawerOpen ? (
            <ChevronUp size={14} aria-hidden="true" />
          ) : (
            <ChevronDown size={14} aria-hidden="true" />
          )}
        </button>

        {drawerOpen && (
          <nav
            id="mobile-christmas-chapters"
            aria-label="Jump to Christmas story chapter"
            className={styles.mobileDrawer}
          >
            <div className={styles.mobileDrawerHeader}>
              <span className={styles.progressHeaderLabel}>
                The Christmas Journey
              </span>
              <div
                className={styles.mobileProgressTrack}
                role="progressbar"
                aria-label="Story reading progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <div
                  className={styles.progressBarFill}
                  style={{ width: `${Math.max(8, progressPercent)}%` }}
                />
              </div>
            </div>

            {chapters.map((chapter) => {
              const isActive = chapter.index === activeChapter
              const isCompleted =
                chapter.index < activeChapter || chapter.index <= maxReachedChapter

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleMobileSelect(chapter.index)}
                  className={`${styles.progressItem} ${
                    isActive ? styles.progressItemActive : ''
                  } ${
                    isCompleted && !isActive ? styles.progressItemCompleted : ''
                  }`}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span className={styles.progressDot} aria-hidden="true" />
                  <span className={styles.progressNum}>{chapter.number}</span>
                  <span>– {chapter.shortLabel}</span>
                </button>
              )
            })}
          </nav>
        )}
      </div>
    </>
  )
}
