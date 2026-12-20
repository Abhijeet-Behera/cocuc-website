'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Home, Shield } from 'lucide-react'
import styles from './Navbar.module.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const navRef = useRef(null)
  const menuRef = useRef(null)
  const pathname = usePathname()

  const isTransparentHeroPage =
    pathname === '/' ||
    pathname === '/christmas-story' ||
    pathname === '/christmas-story/'
  const isNavSolid = !isTransparentHeroPage || scrolled || mobileMenuOpen


  // Activate matte glass immediately when the page starts scrolling.
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [pathname])


  useGSAP(
    () => {
      gsap.fromTo(
        navRef.current,
        { y: -100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity' }
      )
    },
    { scope: navRef, dependencies: [] }
  )

  useGSAP(
    () => {
      if (typeof window !== 'undefined') {
        if (window.innerWidth <= 1100 && menuRef.current) {
          if (mobileMenuOpen) {
            gsap.to(menuRef.current, {
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
              autoAlpha: 1,
              duration: 0.6,
              ease: 'power3.out',
              overwrite: true,
            })
          } else {
            gsap.to(menuRef.current, {
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
              autoAlpha: 0,
              duration: 0.4,
              ease: 'power3.inOut',
              overwrite: true,
            })
          }
        } else if (menuRef.current) {
          gsap.set(menuRef.current, { clearProps: 'all' })
        }
      }
    },
    { dependencies: [mobileMenuOpen], scope: navRef }
  )

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1100) {
        if (mobileMenuOpen) setMobileMenuOpen(false)
        if (menuRef.current) gsap.set(menuRef.current, { clearProps: 'all' })
      } else if (!mobileMenuOpen && menuRef.current) {
        gsap.set(menuRef.current, {
          autoAlpha: 0,
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
        })
      }
    }
    window.addEventListener('resize', handleResize)
    handleResize()
    return () => window.removeEventListener('resize', handleResize)
  }, [mobileMenuOpen])

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    window.dispatchEvent(new CustomEvent('mobilemenu', { detail: { open: mobileMenuOpen } }))
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  const aboutMenu = [
    { name: 'History', href: '/about/history' },
    { name: 'What We Believe', href: '/about/what-we-believe' },
    { name: 'Supervisory Committee', href: '/about/supervisory-committe' },
    { name: 'Leadership Team & Support Staff', href: '/about/leadership' },
    { name: 'Secretary’s Corner', href: '/about/secretary' },
    { name: 'Pastor’s Note', href: '/pastors-note' },
    { name: 'Service Timing', href: '/about/service-times' },
    { name: 'Contact Us', href: '/contact-us' },
  ]

  const activitiesMenu = [
    { name: 'Sunday School', href: '/activities/sunday-school' },
    { name: 'Sunday Worship', href: '/activities/sunday-worship' },
    { name: 'Satellite Churches', href: '/activities/satellite-churches' },
    { name: 'Christian Endeavour Union', href: '/activities/ce-union' },
    { name: 'Women’s Fellowship', href: '/activities/womens-fellowship' },
    { name: 'Baptism Classes', href: '/activities/baptism-classes' },
    { name: 'Youth Fellowship', href: '/activities/youth-fellowship' },
    { name: 'Worship Team', href: '/activities/worship-team' },
    { name: 'Prayer Zones', href: '/activities/prayer-zones' },
  ]

  const prayerMenu = [
    { name: 'Overview & Submit Request', href: '/prayer' },
    { name: 'Prayer Committee', href: '/prayer#committee' },
    { name: 'Monday Prayer Wing', href: '/prayer/monday-prayer' },
    { name: 'Thursday Cottage Prayer Zones', href: '/prayer/thursday-cottage-prayer' },
    { name: 'Evening Zoom Prayer', href: '/prayer/evening-zoom-prayer' },
    { name: 'Quarterly Prayer Week', href: '/prayer/quarterly-prayer-week' },
  ]

  return (
    <nav
      ref={navRef}
      className={`${styles.nav} ${isNavSolid ? styles.navScrolled : styles.navTransparent} ${mobileMenuOpen ? styles.navMenuOpen : ''}`}
    >
      <div className={`container ${styles.container}`}>
        <Link
          href="/"
          className={`${styles.logo} ${isNavSolid ? styles.logoScrolled : styles.logoTransparent}`}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <div className={styles.logoWrapper}>
            <span className={styles.logoBadge}>
              <Image
                src="/church-logo.png"
                alt="Church of Christ Union Church Bhubaneswar Logo"
                width={44}
                height={44}
                className={styles.logoImage}
                priority
              />
            </span>
            <div className={styles.logoText}>
              <span className={styles.logoLine1}>Church of Christ</span>
              <span className={styles.logoLine2}>Union Church, Bhubaneswar</span>
            </div>
          </div>
        </Link>

        {!isNavSolid && <span className={styles.brandDivider} aria-hidden="true" />}

        <button
          className={`${styles.hamburger} ${isNavSolid ? styles.hamburgerScrolled : styles.hamburgerTransparent}`}
          onClick={() => {
            setMobileMenuOpen(!mobileMenuOpen)
            setOpenDropdown(null)
          }}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {mobileMenuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>

        <div ref={menuRef} className={`${styles.menu} ${mobileMenuOpen ? styles.menuOpen : ''}`}>
          {/* Centre Floating Glass Menu Pill */}
          <div className={`${styles.navLinks} ${!isNavSolid ? styles.navLinksPill : ''}`}>
            <NavLink
              href="/"
              scrolled={isNavSolid}
              pathname={pathname}
              onClick={() => {
                setMobileMenuOpen(false)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              isHomeItem
            >
              <Home size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>Home</span>
            </NavLink>
            <NavDropdown
              title="About"
              items={aboutMenu}
              scrolled={isNavSolid}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              setMobileMenuOpen={setMobileMenuOpen}
            />
            <NavLink
              href="/events"
              scrolled={isNavSolid}
              pathname={pathname}
              onClick={() => setMobileMenuOpen(false)}
            >
              Events
            </NavLink>
            <NavLink
              href="/gallery"
              scrolled={isNavSolid}
              pathname={pathname}
              onClick={() => setMobileMenuOpen(false)}
            >
              Gallery
            </NavLink>
            <NavDropdown
              title="Activities"
              items={activitiesMenu}
              scrolled={isNavSolid}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              setMobileMenuOpen={setMobileMenuOpen}
            />
            <NavDropdown
              title="Prayer Wing"
              items={prayerMenu}
              scrolled={isNavSolid}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              setMobileMenuOpen={setMobileMenuOpen}
            />
            <NavLink
              href="/speaking-arrangements"
              scrolled={isNavSolid}
              pathname={pathname}
              onClick={() => setMobileMenuOpen(false)}
            >
              Speaking Arrangements
            </NavLink>
            <NavLink
              href="/#blog"
              scrolled={isNavSolid}
              pathname={pathname}
              onClick={() => setMobileMenuOpen(false)}
            >
              Blog
            </NavLink>
            <NavLink
              href="/christmas-story"
              scrolled={isNavSolid}
              pathname={pathname}
              onClick={() => setMobileMenuOpen(false)}
            >
              Christmas Story
            </NavLink>
          </div>

          {/* Right Socials + Gold Admin Cluster */}
          <div className={styles.navActions}>
            <div
              className={`${styles.socials} ${isNavSolid ? styles.socialsScrolled : styles.socialsTransparent}`}
            >
              <SocialIcon
                href="https://www.facebook.com/cocbhubaneswar/"
                scrolled={isNavSolid}
                title="Facebook"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3.81l.39-4h-4V7a1 1 0 0 1 1-1h3z" />
              </SocialIcon>
              <SocialIcon
                href="https://www.instagram.com/cocbbsr/"
                scrolled={isNavSolid}
                title="Instagram"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </SocialIcon>
              <SocialIcon
                href="https://www.youtube.com/channel/UCq_qjpp_LAIrSOS2b69Ka3w"
                scrolled={isNavSolid}
                title="YouTube"
              >
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" />
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
              </SocialIcon>
            </div>
            <Link
              href="/admin"
              data-christmas-snow-button="admin"
              className={`${styles.adminBtn} ${isNavSolid ? styles.adminBtnScrolled : styles.adminBtnTransparent}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Shield size={13} strokeWidth={2.4} aria-hidden="true" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

function SocialIcon({ href, children, scrolled, title }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={title}
      className={`${styles.socialIcon} ${scrolled ? styles.socialIconScrolled : styles.socialIconTransparent}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </a>
  )
}

function NavLink({ href, children, scrolled, pathname, onClick, isHomeItem }) {
  const normalized = pathname?.replace(/\/$/, '') || '/'
  const target = href?.replace(/\/$/, '') || '/'
  const isActive = isHomeItem ? normalized === '' || normalized === '/' : normalized === target
  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
    >
      <Link
        href={href}
        className={`${styles.navLink} ${scrolled ? styles.navLinkScrolled : styles.navLinkTransparent} ${isActive ? styles.active : ''}`}
        onClick={onClick}
      >
        {children}
      </Link>
    </motion.div>
  )
}

function NavDropdown({
  title,
  items,
  scrolled,
  openDropdown,
  setOpenDropdown,
  setMobileMenuOpen,
}) {
  const [isHovered, setIsHovered] = useState(false)
  const isMobileOpen = openDropdown === title

  const handleToggle = () => {
    if (typeof window !== 'undefined' && window.innerWidth > 1100) return
    setOpenDropdown(isMobileOpen ? null : title)
  }

  return (
    <div
      className={styles.dropdownContainer}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className={`${styles.dropdownToggle} ${scrolled ? styles.navLinkScrolled : styles.navLinkTransparent}`}
        onClick={handleToggle}
        whileHover={{ scale: 1.03, y: -1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      >
        <span>{title}</span>
        <ChevronDown
          size={12}
          strokeWidth={2.2}
          className={styles.dropdownChevron}
          style={{ transform: isMobileOpen || isHovered ? 'rotate(180deg)' : undefined }}
          aria-hidden="true"
        />
      </motion.div>

      <AnimatePresence>
        {(isHovered || isMobileOpen) && (
          <motion.div
            className={`${styles.dropdownMenu} ${!scrolled ? styles.dropdownMenuDark : ''} ${isMobileOpen ? styles.dropdownMenuOpen : ''}`}
            initial={{ opacity: 0, y: 12, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 8, x: '-50%' }}
            transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
          >
            <div className={styles.dropdownHoverBridge} />
            {items.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 + 0.04, type: 'spring', stiffness: 300, damping: 24 }}
              >
                <Link
                  href={item.href}
                  className={`${styles.dropdownItem} ${!scrolled ? styles.dropdownItemDark : ''}`}
                  onClick={() => {
                    setOpenDropdown(null)
                    if (setMobileMenuOpen) setMobileMenuOpen(false)
                  }}
                >
                  {item.name}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

