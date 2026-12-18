'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import { PRAYER_ZONES_DATA, TOTAL_LOCALITIES_COUNT } from '@/data/prayerZonesData'
import styles from './prayer-zones.module.css'
import { MapPin, Map, Calendar, BookOpen, Users, PhoneCall, Heart, ArrowRight } from 'lucide-react'

function CountUp({ end, duration = 1.5 }) {
  const [count, setCount] = useState(0)
  const nodeRef = useRef(null)

  useEffect(() => {
    let timer
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        let currentStep = 0
        const totalSteps = 30
        const stepTime = (duration * 1000) / totalSteps
        const increment = end / totalSteps

        clearInterval(timer)
        timer = setInterval(() => {
          currentStep++
          setCount(Math.min(end, Math.floor(increment * currentStep)))
          if (currentStep >= totalSteps) {
            setCount(end)
            clearInterval(timer)
          }
        }, stepTime)
      } else {
        clearInterval(timer)
        setCount(0)
      }
    })

    if (nodeRef.current) observer.observe(nodeRef.current)

    return () => {
      clearInterval(timer)
      observer.disconnect()
    }
  }, [end, duration])

  return <span ref={nodeRef}>{count}</span>
}

export default function PrayerZonesClient({ showHeader = true, showCentralLink = true }) {
  const [localityQuery, setLocalityQuery] = useState('')
  const [pincodeQuery, setPincodeQuery] = useState('')
  const [expandedCards, setExpandedCards] = useState({})

  // Filtered dataset based on search
  const filteredZones = useMemo(() => {
    const locQ = localityQuery.trim().toLowerCase()
    const pinQ = pincodeQuery.trim().toLowerCase()

    return PRAYER_ZONES_DATA.filter((zone) => {
      let locMatch = true
      if (locQ) {
        const titleMatch = zone.zoneName.toLowerCase().includes(locQ)
        const shortMatch = zone.shortName.toLowerCase().includes(locQ)
        const localityMatch = zone.localities.some((loc) => loc.toLowerCase().includes(locQ))
        const coordinatorMatch = (zone.coordinators || []).some(
          (c) => c.name.toLowerCase().includes(locQ) || (c.phone && c.phone.includes(locQ))
        )
        locMatch = titleMatch || shortMatch || localityMatch || coordinatorMatch
      }

      let pinMatch = true
      if (pinQ) {
        pinMatch = (zone.pincodes || [zone.pincode]).some((p) => p.toLowerCase().includes(pinQ))
      }

      return locMatch && pinMatch
    })
  }, [localityQuery, pincodeQuery])

  const toggleExpandCard = (zoneId) => {
    setExpandedCards((prev) => ({
      ...prev,
      [zoneId]: !prev[zoneId],
    }))
  }

  return (
    <div className={styles.pageWrapper}>
      {showHeader && (
        <PageHeader
          category="Activities"
          title="Prayer Zones"
          description="Official Directory of the Church Prayer Zones — Connecting every street, family, and locality of Bhubaneswar through Thursday cottage fellowship."
        />
      )}

      <div className={styles.contentContainer}>
        {/* ── Directory Statistics Bar ── */}
        <div className={styles.statsGlassBar}>
          <div className={styles.statCard}>
            <div className={styles.statIconWrapper}><MapPin size={24} /></div>
            <div>
              <div className={styles.statNumber}><CountUp end={16} /></div>
              <div className={styles.statLabel}>Official Zones</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrapper}><Map size={24} /></div>
            <div>
              <div className={styles.statNumber}><CountUp end={TOTAL_LOCALITIES_COUNT} />+</div>
              <div className={styles.statLabel}>Localities Mapped</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrapper}><Calendar size={24} /></div>
            <div>
              <div className={styles.statNumber} style={{ fontSize: '1.25rem' }}>Every Thu</div>
              <div className={styles.statLabel}>Cottage Fellowship</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrapper}><BookOpen size={24} /></div>
            <div>
              <div className={styles.statNumber} style={{ fontSize: '1.25rem' }}>Bhubaneswar</div>
              <div className={styles.statLabel}>Church Directory</div>
            </div>
          </div>
        </div>

        {/* ── Control Header: Sticky Search ── */}
        <div className={styles.controlHeader}>
          <div className={styles.searchBoxesContainer}>
            <div className={styles.searchBoxWrapper}>
              <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search Area / Locality..."
                value={localityQuery}
                onChange={(e) => setLocalityQuery(e.target.value)}
              />
              {localityQuery && (
                <button className={styles.clearSearchBtn} onClick={() => setLocalityQuery('')} aria-label="Clear">✕</button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#94a3b8', fontSize: '0.9rem' }}>
              OR
            </div>

            <div className={styles.searchBoxWrapper}>
              <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search PIN Code..."
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value)}
              />
              {pincodeQuery && (
                <button className={styles.clearSearchBtn} onClick={() => setPincodeQuery('')} aria-label="Clear">✕</button>
              )}
            </div>
          </div>
        </div>

        {/* ── Results Summary Header ── */}
        <div className={styles.resultsSummary}>
          <div className={styles.resultsCount}>
            Showing <span className={styles.resultsHighlight}>{filteredZones.length}</span> of {PRAYER_ZONES_DATA.length} Prayer Zones
            {(localityQuery || pincodeQuery) && (
              <span> matching filters</span>
            )}
          </div>
        </div>

        {/* ── Zones Directory Cards Grid (Cottage Fellowship & Coordinators) ── */}
        {filteredZones.length > 0 ? (
          <div className={styles.zonesGrid}>
            {filteredZones.map((zone) => {
              const isExpanded = expandedCards[zone.id]
              const maxInitialChips = 8
              const displayedLocalities = isExpanded
                ? zone.localities
                : zone.localities.slice(0, maxInitialChips)
              const hasMore = zone.localities.length > maxInitialChips

              return (
                <div key={zone.id} className={styles.zoneCard}>
                  <div>
                    <h3 className={styles.zoneTitle}>{zone.zoneName}</h3>

                    {/* Coordinators Section */}
                    {zone.coordinators && zone.coordinators.length > 0 && (
                      <div className={styles.coordinatorsSection}>
                        <div className={styles.coordinatorsTitle}>
                          <Users size={14} style={{ marginRight: '0.25rem' }} />
                          <span>Prayer Coordinators</span>
                        </div>
                        {zone.coordinators.map((coord, cIdx) => (
                          <div key={cIdx} className={styles.coordinatorItem}>
                            <span className={styles.coordinatorName}>{coord.name}</span>
                            {coord.phone ? (
                              <a
                                href={`tel:${coord.phone.split('/')[0].replace(/\s+/g, '')}`}
                                className={styles.coordinatorPhone}
                                title="Call Coordinator"
                              >
                                <PhoneCall size={12} style={{ marginRight: '0.15rem' }} />
                                <span>{coord.phone}</span>
                              </a>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Localities Section */}
                    <div className={styles.localitiesSection}>
                      <div className={styles.localitiesHeader}>
                        <span className={styles.localitiesTitle}>
                          Covered Areas
                        </span>
                      </div>

                      <div className={styles.localityTagList}>
                        {displayedLocalities.map((loc, idx) => {
                          const isMatch =
                            localityQuery.trim().length > 0 &&
                            loc.toLowerCase().includes(localityQuery.trim().toLowerCase())
                          return (
                            <span
                              key={idx}
                              className={`${styles.localityChip} ${isMatch ? styles.localityHighlight : ''}`}
                            >
                              {loc}
                            </span>
                          )
                        })}
                      </div>

                      {hasMore && (
                        <button
                          className={styles.toggleMoreBtn}
                          onClick={() => toggleExpandCard(zone.id)}
                        >
                          {isExpanded ? (
                            <>Collapse areas ▲</>
                          ) : (
                            <>Show all {zone.localities.length} areas (+{zone.localities.length - maxInitialChips} more) ▼</>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className={styles.noResultsCard}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
            <div className={styles.noResultsTitle}>No Prayer Zones Found</div>
            <p>We couldn&apos;t find any postal zone or locality matching your search.</p>
            <button
              className={styles.resetBtn}
              onClick={() => {
                setLocalityQuery('')
                setPincodeQuery('')
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Single Central Prayer Request CTA on standalone directory pages */}
        {showCentralLink && (
          <div
            style={{
              marginTop: '3rem',
              padding: '2rem',
              borderRadius: '1.5rem',
              background: 'linear-gradient(135deg, #fff5f5 0%, #ffffff 100%)',
              border: '1px solid rgba(128, 0, 0, 0.14)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.25rem',
              boxShadow: '0 10px 25px rgba(128, 0, 0, 0.06)',
            }}
          >
            <div style={{ maxWidth: '640px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#800000', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
                <Heart size={15} /> Central Prayer Ministry
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>
                Have a Personal or Family Prayer Request?
              </h3>
              <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
                All church prayer petitions are received through our single central Prayer Request form and lifted up by our Pastoral Team and Prayer Wing.
              </p>
            </div>
            <Link
              href="/prayer#prayer-request"
              className={styles.prayerRequestBtn}
              style={{ textDecoration: 'none', padding: '0.85rem 1.5rem', whiteSpace: 'nowrap' }}
            >
              <Heart size={16} />
              <span>Submit Prayer Request</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
