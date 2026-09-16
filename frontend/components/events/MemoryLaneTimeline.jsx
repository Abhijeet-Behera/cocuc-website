'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  ArrowRight,
  Sparkles,
  Palette,
  Trophy,
  Cpu,
  HeartHandshake,
  BookOpen,
  Globe,
  Music,
  Clock,
  RotateCcw,
  Image as ImageIcon,
  Route,
  Compass,
} from 'lucide-react';
import styles from './MemoryLaneTimeline.module.css';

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

export default function MemoryLaneTimeline({
  events = [],
  wings = [],
  selectedYear = 'all',
  activeWing = 'all',
  onResetFilters,
}) {
  const [isMobile, setIsMobile] = useState(false);
  const [colsPerRow, setColsPerRow] = useState(3);

  // Responsive column detection
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setIsMobile(true);
        setColsPerRow(1);
      } else if (width < 1024) {
        setIsMobile(false);
        setColsPerRow(2);
      } else {
        setIsMobile(false);
        setColsPerRow(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Helper to lookup wing by id or slug
  const getWingData = (wingId) => {
    if (!wingId) return null;
    const cleanId = wingId.toLowerCase();
    return (
      wings.find(
        (w) =>
          w.id?.toLowerCase() === cleanId ||
          w.slug?.toLowerCase() === cleanId ||
          (cleanId === 'mahila-samiti' && w.id === 'womens-fellowship')
      ) || null
    );
  };

  // Chunk events into rows for the desktop serpentine snake grid
  const rowChunks = [];
  for (let i = 0; i < events.length; i += colsPerRow) {
    rowChunks.push(events.slice(i, i + colsPerRow));
  }

  // Active wing name for label display
  const activeWingObj = wings.find((w) => w.id === activeWing || w.slug === activeWing);
  const activeWingLabel = activeWing === 'all' ? 'All Ministries' : activeWingObj?.name || 'Selected Wing';

  return (
    <section className={styles.timelineSection} id="memory-lane-timeline">
      <div className={styles.ambientGlow} />

      <div className={styles.timelineContainer}>
        {/* Journey Meta Banner */}
        <div className={styles.journeyBanner}>
          <div className={styles.bannerInfo}>
            <div className={styles.bannerIconCircle}>
              <Route size={20} />
            </div>
            <div>
              <h3 className={styles.bannerTitle}>
                Serpentine Chronological Memory Lane
              </h3>
              <p className={styles.bannerSubtitle}>
                Winding path of church ministries &amp; fellowship gatherings ordered from latest uploads cascading back in time.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span className={styles.bannerBadge}>
              <Clock size={13} />
              <span>{selectedYear === 'all' ? 'All Years' : `Year ${selectedYear}`}</span>
            </span>
            <span className={styles.bannerBadge} style={{ background: '#5c0000' }}>
              <span>{activeWingLabel}</span>
            </span>
            <span className={styles.bannerBadge} style={{ background: '#333333' }}>
              <span>{events.length} Event{events.length === 1 ? '' : 's'}</span>
            </span>
          </div>
        </div>

        {/* Empty State */}
        {events.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIconCircle}>
              <Compass size={32} />
            </div>
            <h3 className={styles.emptyTitle}>No Events Found In This Timeline</h3>
            <p className={styles.emptyDesc}>
              No events matched the criteria for {selectedYear !== 'all' ? `Year ${selectedYear}` : ''}{' '}
              {activeWing !== 'all' ? `in ${activeWingLabel}` : ''}. Try switching the year or wing filter.
            </p>
            {onResetFilters && (
              <button className={styles.resetBtn} onClick={onResetFilters}>
                <RotateCcw size={15} />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>
        ) : isMobile ? (
          /* ========================================================= */
          /* MOBILE VERTICAL WINDING TIMELINE (< 768px)               */
          /* ========================================================= */
          <div className={styles.mobileTimeline}>
            <div className={styles.mobileSpine} />

            {events.map((event, index) => {
              const wing = getWingData(event.wingId);
              return (
                <div key={event.id || index} className={styles.mobileNode}>
                  <div className={styles.mobileNodeDot} />
                  <div className={styles.mobileBranchLine} />

                  <EventTimelineCard
                    event={event}
                    wing={wing}
                    globalIndex={index}
                  />
                </div>
              );
            })}


          </div>
        ) : (
          /* ========================================================= */
          /* DESKTOP / TABLET SERPENTINE SNAKE GRID (S-Curve)          */
          /* ========================================================= */
          <div className={styles.serpentineTrack}>
            <div className={styles.startMarker}>
              <span className={styles.startMarkerDot} />
              <span>Latest Memories Flowing Backward in Time</span>
            </div>

            {rowChunks.map((row, rowIndex) => {
              const isEvenRow = rowIndex % 2 === 0; // Row 0, 2: LTR; Row 1, 3: RTL
              const hasNextRow = rowIndex < rowChunks.length - 1;

              return (
                <div
                  key={`row-${rowIndex}`}
                  className={`${styles.snakeRow} ${isEvenRow ? styles.rowLTR : styles.rowRTL}`}
                >
                  {row.map((event, cardIndex) => {
                    const globalIndex = rowIndex * colsPerRow + cardIndex;
                    const isLastInRow = cardIndex === row.length - 1;
                    const wing = getWingData(event.wingId);

                    return (
                      <div key={event.id || globalIndex} className={styles.cardSlot}>
                        <EventTimelineCard
                          event={event}
                          wing={wing}
                          globalIndex={globalIndex}
                        />

                        {/* Horizontal Connector between cards in this row */}
                        {!isLastInRow && (
                          <div
                            className={`${styles.cardConnector} ${
                              isEvenRow ? styles.connectorLTR : styles.connectorRTL
                            }`}
                          >
                            <span className={styles.connectorPulse} />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* SVG Loop Connector at row turnaround */}
                  {hasNextRow && (
                    <>
                      {isEvenRow ? (
                        /* Right U-Turn (Looping down from Row LTR to Row RTL) */
                        <div className={styles.loopConnectorRight}>
                          <svg
                            viewBox="0 0 50 100"
                            preserveAspectRatio="none"
                            className={styles.loopSvg}
                          >
                            <defs>
                              <linearGradient
                                id={`loopGrad-r-${rowIndex}`}
                                x1="0%"
                                y1="0%"
                                x2="0%"
                                y2="100%"
                              >
                                <stop offset="0%" stopColor="#800000" stopOpacity="0.8" />
                                <stop offset="100%" stopColor="#a31f1f" stopOpacity="0.8" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M 0,0 C 48,0 48,100 0,100"
                              className={styles.loopPath}
                              stroke={`url(#loopGrad-r-${rowIndex})`}
                            />
                          </svg>
                        </div>
                      ) : (
                        /* Left U-Turn (Looping down from Row RTL to Row LTR) */
                        <div className={styles.loopConnectorLeft}>
                          <svg
                            viewBox="0 0 50 100"
                            preserveAspectRatio="none"
                            className={styles.loopSvg}
                          >
                            <defs>
                              <linearGradient
                                id={`loopGrad-l-${rowIndex}`}
                                x1="0%"
                                y1="0%"
                                x2="0%"
                                y2="100%"
                              >
                                <stop offset="0%" stopColor="#a31f1f" stopOpacity="0.8" />
                                <stop offset="100%" stopColor="#800000" stopOpacity="0.8" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M 50,0 C 2,0 2,100 50,100"
                              className={styles.loopPath}
                              stroke={`url(#loopGrad-l-${rowIndex})`}
                            />
                          </svg>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}


          </div>
        )}
      </div>
    </section>
  );
}

// -------------------------------------------------------------
// Subcomponent: Individual Serpentine Event Card
// -------------------------------------------------------------
function EventTimelineCard({ event, wing, globalIndex }) {
  const coverImg =
    event?.coverImage ||
    (event?.images && event.images.length > 0 ? event.images[0] : null);
  const imageCount = event?.images?.length || (coverImg ? 1 : 0);

  const rawDate = event?.eventDate || event?.createdAt;
  const parsedDate = rawDate ? new Date(rawDate) : null;
  const formattedDate = parsedDate
    ? parsedDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Date TBA';

  const eventYear = event?.year || (parsedDate ? parsedDate.getFullYear() : '2025');

  const wingName = event?.wingName || wing?.name || 'Church Ministry';
  const IconComponent = (wing && ICON_MAP[wing.icon]) || Sparkles;

  return (
    <motion.div
      className={styles.timelineCard}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, delay: Math.min(globalIndex * 0.05, 0.4) }}
    >
      {/* Top Color Accent */}
      <div className={styles.cardAccentLine} />

      {/* Step Header */}
      <div className={styles.cardStepHeader}>
        <span className={styles.stepIndexBadge}>
          <span>#{String(globalIndex + 1).padStart(2, '0')}</span>
          {globalIndex === 0 && <span style={{ color: '#16a34a' }}>• Latest</span>}
        </span>
        <span className={styles.yearPill}>{eventYear}</span>
      </div>

      {/* Cover Image */}
      <div className={styles.coverContainer}>
        {coverImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImg}
            alt={event?.title || 'Event photo'}
            className={styles.coverImage}
            loading="lazy"
          />
        ) : (
          <div className={styles.coverPlaceholder}>
            <ImageIcon size={32} />
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Photo Archive</span>
          </div>
        )}

        {/* Wing Tag Badge */}
        <div className={styles.wingTagBadge}>
          <IconComponent size={13} color="#800000" />
          <span>{wingName}</span>
        </div>

        {/* Image count badge */}
        {imageCount > 0 && (
          <div className={styles.photoCountOverlay}>
            <span>📸 {imageCount} Photo{imageCount === 1 ? '' : 's'}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className={styles.cardBody}>
        <div className={styles.metaRow}>
          <span className={styles.metaItem}>
            <Calendar size={13} color="#800000" />
            <span>{formattedDate}</span>
          </span>

          {event?.location && (
            <span className={styles.metaItem} title={event.location}>
              <MapPin size={13} color="#800000" />
              <span>{event.location}</span>
            </span>
          )}
        </div>

        <h4 className={styles.cardTitle}>{event?.title}</h4>

        <p className={styles.cardDescription}>{event?.description}</p>

        {/* Card Footer: Details Link */}
        <div className={styles.cardFooter}>
          <Link
            href={
              wing
                ? `/events/wing/${wing.slug || wing.id}`
                : `/events/detail?id=${event?.id || ''}`
            }
            className={styles.detailButton}
          >
            <span>View Details</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
