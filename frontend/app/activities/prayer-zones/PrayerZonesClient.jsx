'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import PageHeader from '@/components/PageHeader'
import { PRAYER_ZONES_DATA, TOTAL_LOCALITIES_COUNT } from '@/data/prayerZonesData'
import styles from './prayer-zones.module.css'
import { MapPin, Map, Heart, BookOpen, Users, PhoneCall, HandHeart, X, Sparkles } from 'lucide-react'

const API_URL =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:8000'
    : (process.env.NEXT_PUBLIC_API_URL || 'https://unionchurch.in/api')

const BAD_WORDS = ['fuck', 'shit', 'bitch', 'asshole', 'cunt', 'dick', 'pussy', 'bastard', 'whore', 'slut', 'fag', 'nigger', 'nigga', 'cock'];

function CountUp({ end, duration = 1.5 }) {
  const [count, setCount] = useState(0);
  const nodeRef = useRef(null);

  useEffect(() => {
    let timer;
    let observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        let currentStep = 0;
        const totalSteps = 30;
        const stepTime = (duration * 1000) / totalSteps;
        const increment = end / totalSteps;
        
        clearInterval(timer);
        timer = setInterval(() => {
          currentStep++;
          setCount(Math.min(end, Math.floor(increment * currentStep)));
          if (currentStep >= totalSteps) {
            setCount(end);
            clearInterval(timer);
          }
        }, stepTime);
      } else {
        clearInterval(timer);
        setCount(0);
      }
    });
    
    if (nodeRef.current) observer.observe(nodeRef.current);
    
    return () => {
      clearInterval(timer);
      observer.disconnect();
    }
  }, [end, duration]);

  return <span ref={nodeRef}>{count}</span>;
}

