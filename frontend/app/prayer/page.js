'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart,
  Users,
  Calendar,
  Clock,
  Video,
  Send,
  Sparkles,
  MapPin,
  ExternalLink,
  ChevronRight,
  Shield,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import PrayerZonesClient from '@/app/activities/prayer-zones/PrayerZonesClient'
import styles from './prayer-wing.module.css'

const API_URL =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:8000'
    : (process.env.NEXT_PUBLIC_API_URL || 'https://unionchurch.in/api')

const BAD_WORDS = ['fuck', 'shit', 'bitch', 'asshole', 'cunt', 'dick', 'pussy', 'bastard', 'whore', 'slut', 'fag', 'nigger', 'nigga', 'cock']

// 1. Prayer Committee Members (Authoritative List from PDF)
const COMMITTEE_MEMBERS = [
  { id: 1, name: 'Rev. Satish Kumar Pani', role: 'Convenor', category: 'convenor' },
  { id: 2, name: 'Rev. Dr. Ayub Chhinchani', role: 'Co-Convenor', category: 'convenor' },
  { id: 3, name: 'Rev. Songram K Singh', role: 'Co-Convenor', category: 'convenor' },
  { id: 4, name: 'Er. Michael Rajesh Behera', role: 'Secy.', category: 'secretary' },
  { id: 5, name: 'Evg. Ranjit Singh', role: 'Member', category: 'member' },
  { id: 6, name: 'Mr. Amon Nag', role: 'Member', category: 'member' },
  { id: 7, name: 'Mr. Bipra Charan Digal', role: 'Member', category: 'member' },
  { id: 8, name: 'Mr. Braja Kishore Das', role: 'Member', category: 'member' },
  { id: 9, name: 'Mr. Ajit Mohapatra', role: 'Member', category: 'member' },
  { id: 10, name: 'Mr. Jalen Bardhan', role: 'Member', category: 'member' },
  { id: 11, name: 'Mr. B R Sen', role: 'Member', category: 'member' },
  { id: 12, name: 'Mr. Debaranjan Pani', role: 'Member', category: 'member' },
  { id: 13, name: 'Mr. Joachim Manas Ranjan', role: 'Member', category: 'member' },
  { id: 14, name: 'Mr. Samuel Pradhan', role: 'Member', category: 'member' },
  { id: 15, name: 'Mrs. Reena Pradhan', role: 'Member', category: 'member' },
  { id: 16, name: 'Mrs. Pratima Tandi', role: 'Member', category: 'member' },
  { id: 17, name: 'Mrs. Dhira Rani Supakar', role: 'Member', category: 'member' },
  { id: 18, name: 'Mrs. Nilima Nayak', role: 'Member', category: 'member' },
]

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

