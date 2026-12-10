'use client'

import styles from '../christmasStory.module.css'

export default function ScriptureBlock({ verseText, verseRef }) {
  return (
    <blockquote className={styles.scriptureBlock}>
      <p className={styles.scriptureQuote}>&ldquo;{verseText}&rdquo;</p>
      <cite className={styles.scriptureCite}>— {verseRef}</cite>
    </blockquote>
  )
}
