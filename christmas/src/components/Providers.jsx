'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { AuthProvider } from '@/components/AuthContext'
import BurgundyBackdrop from './BurgundyBackdrop'

function BookTeleportArrivalVeil() {
  const pathname = usePathname()
  const veilRef = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const isStoryOrCorner =
      pathname === '/christmas-story' ||
      pathname === '/christmas-story/' ||
      pathname === '/christmas-corner' ||
      pathname === '/christmas-corner/'

    if (!isStoryOrCorner) return undefined

    let fromBook = false
    try {
      fromBook = sessionStorage.getItem('christmas_book_teleport') === '1'
      if (fromBook) {
        sessionStorage.removeItem('christmas_book_teleport')
      }
    } catch {
      fromBook = false
    }

    if (!fromBook) return undefined

    setVisible(true)
    return undefined
  }, [pathname])

  useEffect(() => {
    if (!visible || !veilRef.current) return undefined

    const tween = gsap.fromTo(
      veilRef.current,
      { opacity: 1 },
      {
        opacity: 0,
        duration: 0.85,
        ease: 'power2.out',
        onComplete: () => setVisible(false),
      }
    )

    return () => tween.kill()
  }, [visible])

  if (!visible) return null

  return (
    <div
      ref={veilRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        pointerEvents: 'none',
        background:
          'radial-gradient(circle at center, #ffffff 0%, rgba(255, 253, 248, 0.96) 55%, rgba(244, 249, 255, 0.92) 100%)',
      }}
    />
  )
}

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <BurgundyBackdrop />
      <BookTeleportArrivalVeil />
      {children}
    </AuthProvider>
  )
}
