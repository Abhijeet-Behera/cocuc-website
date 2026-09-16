'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Palette,
  Trophy,
  Cpu,
  HeartHandshake,
  BookOpen,
  Globe,
  Music,
  Calendar,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Layers,
  LayoutGrid,
  Route,
  ChevronDown,
} from 'lucide-react';
import { DEFAULT_WINGS } from '../../types/events';
import MemoryLaneTimeline from './MemoryLaneTimeline';
import styles from './BusTopologyView.module.css';

const ICON_MAP = {
  Sparkles,
  Palette,
  Trophy,
  Cpu,
  HeartHandshake,
  BookOpen,
  Globe,
  Music,
  Calendar,
};

export default function BusTopologyView({
  wings = DEFAULT_WINGS,
  events = [],
  onSelectWing,
  selectedWingId,
}) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState('topology');
  const [selectedYear, setSelectedYear] = useState('all');
  const [activeWingId, setActiveWingId] = useState(selectedWingId || 'all');
  const scrollRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  // Standard state synchronization
  const currentView = viewMode;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize(); // Check immediately on mount
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // For mobile: if in topology, default to grid for comfortable reading, but allow memory-lane & grid freely
  const effectiveViewMode = isMobile && viewMode === 'topology' ? 'grid' : viewMode;

  // -------------------------------------------------------------
  // Data Pipeline: Extract available years from events dataset
  // -------------------------------------------------------------
  const availableYears = useMemo(() => {
    const yearsSet = new Set();
    (events || []).forEach((e) => {
      const rawDate = e.eventDate || e.createdAt;
      if (rawDate) {
        const y = new Date(rawDate).getFullYear();
        if (!isNaN(y) && y > 1990 && y < 2100) {
          yearsSet.add(y.toString());
        }
      }
      if (e.year) {
        yearsSet.add(e.year.toString());
      }
    });
    if (yearsSet.size === 0) {
      ['2026', '2025', '2024', '2023'].forEach((y) => yearsSet.add(y));
    }
    return Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
  }, [events]);

  // -------------------------------------------------------------
  // Data Pipeline: Sort & Filter Utility Function
  // - Filter by selectedYear
  // - Filter by activeWing
  // - Strict chronological sort: latest/most recent uploaded first
  // -------------------------------------------------------------
  const filteredEvents = useMemo(() => {
    return (events || [])
      .filter((e) => {
        if (selectedYear === 'all') return true;
        const eventYear = e.year
          ? e.year.toString()
          : e.eventDate
          ? new Date(e.eventDate).getFullYear().toString()
          : e.createdAt
          ? new Date(e.createdAt).getFullYear().toString()
          : '';
        return eventYear === selectedYear;
      })
      .filter((e) => {
        if (activeWingId === 'all') return true;
        const eWing = (e.wingId || '').toLowerCase();
        const target = activeWingId.toLowerCase();
        return (
          eWing === target ||
          (target === 'womens-fellowship' && eWing === 'mahila-samiti') ||
          (target === 'mahila-samiti' && eWing === 'womens-fellowship')
        );
      })
      .sort((a, b) => {
        const timeB = new Date(b.createdAt || b.eventDate || 0).getTime();
        const timeA = new Date(a.createdAt || a.eventDate || 0).getTime();
        return timeB - timeA; // Strictly latest first (top-left start)
      });
  }, [events, selectedYear, activeWingId]);

  // Smooth Pan Controls
  const panBy = (offset) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Jump to specific Wing in Bus Topology
  const jumpToWing = (wing) => {
    setActiveWingId(wing.id);
    if (scrollRef.current) {
      const targetCard = scrollRef.current.querySelector(`[data-wing-id="${wing.id}"]`);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  };

  // Wing click handler
  const handleWingClick = (wing) => {
    setActiveWingId(wing.id);
    if (onSelectWing) {
      onSelectWing(wing);
    } else {
      router.push(`/events/wing/${wing.slug || wing.id}`);
    }
  };

  // Get events mapped to a specific wing (from filteredEvents)
  const getWingEvents = (wingId) => {
    return filteredEvents.filter(
      (e) => (e.wingId || '').toLowerCase() === wingId.toLowerCase()
    );
  };

  // Visible wings for Grid view
  const visibleWings =
    activeWingId === 'all'
      ? wings
      : wings.filter((w) => w.id === activeWingId || w.slug === activeWingId);

  return (
    <section className={styles.topologySection} id="events-topology">
      <div className={styles.ambientGlow} />

      {/* Header Container */}
      <div className={styles.headerContainer}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.sectionTitle}>Explore Church Wings &amp; Events</h2>
          <p className={styles.sectionSubtitle}>
            Journey through our vibrant ministries and gatherings. Select between Wing View, Grid View, or the winding Memory Lane timeline.
          </p>
        </motion.div>
      </div>

      {/* Controls Bar: View Switcher & Year Filter */}
      <div className={styles.controlsBar}>
        <div className={styles.controlsLeft}>
          {/* View Switcher: Wing View, Grid View, Memory Lane View */}
          <div className={styles.viewModeToggle}>
            <button
              className={`${styles.toggleBtn} ${effectiveViewMode === 'topology' ? styles.active : ''}`}
              onClick={() => setViewMode('topology')}
              title="Interactive Horizontal Wing View"
            >
              <Layers size={16} />
              <span>Wing View</span>
            </button>
            <button
              className={`${styles.toggleBtn} ${effectiveViewMode === 'grid' ? styles.active : ''}`}
              onClick={() => setViewMode('grid')}
              title="Responsive Grid View"
            >
              <LayoutGrid size={16} />
              <span>Grid View</span>
            </button>
            <button
              className={`${styles.toggleBtn} ${effectiveViewMode === 'memory-lane' ? styles.active : ''}`}
              onClick={() => setViewMode('memory-lane')}
              title="Serpentine Chronological Memory Lane"
            >
              <Route size={16} />
              <span>Memory Lane View</span>
            </button>
          </div>
        </div>

        {/* Persistent Year Filter Control */}
        <div className={styles.yearFilterWrapper}>
          <div className={styles.yearFilterLabel}>
            <Calendar size={14} />
            <span>Year:</span>
          </div>
          <div className={styles.yearSelectContainer}>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className={styles.yearSelect}
              aria-label="Filter events by year"
            >
              <option value="all">All Years</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className={styles.yearSelectIcon} />
          </div>
        </div>
      </div>

      {/* Quick Wing Navigation Bar */}
      <div className={styles.wingQuickNav}>
        <button
          className={`${styles.wingPill} ${activeWingId === 'all' ? styles.activePill : ''}`}
          onClick={() => setActiveWingId('all')}
        >
          <Globe size={14} />
          <span>All Wings</span>
        </button>

        {wings.map((wing) => {
          const isActive = wing.id === activeWingId;
          const IconComponent = ICON_MAP[wing.icon] || Sparkles;

          return (
            <button
              key={wing.id}
              className={`${styles.wingPill} ${isActive ? styles.activePill : ''}`}
              onClick={() => {
                if (effectiveViewMode === 'topology') {
                  jumpToWing(wing);
                  handleWingClick(wing);
                } else {
                  setActiveWingId(wing.id);
                }
              }}
            >
              <IconComponent size={14} />
              <span>{wing.name}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* 1. HORIZONTAL BUS TOPOLOGY VIEW (Zig-Zag Alternating)      */}
      {/* ========================================================= */}
      {effectiveViewMode === 'topology' && (
        <div className={styles.viewportContainer}>
          {/* Floating Pan Navigation Buttons */}
          <div className={styles.floatingNavControls}>
            <button
              className={styles.navArrowBtn}
              onClick={() => panBy(-500)}
              aria-label="Scroll left along bus"
              title="Pan Left"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              className={styles.navArrowBtn}
              onClick={() => panBy(500)}
              aria-label="Scroll right along bus"
              title="Pan Right"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          <div ref={scrollRef} className={styles.busScrollArea}>
            <div className={styles.topologyCanvas}>
              {/* TOP ROW OF WINGS (Even indices: 0, 2, 4) */}
              <div className={`${styles.nodesRow} ${styles.topRow}`}>
                {wings.map((wing, index) => {
                  const isTop = index % 2 === 0;
                  const wingEvents = getWingEvents(wing.id);
                  const IconComponent = ICON_MAP[wing.icon] || Sparkles;

                  if (!isTop) {
                    return <div key={`spacer-top-${wing.id}`} className={styles.nodeSlot} style={{ visibility: 'hidden' }} />;
                  }

                  return (
                    <motion.div
                      key={wing.id}
                      data-wing-id={wing.id}
                      className={styles.nodeSlot}
                      initial={{ opacity: 0, y: -30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: index * 0.06 }}
                    >
                      {/* Node Branch Label */}
                      <div className={styles.nodeAddressLabel}>
                        <span style={{ color: '#800000' }}>●</span> {wing.name}
                      </div>

                      {/* Wing Card */}
                      <WingCardItem
                        wing={wing}
                        events={wingEvents}
                        onClick={() => handleWingClick(wing)}
                        IconComponent={IconComponent}
                      />

                      {/* Vertical Branch Line dropping to Central Bus */}
                      <div
                        className={styles.branchLineTop}
                        style={{ background: 'linear-gradient(180deg, rgba(128,0,0,0.2) 0%, rgba(128,0,0,0.9) 100%)' }}
                      >
                        <div
                          className={`${styles.tJunction} ${styles.junctionTop}`}
                          style={{ borderColor: '#800000' }}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* CENTRAL MAIN BUS CABLE */}
              <div className={styles.centralBusLineWrapper}>
                {/* Left Bus Terminator */}
                <div className={`${styles.busTerminator} ${styles.terminatorLeft}`}>
                  <span className={`${styles.terminatorDot} ${styles.active}`} />
                </div>

                {/* Glowing Horizontal Wire */}
                <div className={styles.mainBusCable}>
                  <div className={styles.signalPacket} />
                  <div className={`${styles.signalPacket} ${styles.signalPacket2}`} />
                </div>

                {/* Right Bus Terminator */}
                <div className={`${styles.busTerminator} ${styles.terminatorRight}`}>
                  <span className={styles.terminatorDot} />
                </div>
              </div>

              {/* BOTTOM ROW OF WINGS (Odd indices: 1, 3, 5) */}
              <div className={`${styles.nodesRow} ${styles.bottomRow}`}>
                {wings.map((wing, index) => {
                  const isBottom = index % 2 === 1;
                  const wingEvents = getWingEvents(wing.id);
                  const IconComponent = ICON_MAP[wing.icon] || Sparkles;

                  if (!isBottom) {
                    return <div key={`spacer-bottom-${wing.id}`} className={styles.nodeSlot} style={{ visibility: 'hidden' }} />;
                  }

                  return (
                    <motion.div
                      key={wing.id}
                      data-wing-id={wing.id}
                      className={styles.nodeSlot}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: index * 0.06 }}
                    >
                      {/* Vertical Branch Line rising from Central Bus */}
                      <div
                        className={styles.branchLineBottom}
                        style={{ background: 'linear-gradient(180deg, rgba(128,0,0,0.9) 0%, rgba(128,0,0,0.2) 100%)' }}
                      >
                        <div
                          className={`${styles.tJunction} ${styles.junctionBottom}`}
                          style={{ borderColor: '#800000' }}
                        />
                      </div>

                      {/* Node Branch Label */}
                      <div className={styles.nodeAddressLabel}>
                        <span style={{ color: '#800000' }}>●</span> {wing.name}
                      </div>

                      {/* Wing Card */}
                      <WingCardItem
                        wing={wing}
                        events={wingEvents}
                        onClick={() => handleWingClick(wing)}
                        IconComponent={IconComponent}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. RESPONSIVE MODERN GRID VIEW                            */}
      {/* ========================================================= */}
      {effectiveViewMode === 'grid' && (
        <div className={styles.gridContainer}>
          {visibleWings.map((wing, index) => {
            const wingEvents = getWingEvents(wing.id);
            const IconComponent = ICON_MAP[wing.icon] || Sparkles;

            return (
              <motion.div
                key={wing.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
              >
                <WingCardItem
                  wing={wing}
                  events={wingEvents}
                  onClick={() => handleWingClick(wing)}
                  IconComponent={IconComponent}
                />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. MEMORY LANE VIEW (Winding / Serpentine Timeline)       */}
      {/* ========================================================= */}
      {effectiveViewMode === 'memory-lane' && (
        <MemoryLaneTimeline
          events={filteredEvents}
          wings={wings}
          selectedYear={selectedYear}
          activeWing={activeWingId}
          onResetFilters={() => {
            setSelectedYear('all');
            setActiveWingId('all');
          }}
        />
      )}
    </section>
  );
}

// -------------------------------------------------------------
// Subcomponent: Individual Wing Card Item
// -------------------------------------------------------------
function WingCardItem({ wing, events, onClick, IconComponent }) {
  const eventCount = events.length;

  return (
    <div
      className={styles.wingCard}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Top accent bar */}
      <div className={styles.cardGlowOverlay} />

      <div className={styles.cardHeader}>
        <div className={styles.iconCircle}>
          <IconComponent size={18} />
        </div>
        {wing.badge && <span className={styles.badgePill}>{wing.badge}</span>}
      </div>

      <h3 className={styles.wingName}>{wing.name}</h3>
      <p className={styles.wingTagline}>{wing.tagline}</p>

      {/* Footer action */}
      <div className={styles.viewActionRow}>
        <span className={styles.eventCountChip}>
          {eventCount > 0 ? `${eventCount} event${eventCount === 1 ? '' : 's'}` : 'Explore'}
        </span>
        <ArrowRight size={14} className={styles.arrowIcon} />
      </div>
    </div>
  );
}
