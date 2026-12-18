'use client'

import { useEffect, useRef, useState } from 'react'
import { Play, Pause, Volume2, VolumeX, Music } from 'lucide-react'
import { CHRISTMAS_ASSETS } from '@/data/christmasStory'
import styles from '../christmasStory.module.css'

const MUTE_STORAGE_KEY = 'unionchurch_christmas_music_muted'

export default function MusicPlayer() {
  const audioRef = useRef(null)
  const userPausedRef = useRef(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isUnavailable, setIsUnavailable] = useState(false)
  const [statusLabel, setStatusLabel] = useState('Starting music…')

  // Create persistent Audio instance once and start playback as soon as the page loads
  useEffect(() => {
    if (typeof window === 'undefined') return

    let savedMuted = false
    try {
      savedMuted = window.sessionStorage.getItem(MUTE_STORAGE_KEY) === 'true'
    } catch {
      savedMuted = false
    }

    const audio = new Audio(CHRISTMAS_ASSETS.audio)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0.35
    audio.muted = savedMuted
    audioRef.current = audio

    let unlocked = false

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
      window.removeEventListener('touchstart', handleFirstInteraction)
      window.removeEventListener('wheel', handleFirstInteraction)
    }

    const tryStartPlayback = async () => {
      if (unlocked || userPausedRef.current || !audioRef.current) return
      try {
        await audio.play()
        unlocked = true
        removeUnlockListeners()
      } catch (err) {
        if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
          setIsUnavailable(true)
          setStatusLabel('Soundtrack pending')
          removeUnlockListeners()
        } else if (err && err.name === 'NotAllowedError') {
          // Browser blocked unmuted autoplay on direct reload — resume on first interaction
          setStatusLabel('Tap anywhere for music')
        }
      }
    }

    const handleFirstInteraction = () => {
      if (userPausedRef.current) {
        removeUnlockListeners()
        return
      }
      tryStartPlayback()
    }

    const handlePlay = () => {
      unlocked = true
      removeUnlockListeners()
      setIsPlaying(true)
      setIsMuted(audio.muted)
      setStatusLabel(audio.muted ? 'Muted' : 'Playing')
    }

    const handlePause = () => {
      setIsPlaying(false)
      if (!audio.error) {
        setStatusLabel('Paused')
      }
    }

    const handleError = () => {
      setIsPlaying(false)
      setIsUnavailable(true)
      setStatusLabel('Soundtrack pending')
      removeUnlockListeners()
    }

    const handleVolumeChange = () => {
      setIsMuted(audio.muted)
      if (!audio.paused) {
        setStatusLabel(audio.muted ? 'Muted' : 'Playing')
      }
    }

    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('error', handleError)
    audio.addEventListener('volumechange', handleVolumeChange)

    // Register unlock fallback listeners first, then attempt immediate autoplay
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true })
    window.addEventListener('keydown', handleFirstInteraction, { passive: true })
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true })
    window.addEventListener('wheel', handleFirstInteraction, { passive: true })

    tryStartPlayback()

    return () => {
      removeUnlockListeners()
      audio.pause()
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('volumechange', handleVolumeChange)
      audioRef.current = null
    }
  }, [])

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio || isUnavailable) return

    if (isPlaying) {
      userPausedRef.current = true
      audio.pause()
      return
    }

    userPausedRef.current = false
    try {
      await audio.play()
    } catch {
      if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        setIsUnavailable(true)
        setStatusLabel('Soundtrack pending')
      } else {
        setIsPlaying(false)
        setStatusLabel('Tap to play')
      }
    }
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio || isUnavailable) return
    const nextMuted = !isMuted
    audio.muted = nextMuted
    setIsMuted(nextMuted)
    if (isPlaying) {
      setStatusLabel(nextMuted ? 'Muted' : 'Playing')
    }
    try {
      window.sessionStorage.setItem(MUTE_STORAGE_KEY, String(nextMuted))
    } catch {
      // ignore storage errors
    }
  }

  return (
    <aside
      className={styles.musicPlayer}
      aria-label="Background Christmas music controls"
    >
      <button
        type="button"
        className={styles.musicBtn}
        onClick={togglePlay}
        disabled={isUnavailable}
        aria-pressed={isPlaying}
        aria-label={
          isUnavailable
            ? 'Christmas instrumental audio file not yet available'
            : isPlaying
              ? 'Pause Christmas instrumental music'
              : 'Play Christmas instrumental music'
        }
        title={
          isUnavailable
            ? 'Audio unavailable'
            : isPlaying
              ? 'Pause instrumental music'
              : 'Play instrumental music'
        }
      >
        {isUnavailable ? (
          <Music size={15} aria-hidden="true" />
        ) : isPlaying ? (
          <Pause size={15} aria-hidden="true" />
        ) : (
          <Play size={15} aria-hidden="true" />
        )}
      </button>

      <div className={styles.musicStatus} aria-live="polite">
        <span className={styles.musicTitle}>
          Christmas Instrumental
          {isPlaying && !isMuted && (
            <span className={styles.eqBars} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          )}
        </span>
        <span className={styles.musicState}>{statusLabel}</span>
      </div>

      {!isUnavailable && (
        <button
          type="button"
          className={styles.musicSecondaryBtn}
          onClick={toggleMute}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <VolumeX size={15} aria-hidden="true" />
          ) : (
            <Volume2 size={15} aria-hidden="true" />
          )}
        </button>
      )}
    </aside>
  )
}
