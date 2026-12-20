'use client'

import { useState, useEffect, useRef } from 'react'
import { BookOpen, CalendarDays, CalendarRange, Volume2 } from 'lucide-react'
import styles from './MemoryVerses.module.css'

function TiltCard({ children, className, isActive }) {
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)')
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = (e) => {
    const card = e.currentTarget
    const rect = card.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateX = ((y - centerY) / centerY) * -10
    const rotateY = ((x - centerX) / centerX) * 10

    card.style.setProperty('--mx', `${x}px`)
    card.style.setProperty('--my', `${y}px`)
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`)
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)')
    setIsHovered(false)
  }

  let appliedTransform = transform
  if (!isHovered && isActive) {
    appliedTransform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1.015, 1.015, 1.015)'
  }

  return (
    <div
      className={className}
      data-christmas-snow-card="true"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: appliedTransform,
        transition:
          isHovered || isActive
            ? 'transform 0.12s ease-out, background 0.3s ease, border-color 0.3s ease'
            : 'transform 0.45s ease-out, background 0.3s ease, border-color 0.3s ease',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  )
}

export default function MemoryVerses() {
  const [verses, setVerses] = useState(null)
  const [loading, setLoading] = useState(true)
  const [playingId, setPlayingId] = useState(null)
  const audioRef = useRef(null)

  const handlePlayTTS = (id, type, reference, scripture) => {
    if (!('speechSynthesis' in window)) {
      alert("Sorry, your browser doesn't support text to speech!")
      return
    }

    if (playingId === id) {
      window.speechSynthesis.cancel()
      setPlayingId(null)
      return
    }

    window.speechSynthesis.cancel()
    setPlayingId(id)

    let processedReference = reference.trim().replace(/-|–/g, ' to ')
    let finalReference = processedReference
    const refMatch = processedReference.match(/^(.+?)\s+(\d+):(\d+.*)$/)

    if (refMatch) {
      let book = refMatch[1]
      const chapter = refMatch[2]
      const verseNums = refMatch[3]
      const verseWord = verseNums.includes(' to ') ? 'verses' : 'verse'

      if (book.startsWith('1 ')) book = book.replace('1 ', 'First ')
      else if (book.startsWith('2 ')) book = book.replace('2 ', 'Second ')
      else if (book.startsWith('3 ')) book = book.replace('3 ', 'Third ')

      if (book.toLowerCase() === 'psalm' || book.toLowerCase() === 'psalms') {
        finalReference = `Psalms, chapter ${chapter}, ${verseWord} ${verseNums}`
      } else {
        finalReference = `The Book of ${book}, chapter ${chapter}, ${verseWord} ${verseNums}`
      }
    }

    const speakText = `${type} from ${finalReference}. ${scripture}`
    const utterance = new SpeechSynthesisUtterance(speakText)
    utterance.lang = 'en-IN'
    utterance.rate = 0.9

    const voices = window.speechSynthesis.getVoices()
    const preferredVoice =
      voices.find((v) => v.lang.includes('en-IN') || v.name.includes('India')) ||
      voices.find((v) => v.lang.includes('en-GB') || v.lang.includes('en-US')) ||
      voices[0]
    if (preferredVoice) utterance.voice = preferredVoice

    utterance.onend = () => setPlayingId(null)
    utterance.onerror = () => setPlayingId(null)
    audioRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  useEffect(() => {
    async function fetchVerses() {
      try {
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_API_KEY
        const spreadsheetId = process.env.NEXT_PUBLIC_MEMORY_VERSE_SPREADSHEET_ID

        if (!apiKey || !spreadsheetId) {
          setVerses({
            daily: {
              type: 'Daily',
              reference: 'Psalms 103:5',
              scripture: "Who satisfieth thy mouth with good things; so that thy youth is renewed like the eagle's.",
            },
            weekly: {
              type: 'Weekly',
              reference: 'Galatians 2:20',
              scripture:
                'I have been crucified with Christ; it is no longer I who live, but Christ lives in me; and the life which I now live in the flesh I live by faith in the Son of God.',
            },
            monthly: {
              type: 'Monthly',
              reference: 'Matthew 24:42',
              scripture: 'Watch therefore, for you do not know what hour your Lord is coming.',
            },
          })
          setLoading(false)
          return
        }

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Verses!A2:E?key=${apiKey}`
        const res = await fetch(url, { cache: 'no-store' })
        if (!res.ok) throw new Error('Failed to fetch from Google')

        const data = await res.json()
        const rows = data.values || []
        const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

        let daily = null
        let weekly = null
        let monthly = null

        const pastOrTodayRows = rows
          .filter((row) => row[1] && row[1] <= todayStr)
          .sort((a, b) => new Date(b[1]) - new Date(a[1]))

        for (const row of pastOrTodayRows) {
          const type = (row[2] || '').toLowerCase()
          const verseObj = { date: row[1], type: row[2], reference: row[3], scripture: row[4] }
          if (type === 'daily' && !daily) daily = verseObj
          if (type === 'weekly' && !weekly) weekly = verseObj
          if (type === 'monthly' && !monthly) monthly = verseObj
          if (daily && weekly && monthly) break
        }

        setVerses({
          daily: daily || {
            type: 'Daily',
            reference: 'Psalms 103:5',
            scripture: "Who satisfieth thy mouth with good things; so that thy youth is renewed like the eagle's.",
          },
          weekly: weekly || {
            type: 'Weekly',
            reference: 'Galatians 2:20',
            scripture:
              'I have been crucified with Christ; it is no longer I who live, but Christ lives in me; and the life which I now live in the flesh I live by faith in the Son of God.',
          },
          monthly: monthly || {
            type: 'Monthly',
            reference: 'Matthew 24:42',
            scripture: 'Watch therefore, for you do not know what hour your Lord is coming.',
          },
        })
      } catch (error) {
        console.warn('Failed to fetch memory verses:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchVerses()
  }, [])

  if (loading) {
    return (
      <div className={styles.memoryVersesWrapper}>
        <div className={styles.loadingWrapper}>
          <div className={styles.spinner} />
        </div>
      </div>
    )
  }

  if (!verses || verses.error) return null

  const cards = [
    { id: 'daily', label: 'Verse of the Day', Icon: BookOpen, data: verses.daily },
    { id: 'weekly', label: 'Verse of the Week', Icon: CalendarRange, data: verses.weekly },
    { id: 'monthly', label: 'Verse of the Month', Icon: CalendarDays, data: verses.monthly },
  ].filter((c) => c.data)

  return (
    <div className={styles.memoryVersesWrapper}>
      <div className={styles.versesGrid}>
        {cards.map(({ id, label, Icon, data }) => (
          <TiltCard
            key={id}
            className={`${styles.verseCard} ${playingId === id ? styles.verseCardActive : ''}`}
            isActive={playingId === id}
          >
            <div className={styles.verseHeader}>
              <Icon size={20} strokeWidth={1.7} className={styles.verseIcon} aria-hidden="true" />
              <span className={styles.verseType}>{label}</span>
              <button
                type="button"
                title="Read aloud"
                aria-label={`Read aloud ${label}`}
                className={styles.ttsButton}
                onClick={() => handlePlayTTS(id, label, data.reference, data.scripture)}
              >
                <Volume2
                  size={15}
                  className={playingId === id ? styles.ttsIconActive : styles.ttsIcon}
                />
              </button>
            </div>

            <p className={styles.verseScripture}>&ldquo;{data.scripture}&rdquo;</p>
            <p className={styles.verseReference}>&mdash; {data.reference}</p>
          </TiltCard>
        ))}
      </div>
    </div>
  )
}