export default function PrayerWingPage() {
  const [activeTab, setActiveTab] = useState('all')
  const [livePrayerCount, setLivePrayerCount] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [formError, setFormError] = useState('')
  const [toastMessage, setToastMessage] = useState('')

  // Centralised Prayer Request Form State (One Central Form for All Prayer Wings)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'General Intercession',
    otherCategory: '',
    request: ''
  })

  // Fetch Live Prayer Counts from Backend
  useEffect(() => {
    fetch(`${API_URL}/prayer_requests.php?action=count`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success && typeof data.count === 'number') {
          setLivePrayerCount(data.count)
        }
      })
      .catch((err) => console.warn('Could not fetch live prayer count:', err))
  }, [])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4000)
  }

  const handlePrayerSubmit = async (e) => {
    e.preventDefault()

    const nameStr = formData.name.trim()
    const emailStr = formData.email.trim()
    const phoneStr = formData.phone.trim()
    const reqStr = formData.request.trim()

    if (!nameStr || nameStr.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).')
      return
    }

    if (!emailStr && !phoneStr) {
      setFormError('Please provide either an email or phone number for our pastoral team.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const phoneRegex = /^[\d\s+\-()]{7,}$/

    if (emailStr && !emailRegex.test(emailStr)) {
      setFormError('Please enter a valid email address.')
      return
    }

    if (phoneStr && !phoneRegex.test(phoneStr)) {
      setFormError('Please enter a valid phone or WhatsApp number.')
      return
    }

    if (formData.category === 'Other' && !formData.otherCategory.trim()) {
      setFormError('Please specify your custom prayer category.')
      return
    }

    if (!reqStr || reqStr.length < 5) {
      setFormError('Please describe your prayer request (at least 5 characters).')
      return
    }

    const msgLower = reqStr.toLowerCase()
    if (BAD_WORDS.some((word) => msgLower.includes(word))) {
      setFormError('Your prayer request contains inappropriate language. Please rephrase.')
      return
    }

    setIsSubmitting(true)
    setFormError('')

    const resolvedCategory =
      formData.category === 'Other'
        ? formData.otherCategory.trim()
        : formData.category

    const payload = {
      name: nameStr,
      email: emailStr,
      phone: phoneStr,
      category: resolvedCategory,
      locality: 'Central Prayer Wing',
      request: reqStr,
    }

    try {
      const existing = JSON.parse(localStorage.getItem('cocuc_prayer_requests') || '[]')
      localStorage.setItem(
        'cocuc_prayer_requests',
        JSON.stringify([{ id: Date.now(), ...payload, createdAt: new Date().toISOString() }, ...existing])
      )
    } catch (storageErr) {
      console.warn('LocalStorage backup error:', storageErr)
    }

    try {
      const res = await fetch(`${API_URL}/prayer_requests.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok && data.error) {
        throw new Error(data.error)
      }

      setIsSubmitting(false)
      setSubmitSuccess(true)
      setLivePrayerCount((prev) => prev + 1)
      setFormData({
        name: '',
        email: '',
        phone: '',
        category: 'General Intercession',
        otherCategory: '',
        request: ''
      })

      showToast('Your prayer request has been received. Our pastors are interceding for you!')
      setTimeout(() => setSubmitSuccess(false), 5000)
    } catch (err) {
      console.warn('Submission issue (fallback stored locally):', err)
      setIsSubmitting(false)
      setSubmitSuccess(true)
      setLivePrayerCount((prev) => prev + 1)
      setFormData({
        name: '',
        email: '',
        phone: '',
        category: 'General Intercession',
        otherCategory: '',
        request: ''
      })
      showToast('Prayer petition received into our intercessory ministry!')
      setTimeout(() => setSubmitSuccess(false), 5000)
    }
  }

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className={styles.pageWrapper}>
      {/* ── Top Hero / Overview Banner ── */}
      <section className={styles.heroBanner}>
        <div className={styles.heroGlow} />
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className={styles.heroBadge}>
              <Sparkles size={16} /> Intercessory Ministry of Union Church
            </div>
            <h1 className={styles.heroTitle}>Prayer Wing</h1>
            <p className={styles.heroSubtitle}>
              &ldquo;The earnest prayer of a righteous person has great power and produces wonderful results.&rdquo; &mdash; James 5:16
              <br />
              Standing together in faith, continuous fellowship, and pastoral intercession across Bhubaneswar.
            </p>

            <div className={styles.heroActions}>
              <button
                className={styles.btnPrayerRequest}
                onClick={() => scrollToSection('prayer-request')}
              >
                <Heart size={18} fill="#2b0000" /> Submit Prayer Request
              </button>
              <button
                className={styles.btnSecondaryAction}
                onClick={() => scrollToSection('committee')}
              >
                <Users size={18} /> Prayer Committee
              </button>
              <button
                className={styles.btnSecondaryAction}
                onClick={() => scrollToSection('thursday-cottage')}
              >
                <MapPin size={18} /> 16 Prayer Zones
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Live Prayer Counter Glass Bar ── */}
      <div className={styles.statsGlassBar}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <Heart size={26} />
          </div>
          <div>
            <div className={styles.statNumber}>
              <CountUp end={livePrayerCount} />
            </div>
            <div className={styles.statLabel}>Live Prayers Received</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <MapPin size={26} />
          </div>
          <div>
            <div className={styles.statNumber}>16</div>
            <div className={styles.statLabel}>Cottage Prayer Zones</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <Users size={26} />
          </div>
          <div>
            <div className={styles.statNumber}>18</div>
            <div className={styles.statLabel}>Committee Members</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <Video size={26} />
          </div>
          <div>
            <div className={styles.statNumber} style={{ fontSize: '1.4rem' }}>Fri &amp; Sat</div>
            <div className={styles.statLabel}>Evening Zoom Prayer</div>
          </div>
        </div>
      </div>

      {/* ── Sticky Sub-Navigation Bar ── */}
      <nav className={styles.subNavBar} aria-label="Prayer Wing Sections">
        <ul className={styles.navPillList}>
          <li>
            <button
              className={`${styles.navPill} ${activeTab === 'request' ? styles.navPillActive : ''}`}
              onClick={() => { setActiveTab('request'); scrollToSection('prayer-request'); }}
            >
              <Heart size={16} /> Prayer Request Form
            </button>
          </li>
          <li>
            <button
              className={`${styles.navPill} ${activeTab === 'committee' ? styles.navPillActive : ''}`}
              onClick={() => { setActiveTab('committee'); scrollToSection('committee'); }}
            >
              <Users size={16} /> Prayer Committee
            </button>
          </li>
          <li>
            <button
              className={`${styles.navPill} ${activeTab === 'monday' ? styles.navPillActive : ''}`}
              onClick={() => { setActiveTab('monday'); scrollToSection('monday-wing'); }}
            >
              <Calendar size={16} /> Monday Prayer Wing
            </button>
          </li>
          <li>
            <button
              className={`${styles.navPill} ${activeTab === 'thursday' ? styles.navPillActive : ''}`}
              onClick={() => { setActiveTab('thursday'); scrollToSection('thursday-cottage'); }}
            >
              <MapPin size={16} /> Thursday Cottage Zones
            </button>
          </li>
          <li>
            <button
              className={`${styles.navPill} ${activeTab === 'zoom' ? styles.navPillActive : ''}`}
              onClick={() => { setActiveTab('zoom'); scrollToSection('evening-zoom'); }}
            >
              <Video size={16} /> Evening Zoom Prayer
            </button>
          </li>
          <li>
            <button
              className={`${styles.navPill} ${activeTab === 'quarterly' ? styles.navPillActive : ''}`}
              onClick={() => { setActiveTab('quarterly'); scrollToSection('quarterly-prayer'); }}
            >
              <Clock size={16} /> Quarterly Prayer Week
            </button>
          </li>
        </ul>
      </nav>

      {/* ── Centralised Prayer Request Section (Note 1: Centralised option, No Locality, Live Count) ── */}
      <section id="prayer-request" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Centralised Prayer Ministry</span>
          <h2 className={styles.sectionTitle}>Share Your Prayer Request</h2>
          <p className={styles.sectionDesc}>
            Every request submitted here is held in confidence and actively interceded for by our Pastoral team,
            Prayer Committee, and during our weekly gatherings.
          </p>
        </div>

        <div className={styles.centralRequestBox}>
          {submitSuccess && (
            <div className={styles.formSuccess}>
              <CheckCircle2 size={24} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }} />
              <strong>Thank You!</strong> Your prayer petition has been received and added to our church intercessory list.
            </div>
          )}

          {formError && (
            <div className={styles.formError}>
              <AlertCircle size={20} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }} />
              {formError}
            </div>
          )}

          <form onSubmit={handlePrayerSubmit}>
            <div className={styles.requestFormGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  className={styles.formInput}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Email Address</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  className={styles.formInput}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Phone / WhatsApp</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  className={styles.formInput}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Prayer Category *</label>
                <select
                  className={styles.formSelect}
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="General Intercession">General Intercession</option>
                  <option value="Health & Healing">Health &amp; Healing</option>
                  <option value="Family & Guidance">Family &amp; Marriage Guidance</option>
                  <option value="Youth & Education">Youth, Exams &amp; Education</option>
                  <option value="Employment & Provision">Employment &amp; Financial Needs</option>
                  <option value="Spiritual Renewal">Spiritual Renewal &amp; Dedication</option>
                  <option value="Thanksgiving & Praise">Thanksgiving &amp; Praise</option>
                  <option value="Monday Prayer Intercession">Monday Prayer Meet Need</option>
                  <option value="Thursday Cottage Zone Intercession">Thursday Cottage Zone Intercession</option>
                  <option value="Evening Zoom Intercession">Evening Zoom Prayer Focus</option>
                  <option value="Other">Other Personal Petition</option>
                </select>
                {formData.category === 'Other' && (
                  <input
                    type="text"
                    placeholder="Please specify your category"
                    className={styles.formInput}
                    style={{ marginTop: '0.75rem' }}
                    value={formData.otherCategory}
                    onChange={(e) => setFormData({ ...formData, otherCategory: e.target.value })}
                  />
                )}
              </div>

              <div className={styles.formGroupFull}>
                <label className={styles.formLabel}>Prayer Petition / Description *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Please write your intercessory need or thanksgiving in detail..."
                  className={styles.formTextarea}
                  value={formData.request}
                  onChange={(e) => setFormData({ ...formData, request: e.target.value })}
                />
              </div>
            </div>

            <div style={{ marginTop: '1.75rem', textAlign: 'right' }}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={styles.btnPrayerRequest}
                style={{ width: 'auto', minWidth: '220px', justifyContent: 'center' }}
              >
                {isSubmitting ? (
                  <>Submitting...</>
                ) : (
                  <>
                    <Send size={18} /> Submit to Prayer Wing
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ── Section 1: Prayer Committee Members ── */}
      <section id="committee" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Leadership &amp; Ministry</span>
          <h2 className={styles.sectionTitle}>1. Prayer Committee Members</h2>
          <p className={styles.sectionDesc}>
            Dedicated spiritual leaders and servants of God who carry the congregation in steadfast prayer,
            coordinating prayer wings, cottage fellowships, and pastoral intercession.
          </p>
        </div>

        <div className={styles.committeeGrid}>
          {COMMITTEE_MEMBERS.map((member) => {
            const initials = member.name
              .replace(/Rev\.|Dr\.|Er\.|Evg\.|Mr\.|Mrs\./g, '')
              .trim()
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')

            return (
              <motion.div
                key={member.id}
                className={styles.memberCard}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 350, damping: 20 }}
              >
                <div className={styles.memberAvatar}>{initials || 'P'}</div>
                <div className={styles.memberInfo}>
                  <div className={styles.memberName}>{member.name}</div>
                  <span
                    className={`${styles.memberRoleBadge} ${
                      member.category === 'convenor'
                        ? styles.badgeConvenor
                        : member.category === 'secretary'
                        ? styles.badgeSecretary
                        : styles.badgeMember
                    }`}
                  >
                    {member.role}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* ── Section 2: Monday Prayer Wing ── */}
      <section id="monday-wing" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Weekly Anchorage</span>
          <h2 className={styles.sectionTitle}>2. Monday Prayer Wing</h2>
          <p className={styles.sectionDesc}>
            Monday Prayer Meet: Starting Our Week in His Presence. There is no better way to anchor our week than
            coming together as a family in prayer.
          </p>
        </div>

        <div className={styles.mondayHighlightCard}>
          <div>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--color-text)' }}>
              Gathering Details
            </h3>
            <p style={{ lineHeight: '1.7', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              The Church conducts a weekly prayer meeting every Monday at 7 PM. The time is spent in Worship through
              songs, meditation, and prayer. It is conducted by the Pastors, Evangelists &amp; deacons. It is a wonderful
              time when we sit at the feet of the Lord in the Presence of other fellow believers and pray to our Father in Heaven.
            </p>
            <p style={{ lineHeight: '1.7', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              <em>&ldquo;Unless a Church prays, we cannot see lives being changed; we cannot fulfill the Great Commission which the Lord has given to His people. Do come and join us as we pray in faith on various issues.&rdquo;</em>
            </p>

            <div className={styles.scriptureQuoteCard}>
              &ldquo;Again, truly I tell you that if two of you on earth agree about anything they ask for, it will be done for them by my Father in heaven.&rdquo; &mdash; <strong>Matthew 18:19</strong>
              <br />
              &ldquo;Devote yourselves to prayer, being watchful and thankful.&rdquo; &mdash; <strong>Colossians 4:2</strong>
            </div>

            <div style={{ marginTop: '1.75rem' }}>
              <Link href="/prayer/monday-prayer" className={styles.btnSecondaryAction} style={{ color: 'var(--color-text)', borderColor: 'rgba(128,0,0,0.2)' }}>
                View Full Monday Schedule <ChevronRight size={16} />
              </Link>
            </div>
          </div>

          <div className={styles.infoPillBox}>
            <div className={styles.infoPillItem}>
              <Clock className={styles.infoPillIcon} size={22} />
              <div>
                <strong>Day &amp; Time</strong>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>Every Monday | 7:00 PM – 8:00 PM</div>
              </div>
            </div>

            <div className={styles.infoPillItem}>
              <MapPin className={styles.infoPillIcon} size={22} />
              <div>
                <strong>In-Person Venue</strong>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>Ground Floor Amenity Hall, Union Church</div>
              </div>
            </div>

            <div className={styles.infoPillItem}>
              <Video className={styles.infoPillIcon} size={22} />
              <div>
                <strong>Online Platform (Zoom)</strong>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                  Meeting ID: <strong>218 382 5185</strong><br />
                  Passcode: <strong>123456</strong>
                </div>
              </div>
            </div>

            <a
              href="https://zoom.us/join"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnPrayerRequest}
              style={{ textAlign: 'center', justifyContent: 'center', marginTop: '0.5rem' }}
            >
              <Video size={18} /> Join Monday Zoom Meeting
            </a>
          </div>
        </div>
      </section>

      {/* ── Section 3: Thursday Cottage Prayer Zones (Imported from Activities & Prayer Requests Logic) ── */}
      <section id="thursday-cottage" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Citywide Fellowship &amp; Care</span>
          <h2 className={styles.sectionTitle}>3. Thursday Cottage Prayer Zones</h2>
          <p className={styles.sectionDesc}>
            Gather in Fellowship, Grow in Faith. Our Cottage Prayer meetings take place every single Thursday throughout
            the year across 16 zones in Bhubaneswar with rotating hospitality and local intercession.
          </p>
        </div>

        {/* Embedded 16 Prayer Zones Directory (Prayer requests handled centrally above) */}
        <div style={{ marginTop: '2rem' }}>
          <PrayerZonesClient showHeader={false} showCentralLink={false} />
        </div>
      </section>

      {/* ── Section 4: Evening Zoom Prayer ── */}
      <section id="evening-zoom" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Virtual Sanctuary</span>
          <h2 className={styles.sectionTitle}>4. Evening Zoom Prayer</h2>
          <p className={styles.sectionDesc}>
            Every Friday &amp; Saturday | 07:00 PM – 08:00 PM IST. Passionately interceding for submitted prayer requests,
            healing of the sick, and comfort for our elders.
          </p>
        </div>

        <div className={styles.zoomPrayerGrid}>
          {/* Card 1: Schedule & Access */}
          <div className={styles.zoomDetailsCard}>
            <div>
              <div className={styles.zoomMeetingBadge}>
                <Video size={16} /> Zoom Only Meeting
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--color-text)' }}>
                Weekly Schedule &amp; Credentials
              </h3>
              <p style={{ color: 'var(--color-text-muted)', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                Join believers across the city and beyond for focused intercessory prayer and spiritual fellowship from the comfort of your home.
              </p>

              <div className={styles.infoPillBox} style={{ background: 'transparent', padding: '0', border: 'none' }}>
                <div className={styles.infoPillItem}>
                  <Calendar className={styles.infoPillIcon} size={20} />
                  <div>
                    <strong>Days:</strong> Every Friday &amp; Saturday
                  </div>
                </div>
                <div className={styles.infoPillItem}>
                  <Clock className={styles.infoPillIcon} size={20} />
                  <div>
                    <strong>Time:</strong> 07:00 PM – 08:00 PM IST
                  </div>
                </div>
                <div className={styles.infoPillItem}>
                  <Video className={styles.infoPillIcon} size={20} />
                  <div>
                    <strong>Zoom ID:</strong> 218 382 5185 &nbsp;|&nbsp; <strong>Passcode:</strong> 12345
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <a
                href="https://zoom.us/join"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.btnPrayerRequest}
                style={{ display: 'inline-flex', width: '100%', justifyContent: 'center' }}
              >
                <Video size={18} /> Join Evening Zoom Prayer
              </a>
            </div>
          </div>

          {/* Card 2: 5-Part Session Structure */}
          <div className={styles.zoomDetailsCard}>
            <div>
              <span className={styles.sectionTag} style={{ marginBottom: '1rem' }}>Order of Service</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--color-text)' }}>
                Structured 1-Hour Intercession
              </h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                Every session is structured to maximize our time in fellowship and intercession:
              </p>

              <ul className={styles.sessionTimeline}>
                <li className={styles.sessionItem}>
                  <span className={styles.sessionTime}>5 Mins</span>
                  <span className={styles.sessionDesc}>Welcome &amp; Opening Prayer</span>
                </li>
                <li className={styles.sessionItem}>
                  <span className={styles.sessionTime}>10 Mins</span>
                  <span className={styles.sessionDesc}>Worship / Singing</span>
                </li>
                <li className={styles.sessionItem}>
                  <span className={styles.sessionTime}>15 Mins</span>
                  <span className={styles.sessionDesc}>Devotional Talk</span>
                </li>
                <li className={styles.sessionItem}>
                  <span className={styles.sessionTime}>25 Mins</span>
                  <span className={styles.sessionDesc}>Prayer &amp; Congregational Intercession</span>
                </li>
                <li className={styles.sessionItem}>
                  <span className={styles.sessionTime}>5 Mins</span>
                  <span className={styles.sessionDesc}>The Lord&rsquo;s Prayer &amp; Benediction</span>
                </li>
              </ul>
            </div>

            <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(128,0,0,0.1)' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                Need urgent prayer during the week?
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.88rem', fontWeight: 600 }}>
                <a href="tel:7656852269" style={{ color: '#800000', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Phone size={14} /> 7656852269
                </a>
                <span style={{ opacity: 0.4 }}>|</span>
                <a href="mailto:Pastors@unionchurch.in" style={{ color: '#800000', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Mail size={14} /> Pastors@unionchurch.in
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section: Quarterly Prayer Week ── */}
      <section id="quarterly-prayer" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTag}>Quarterly Consecration</span>
          <h2 className={styles.sectionTitle}>Quarterly Prayer Week: Lifting Our Hearts in Unity</h2>
          <p className={styles.sectionDesc}>
            Takes place every first week of a new quarter. Each evening, we direct our hearts toward specific mission fields,
            communities, and generations, interceding for transformation, protection, and spiritual growth.
          </p>
        </div>

        <div className={styles.mondayHighlightCard} style={{ gridTemplateColumns: '1fr' }}>
          <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ fontSize: '1.15rem', fontStyle: 'italic', marginBottom: '1.5rem', color: 'var(--color-text)' }}>
              &ldquo;The earnest prayer of a righteous person has great power and produces wonderful results.&rdquo; &mdash; <strong>James 5:16</strong>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '2rem', textAlign: 'left' }}>
              <div className={styles.sessionItem}>
                <span className={styles.sessionTime}>00 – 20 Mins</span>
                <span className={styles.sessionDesc}>Opening Prayer, Singing &amp; Worship</span>
              </div>
              <div className={styles.sessionItem}>
                <span className={styles.sessionTime}>20 – 40 Mins</span>
                <span className={styles.sessionDesc}>Sharing from God&rsquo;s Word</span>
              </div>
              <div className={styles.sessionItem}>
                <span className={styles.sessionTime}>40 – 60 Mins</span>
                <span className={styles.sessionDesc}>Thanks / Praise &amp; Prayer Points, Benediction</span>
              </div>
            </div>

            <div style={{ marginTop: '2.5rem' }}>
              <Link href="/prayer/quarterly-prayer-week" className={styles.btnSecondaryAction} style={{ color: 'var(--color-text)', borderColor: 'rgba(128,0,0,0.2)' }}>
                View Quarterly Prayer Schedule <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Toast Popup ── */}
      {toastMessage && <div className={styles.toast}>{toastMessage}</div>}
    </div>
  )
}
