'use client'

import styles from '../christmasStory.module.css'

export default function StoryNode({
  chapter,
  x,
  y,
  side = 'center',
  isActive,
  isCompleted,
  onSelect,
}) {
  const statusText = isActive
    ? 'current chapter'
    : isCompleted
      ? 'completed chapter'
      : 'upcoming chapter'

  const tooltipClass =
    side === 'right'
      ? `${styles.nodeTooltip} ${styles.nodeTooltipLeft}`
      : styles.nodeTooltip

  return (
    <button
      type="button"
      className={`${styles.storyNodeBtn} ${isActive ? styles.nodeActive : ''} ${
        isCompleted && !isActive ? styles.nodeCompleted : ''
      }`}
      style={{ left: `${x}px`, top: `${y}px` }}
      onClick={() => onSelect(chapter.index)}
      aria-label={`Chapter ${chapter.number}: ${chapter.eventTitle} (${statusText})`}
      aria-current={isActive ? 'step' : undefined}
    >
      <span className={styles.nodeHalo} aria-hidden="true" />
      <span className={styles.nodeCore} aria-hidden="true">
        {chapter.number}
      </span>
      <span className={tooltipClass} aria-hidden="true">
        {chapter.number} – {chapter.shortLabel}
      </span>
    </button>
  )
}