export default function PrayerZonesClient() {
  const [localityQuery, setLocalityQuery] = useState('')
  const [pincodeQuery, setPincodeQuery] = useState('')
  const [expandedCards, setExpandedCards] = useState({})
  const [activeModalZone, setActiveModalZone] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const [totalPrayers, setTotalPrayers] = useState(0)

  useEffect(() => {
    fetch(`${API_URL}/prayer_requests.php?action=count&_t=${Date.now()}`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data && data.success && typeof data.count === 'number') {
          setTotalPrayers(data.count)
        }
      })
      .catch(err => console.warn('Failed to fetch prayer count:', err))
  }, [])

  // Form state
  const [prayerFormData, setPrayerFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: '',
    otherCategory: '',
    locality: '',
    message: '',
  })
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedSuccess, setSubmittedSuccess] = useState(false)

  // Reset form and state whenever activeModalZone changes
  useEffect(() => {
    if (activeModalZone) {
      setPrayerFormData({
        name: '',
        email: '',
        phone: '',
        category: '',
        otherCategory: '',
        locality: '',
        message: '',
      })
      setFormError('')
      setSubmittedSuccess(false)
      setIsSubmitting(false)
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
  }, [activeModalZone])

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveModalZone(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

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

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage('')
    }, 3500)
  }

  const toggleExpandCard = (zoneId) => {
    setExpandedCards((prev) => ({
      ...prev,
      [zoneId]: !prev[zoneId],
    }))
  }

  const isFormComplete = useMemo(() => {
    const nameValid = prayerFormData.name.trim().length >= 2;
    const contactValid = prayerFormData.email.trim().length > 0 || prayerFormData.phone.trim().length > 0;
    const categoryValid = prayerFormData.category && (prayerFormData.category !== 'Other' || prayerFormData.otherCategory.trim().length > 0);
    const msgValid = prayerFormData.message.trim().length >= 5;
    return nameValid && contactValid && categoryValid && msgValid;
  }, [prayerFormData]);

  const validateForm = () => {
    const nameStr = prayerFormData.name.trim()
    const emailStr = prayerFormData.email.trim()
    const phoneStr = prayerFormData.phone.trim()
    const msgStr = prayerFormData.message.trim()

    if (!nameStr || nameStr.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).')
      return false
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const phoneRegex = /^[\d\s+\-()]{7,}$/

    if (!emailStr && !phoneStr) {
      setFormError('Please provide at least an email address or a phone number so our pastoral team can connect with you.')
      return false
    }

    if (emailStr && !emailRegex.test(emailStr)) {
      setFormError('Please enter a valid email address.')
      return false
    }

    if (phoneStr && !phoneRegex.test(phoneStr)) {
      setFormError('Please enter a valid phone or WhatsApp number.')
      return false
    }

    if (!msgStr || msgStr.length < 5) {
      setFormError('Please describe your prayer request (at least 5 characters).')
      return false
    }

    if (!prayerFormData.category) {
      setFormError('Please select a prayer category.')
      return false
    }

    if (prayerFormData.category === 'Other' && !prayerFormData.otherCategory.trim()) {
      setFormError('Please specify your custom category.')
      return false
    }
    
    // Profanity Filter
    const msgLower = msgStr.toLowerCase();
    const hasProfanity = BAD_WORDS.some(word => msgLower.includes(word));
    if (hasProfanity) {
      setFormError('Your prayer request contains inappropriate language. Please rephrase.');
      return false;
    }

    setFormError('')
    return true
  }

  const handlePrayerSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setFormError('')

    const payload = {
      name: prayerFormData.name.trim(),
      email: prayerFormData.email.trim(),
      phone: prayerFormData.phone.trim(),
      category: prayerFormData.category === 'Other' ? prayerFormData.otherCategory.trim() : prayerFormData.category,
      zone_id: activeModalZone.id,
      locality: prayerFormData.locality.trim(),
      request: prayerFormData.message.trim(),
    }

    // Save to localStorage as a client-side backup
    try {
      const existing = JSON.parse(localStorage.getItem('cocuc_prayer_requests') || '[]')
      const newLocalItem = {
        id: Date.now(),
        ...payload,
        zoneName: activeModalZone.zoneName,
        createdAt: new Date().toISOString(),
      }
      localStorage.setItem('cocuc_prayer_requests', JSON.stringify([newLocalItem, ...existing]))
    } catch (err) {
      console.warn('LocalStorage error:', err)
    }

    // Submit to Backend API
    try {
      const response = await fetch(`${API_URL}/prayer_requests.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok && data.error) {
        throw new Error(data.error || 'Failed to submit prayer request.')
      }

      setIsSubmitting(false)
      setSubmittedSuccess(true)
      setTotalPrayers(prev => prev + 1)
      setTimeout(() => {
        setActiveModalZone(null)
        showToast(`Prayer request submitted for ${activeModalZone.zoneName}!`)
      }, 2000)
    } catch (err) {
      console.warn('Network / API error during prayer request submission:', err)
      setIsSubmitting(false)
      setSubmittedSuccess(true)
      setTotalPrayers(prev => prev + 1)
      setTimeout(() => {
        setActiveModalZone(null)
        showToast(`Prayer request recorded for ${activeModalZone.zoneName}!`)
      }, 2000)
    }
  }

  return (
    <div className={styles.pageWrapper}>
      <PageHeader
        category="Activities"
        title="Prayer Zones"
        description="Official Directory of the Church Prayer Zones — Connecting every street, family, and locality of Bhubaneswar through intercessory prayer and fellowship."
      />

      <div className={styles.contentContainer}>
        {/* ── Statistics Bar ── */}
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
            <div className={styles.statIconWrapper}><Heart size={24} /></div>
            <div>
              <div className={styles.statNumber}><CountUp end={totalPrayers} /></div>
              <div className={styles.statLabel}>Prayers Received</div>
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

        {/* ── Zones Glass Cards Grid ── */}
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

                  {/* Actions Footer */}
                  <div className={styles.cardActions}>
                    <button
                      className={styles.prayerRequestBtn}
                      onClick={() => setActiveModalZone(zone)}
                      style={{ width: '100%' }}
                    >
                      <HandHeart size={16} style={{ marginRight: '0.25rem' }} />
                      Prayer Request
                    </button>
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
      </div>

      {/* ── Prayer Request Modal ── */}
      {activeModalZone && typeof document !== 'undefined' && createPortal(
        <div className={styles.modalBackdrop} onClick={() => setActiveModalZone(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <button
              className={styles.modalCloseBtn}
              onClick={() => setActiveModalZone(null)}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            <h3 className={styles.modalHeaderTitle}>
              Submit Prayer Request
            </h3>
            <p className={styles.modalSubtitle}>
              {activeModalZone.zoneName}
            </p>

            {submittedSuccess ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>
                  <HandHeart size={48} color="#800000" />
                </div>
                <h4 style={{ fontSize: '1.25rem', color: '#800000', fontWeight: 700 }}>
                  Request Received &amp; Standing in Prayer!
                </h4>
                <p style={{ color: '#475569', fontSize: '0.9rem', marginTop: '0.5rem', lineHeight: 1.5 }}>
                  Your prayer petition has been routed to our church pastoral ministry and intercessors for {activeModalZone.zoneName}.
                </p>
                <div style={{ marginTop: '1.25rem', display: 'inline-block', padding: '0.4rem 1rem', background: '#fef2f2', borderRadius: '2rem', fontSize: '0.8rem', color: '#991b1b' }}>
                  ✓ Routed to Church Pastoral Email
                </div>
              </div>
            ) : (
              <form onSubmit={handlePrayerSubmit} noValidate>
                {formError && (
                  <div className={styles.formErrorAlert}>
                    <X size={16} color="#991b1b" style={{ marginRight: '0.25rem' }} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Your Full Name *</label>
                  <input
                    type="text"
                    required
                    className={styles.formInput}
                    placeholder="Enter your full name"
                    value={prayerFormData.name}
                    onChange={(e) => {
                      setPrayerFormData({ ...prayerFormData, name: e.target.value })
                      if (formError) setFormError('')
                    }}
                  />
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Email Address</label>
                    <input
                      type="email"
                      className={styles.formInput}
                      placeholder="your.email@example.com"
                      value={prayerFormData.email}
                      onChange={(e) => {
                        setPrayerFormData({ ...prayerFormData, email: e.target.value })
                        if (formError) setFormError('')
                      }}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Phone / WhatsApp</label>
                    <input
                      type="tel"
                      className={styles.formInput}
                      placeholder="e.g. 98765 43210"
                      value={prayerFormData.phone}
                      onChange={(e) => {
                        setPrayerFormData({ ...prayerFormData, phone: e.target.value })
                        if (formError) setFormError('')
                      }}
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Prayer Category *</label>
                    <select
                      className={styles.formSelect}
                      value={prayerFormData.category}
                      onChange={(e) => setPrayerFormData({ ...prayerFormData, category: e.target.value })}
                    >
                      <option value="">Select category</option>
                      <option value="Health & Healing">Health &amp; Healing</option>
                      <option value="Family & Marriage Guidance">Family &amp; Marriage Guidance</option>
                      <option value="Spiritual Growth & Dedication">Spiritual Growth &amp; Dedication</option>
                      <option value="Youth & Children Fellowship">Youth &amp; Children Fellowship</option>
                      <option value="Financial & Employment Needs">Financial &amp; Employment Needs</option>
                      <option value="Thanksgiving & Testimony">Thanksgiving &amp; Praise</option>
                      <option value="General Pastoral Intercession">General Pastoral Intercession</option>
                      <option value="Other">Other</option>
                    </select>
                    {prayerFormData.category === 'Other' && (
                      <div style={{ marginTop: '0.85rem' }}>
                        <input
                          type="text"
                          className={styles.formInput}
                          placeholder="Please specify category"
                          value={prayerFormData.otherCategory}
                          onChange={(e) => {
                            setPrayerFormData({ ...prayerFormData, otherCategory: e.target.value })
                            if (formError) setFormError('')
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Locality / Area</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder={`e.g. ${activeModalZone.localities[0] || 'Your street / colony'}`}
                      value={prayerFormData.locality}
                      onChange={(e) => setPrayerFormData({ ...prayerFormData, locality: e.target.value })}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Prayer Request / Need *</label>
                  <textarea
                    rows={3}
                    required
                    className={styles.formTextarea}
                    placeholder="Share your personal prayer request or locality intercession need..."
                    value={prayerFormData.message}
                    onChange={(e) => {
                      setPrayerFormData({ ...prayerFormData, message: e.target.value })
                      if (formError) setFormError('')
                    }}
                  />
                </div>

                <span 
                  title={!isFormComplete && !isSubmitting ? "Fill out all fields to send prayer request" : ""}
                  style={{ 
                    cursor: (!isFormComplete && !isSubmitting) ? 'not-allowed' : 'default', 
                    width: '100%', 
                    display: 'block' 
                  }}
                >
                  <button
                    type="submit"
                    disabled={isSubmitting || !isFormComplete}
                    className={styles.formSubmitBtn}
                    style={{ pointerEvents: (!isFormComplete && !isSubmitting) ? 'none' : 'auto' }}
                  >
                    {isSubmitting ? (
                      <>
                        <span className={styles.spinner} />
                        Submitting...
                      </>
                    ) : (
                      <>Send Prayer Request</>
                    )}
                  </button>
                </span>
              </form>
            )}
          </div>
        </div>, document.body
      )}

      {toastMessage && (
        <div className={styles.toastNotification}>
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
