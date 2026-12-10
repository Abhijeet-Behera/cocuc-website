'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import { useReducedMotion } from 'framer-motion'
import StoryNode from './StoryNode'
import styles from '../christmasStory.module.css'

/**
 * Builds ONE single continuous wide sweeping hairpin S-curve SVG path
 * AND samples a monotonic (y -> cumulativeArcLength) lookup table so the
 * golden starlight trail and shooting star stay locked to the exact vertical
 * center of the viewport at every chapter node (01..07) and continue all the
 * way down into the exact center of the Conclusion's Bethlehem Star.
 */
function buildSweepingRoadGeometry(points) {
  if (points.length < 2) {
    return { d: '', samples: [], totalLength: 0 }
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  const samples = [{ y: points[0].y, len: 0 }]
  let cumulativeLen = 0

  const sampleCubicSegment = (p0, cp1, cp2, p1, steps = 28) => {
    let prevX = p0.x
    let prevY = p0.y
    for (let s = 1; s <= steps; s++) {
      const t = s / steps
      const mt = 1 - t
      const x =
        mt * mt * mt * p0.x +
        3 * mt * mt * t * cp1.x +
        3 * mt * t * t * cp2.x +
        t * t * t * p1.x
      const y =
        mt * mt * mt * p0.y +
        3 * mt * mt * t * cp1.y +
        3 * mt * t * t * cp2.y +
        t * t * t * p1.y
      cumulativeLen += Math.hypot(x - prevX, y - prevY)
      samples.push({ y, len: cumulativeLen })
      prevX = x
      prevY = y
    }
  }

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const dy = p1.y - p0.y

    let cp1
    let cp2

    if (i === 0) {
      // Smooth entry from top-center sweeping outward into the first right hairpin bend
      cp1 = { x: p0.x, y: p0.y + dy * 0.52 }
      cp2 = { x: p1.x, y: p1.y - dy * 0.44 }
    } else if (i === points.length - 2) {
      // Graceful final descent from Chapter 07 straight down into the Bethlehem Star
      cp1 = { x: p0.x, y: p0.y + dy * 0.48 }
      cp2 = { x: p1.x, y: p1.y - dy * 0.48 }
    } else {
      // Wide sweeping hairpin switchback across the full width between alternating outer bends
      const k = 0.62
      cp1 = { x: p0.x, y: p0.y + dy * k }
      cp2 = { x: p1.x, y: p1.y - dy * k }
    }

    d += ` C ${cp1.x.toFixed(1)} ${cp1.y.toFixed(1)}, ${cp2.x.toFixed(1)} ${cp2.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
    sampleCubicSegment(p0, cp1, cp2, p1)
  }

  return { d, samples, totalLength: cumulativeLen || 1 }
}

/**
 * Given a vertical Y coordinate inside the journey canvas, binary-searches
 * the sampled cubic-Bezier path to return the exact normalized arc-length
 * progress (0..1) where the sweeping road crosses that vertical Y coordinate.
 */
function mapVerticalYToArcFraction(samples, totalLength, targetY) {
  if (!samples.length || totalLength <= 0) return 0
  if (targetY <= samples[0].y) return 0
  const last = samples[samples.length - 1]
  if (targetY >= last.y) return 1

  let lo = 0
  let hi = samples.length - 1
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1
    if (samples[mid].y <= targetY) {
      lo = mid
    } else {
      hi = mid
    }
  }

  const a = samples[lo]
  const b = samples[hi]
  const span = b.y - a.y
  const frac = span > 0 ? (targetY - a.y) / span : 0
  const exactLen = a.len + frac * (b.len - a.len)
  return Math.max(0, Math.min(1, exactLen / totalLength))
}

// Alternating outer bends: Ch1 Right -> Ch2 Left -> Ch3 Right -> Ch4 Left -> Ch5 Right -> Ch6 Left -> Ch7 Center
const BEND_SIDES = ['right', 'left', 'right', 'left', 'right', 'left', 'center']

export default function JourneyRoad({
  containerRef,
  chapterRefs,
  conclusionStarRef,
  chapters,
  activeChapter,
  maxReachedChapter,
  viewportCenterY,
  onSelectChapter,
  onMetricsComputed,
}) {
  const prefersReducedMotion = useReducedMotion()
  const pathRef = useRef(null)
  const travellerGroupRef = useRef(null)
  const wakePathRef = useRef(null)
  const [geometry, setGeometry] = useState({
    width: 1280,
    journeyHeight: 5200,
    svgHeight: 5500,
    starY: 5350,
    isMobile: false,
    nodes: [],
    pathPoints: [],
  })
  const [pathLength, setPathLength] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let frameId = 0

    const measure = () => {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(() => {
        const containerRect = container.getBoundingClientRect()
        const width = Math.max(1, container.clientWidth)
        // Use offsetHeight (not scrollHeight) so the overflowing roadLayer never inflates journeyHeight
        const journeyHeight = Math.max(1, container.offsetHeight)
        const isMobile = width < 768
        const isDesktop = width >= 1024

        let leftX = isMobile ? 26 : 38
        let rightX = isMobile ? width - 26 : width - 38

        if (isDesktop) {
          const firstChapterEl = chapterRefs.current[0]
          if (firstChapterEl) {
            const chRect = firstChapterEl.getBoundingClientRect()
            const chLeft = chRect.left - containerRect.left
            const chRight = chRect.right - containerRect.left
            leftX = Math.max(40, chLeft - 38)
            rightX = Math.min(width - 40, chRight + 38)
          } else {
            leftX = Math.max(48, width * 0.08)
            rightX = Math.min(width - 48, width * 0.92)
          }
        }

        const centerX = (leftX + rightX) / 2

        const nodes = chapters.map((chapter, idx) => {
          const el = chapterRefs.current[idx]
          const side = BEND_SIDES[idx % BEND_SIDES.length]
          let y = ((idx + 1) / (chapters.length + 1)) * journeyHeight

          if (el) {
            const elRect = el.getBoundingClientRect()
            const relTop = elRect.top - containerRect.top
            if (isMobile) {
              y = Math.max(48, relTop - 16)
            } else if (chapter.layout === 'concluding') {
              y = relTop + 14
            } else {
              y = relTop + elRect.height * 0.5
            }
          }

          const x =
            side === 'right' ? rightX : side === 'left' ? leftX : centerX

          return { x, y, side, chapter }
        })

        // End the path cleanly near the top edge of the Bethlehem Star (never overlapping the star)
        let endPoint = { x: centerX, y: journeyHeight }
        let starCenterY = journeyHeight + 48
        const starEl = conclusionStarRef?.current
        if (starEl) {
          const starRect = starEl.getBoundingClientRect()
          if (starRect.width > 0 && starRect.height > 0) {
            const starX = starRect.left - containerRect.left + starRect.width / 2
            starCenterY = starRect.top - containerRect.top + starRect.height / 2
            const stopBeforeStar = Math.max(starRect.height * 0.65, 48)
            endPoint = {
              x: starX,
              y: Math.max(journeyHeight - 32, starCenterY - stopBeforeStar),
            }
          }
        }

        const svgHeight = Math.max(journeyHeight, Math.ceil(endPoint.y + 16))
        const startPoint = { x: centerX, y: 0 }

        setGeometry({
          width,
          journeyHeight,
          svgHeight,
          starY: endPoint.y,
          isMobile,
          nodes,
          pathPoints: [
            startPoint,
            ...nodes.map((n) => ({ x: n.x, y: n.y })),
            endPoint,
          ],
        })
      })
    }

    measure()

    const ro = new ResizeObserver(measure)
    ro.observe(container)
    chapterRefs.current.forEach((el) => {
      if (el) ro.observe(el)
    })
    if (conclusionStarRef?.current) {
      ro.observe(conclusionStarRef.current)
    }

    window.addEventListener('resize', measure, { passive: true })

    return () => {
      cancelAnimationFrame(frameId)
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [containerRef, chapterRefs, conclusionStarRef, chapters])

  const { d: pathData, samples, totalLength } = useMemo(
    () => buildSweepingRoadGeometry(geometry.pathPoints),
    [geometry.pathPoints]
  )

  // Report exact pixel Y positions for every chapter node and the Conclusion star
  useEffect(() => {
    if (onMetricsComputed && geometry.nodes.length > 0) {
      onMetricsComputed({
        nodeYs: geometry.nodes.map((n) => n.y),
        starY: geometry.starY,
      })
    }
  }, [geometry.nodes, geometry.starY, onMetricsComputed])

  useEffect(() => {
    if (pathRef.current && pathData) {
      try {
        setPathLength(pathRef.current.getTotalLength())
      } catch {
        setPathLength(0)
      }
    }
  }, [pathData])

  // Map current viewport-center Y directly to exact SVG arc-length progress
  const arcProgress = useMemo(
    () => mapVerticalYToArcFraction(samples, totalLength, viewportCenterY),
    [samples, totalLength, viewportCenterY]
  )

  const dashOffset = pathLength > 0 ? pathLength * (1 - arcProgress) : 0

  // Smoothly move & rotate the shooting star along the sweeping SVG road
  // all the way into the Conclusion's Bethlehem Star, fading gracefully as it merges
  useEffect(() => {
    const groupEl = travellerGroupRef.current
    const pathEl = pathRef.current
    const wakeEl = wakePathRef.current
    if (!groupEl) return

    if (
      !pathEl ||
      pathLength <= 0 ||
      prefersReducedMotion ||
      arcProgress <= 0.004
    ) {
      groupEl.style.opacity = '0'
      if (wakeEl) wakeEl.style.opacity = '0'
      return
    }

    try {
      const dist = pathLength * arcProgress
      const pt = pathEl.getPointAtLength(dist)
      const ptBehind = pathEl.getPointAtLength(Math.max(0, dist - 4))
      const ptAhead = pathEl.getPointAtLength(Math.min(pathLength, dist + 4))
      const angleDeg =
        (Math.atan2(ptAhead.y - ptBehind.y, ptAhead.x - ptBehind.x) * 180) /
        Math.PI
      const starScale = geometry.isMobile ? 0.68 : 1

      // Smoothly fade the shooting star out over the final ~95px as it approaches the Bethlehem Star
      const distToEnd = Math.max(0, geometry.starY - pt.y)
      const approachFade = Math.max(0, Math.min(1, distToEnd / 95))

      groupEl.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${starScale})`
      )
      groupEl.style.opacity = approachFade.toFixed(3)

      if (wakeEl) {
        const wakeLen = geometry.isMobile ? 75 : 135
        wakeEl.setAttribute(
          'stroke-dasharray',
          `${wakeLen} ${pathLength.toFixed(1)}`
        )
        wakeEl.setAttribute('stroke-dashoffset', `${(wakeLen - dist).toFixed(1)}`)
        wakeEl.style.opacity = (0.92 * approachFade).toFixed(3)
      }
    } catch {
      groupEl.style.opacity = '0'
      if (wakeEl) wakeEl.style.opacity = '0'
    }
  }, [arcProgress, pathLength, prefersReducedMotion, geometry.isMobile, geometry.starY])

  const outerEmbankmentWidth = geometry.isMobile ? 22 : 46
  const dirtRoadWidth = geometry.isMobile ? 14 : 32
  const innerSandstoneWidth = geometry.isMobile ? 8 : 19
  const centerDashWidth = geometry.isMobile ? 1.5 : 2.2
  const goldGlowWidth = geometry.isMobile ? 4 : 7.5

  // Pixel-accurate fade boundaries (userSpaceOnUse) so the dirt road dissolves
  // before the Conclusion and the golden starlight trail tapers off right near the star
  const dirtFadeStartY = Math.max(120, geometry.journeyHeight - 210)
  const dirtFadeEndY = Math.max(dirtFadeStartY + 40, geometry.journeyHeight - 36)
  const trailFadeStartY = Math.max(dirtFadeStartY, geometry.starY - 120)
  const trailFadeEndY = Math.max(trailFadeStartY + 24, geometry.starY - 4)

  return (
    <>
      {/* Continuous sweeping S-curve dirt road + starlight trail extending to the Bethlehem Star */}
      <div
        className={styles.roadLayer}
        style={{ height: `${geometry.svgHeight}px` }}
        aria-hidden="true"
      >
        {pathData && (
          <svg
            className={styles.roadSvg}
            viewBox={`0 0 ${geometry.width} ${geometry.svgHeight}`}
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="judeanDirtBase" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6B533B" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#8A6E4F" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#68503A" stopOpacity="0.9" />
              </linearGradient>

              <linearGradient id="sandstoneTrack" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#B69A76" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#CFB48F" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#B69A76" stopOpacity="0.5" />
              </linearGradient>

              <linearGradient id="goldenJourneyLight" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#D5AD62" stopOpacity="0.86" />
                <stop offset="50%" stopColor="#F2D48F" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#FFF5D4" stopOpacity="0.95" />
              </linearGradient>

              <radialGradient id="shootingStarCorona" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="28%" stopColor="#FFF7D6" stopOpacity="0.92" />
                <stop offset="58%" stopColor="#F2D48F" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#D5AD62" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="shootingStarTail" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.95" />
                <stop offset="22%" stopColor="#F6DC97" stopOpacity="0.78" />
                <stop offset="62%" stopColor="#D5AD62" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#D5AD62" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="shootingStarCoreStreak" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="40%" stopColor="#FFF5D1" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#F2D48F" stopOpacity="0" />
              </linearGradient>

              <filter id="starHeadGlow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="roadSoftGlow" x="-15%" y="-5%" width="130%" height="110%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Mask 1: Dirt road dissolves softly into the midnight sky before the Conclusion */}
              <linearGradient
                id="dirtRoadAlpha"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2={geometry.svgHeight}
              >
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="2%" stopColor="white" stopOpacity="1" />
                <stop
                  offset={`${((dirtFadeStartY / geometry.svgHeight) * 100).toFixed(2)}%`}
                  stopColor="white"
                  stopOpacity="1"
                />
                <stop
                  offset={`${((dirtFadeEndY / geometry.svgHeight) * 100).toFixed(2)}%`}
                  stopColor="white"
                  stopOpacity="0"
                />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask id="dirtRoadMask" maskUnits="userSpaceOnUse">
                <rect
                  x="0"
                  y="0"
                  width={geometry.width}
                  height={geometry.svgHeight}
                  fill="url(#dirtRoadAlpha)"
                />
              </mask>

              {/* Mask 2: Golden starlight trail fades out gracefully right near the Bethlehem Star */}
              <linearGradient
                id="starTrailAlpha"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2={geometry.svgHeight}
              >
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="2%" stopColor="white" stopOpacity="1" />
                <stop
                  offset={`${((trailFadeStartY / geometry.svgHeight) * 100).toFixed(2)}%`}
                  stopColor="white"
                  stopOpacity="1"
                />
                <stop
                  offset={`${((trailFadeEndY / geometry.svgHeight) * 100).toFixed(2)}%`}
                  stopColor="white"
                  stopOpacity="0"
                />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask id="starTrailMask" maskUnits="userSpaceOnUse">
                <rect
                  x="0"
                  y="0"
                  width={geometry.width}
                  height={geometry.svgHeight}
                  fill="url(#starTrailAlpha)"
                />
              </mask>
            </defs>

            {/* Earthy Judean dirt-road layers (fade seamlessly after Chapter 07) */}
            <g mask="url(#dirtRoadMask)">
              <path
                d={pathData}
                stroke="#241D16"
                strokeOpacity="0.65"
                strokeWidth={outerEmbankmentWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                ref={pathRef}
                d={pathData}
                stroke="url(#judeanDirtBase)"
                strokeWidth={dirtRoadWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d={pathData}
                stroke="url(#sandstoneTrack)"
                strokeWidth={innerSandstoneWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d={pathData}
                stroke="#F3EBDD"
                strokeOpacity="0.44"
                strokeWidth={centerDashWidth}
                strokeDasharray={geometry.isMobile ? '6 10' : '10 15'}
                strokeLinecap="round"
              />
            </g>

            {/* Golden starlight trail & curved wake continuing all the way to the Bethlehem Star */}
            <g mask="url(#starTrailMask)">
              {pathLength > 0 && (
                <path
                  d={pathData}
                  stroke="url(#goldenJourneyLight)"
                  strokeWidth={goldGlowWidth}
                  strokeLinecap="round"
                  strokeDasharray={pathLength}
                  strokeDashoffset={dashOffset}
                  filter="url(#roadSoftGlow)"
                />
              )}

              <path
                ref={wakePathRef}
                d={pathData}
                stroke="#FFF5D4"
                strokeWidth={geometry.isMobile ? 3.5 : 5.5}
                strokeLinecap="round"
                filter="url(#roadSoftGlow)"
                style={{ opacity: 0 }}
              />
            </g>

            {/* Glowing outer halos directly behind each chapter bend apex node */}
            {geometry.nodes.map(({ x, y, chapter }) => {
              const isActive = chapter.index === activeChapter
              return (
                <circle
                  key={`svg-node-${chapter.id}`}
                  cx={x}
                  cy={y}
                  r={geometry.isMobile ? (isActive ? 18 : 13) : isActive ? 30 : 22}
                  fill={isActive ? 'rgba(213, 173, 98, 0.28)' : 'rgba(23, 41, 67, 0.62)'}
                  stroke={isActive ? '#F2D48F' : '#B69A76'}
                  strokeOpacity={isActive ? 0.85 : 0.42}
                  strokeWidth={1.5}
                />
              )
            })}

            {/* Travelling shooting star gliding all the way until it reaches the Bethlehem Star */}
            <g ref={travellerGroupRef} style={{ opacity: 0 }}>
              <path
                d="M 2 0 L -78 -7.5 Q -42 -1.2 -78 0 Q -42 1.2 -78 7.5 Z"
                fill="url(#shootingStarTail)"
                opacity="0.88"
              />
              <path
                d="M 1 0 L -56 -2.4 L -64 0 L -56 2.4 Z"
                fill="url(#shootingStarCoreStreak)"
              />

              <circle cx="-18" cy="-4.5" r="1.5" fill="#FFF8DC" opacity="0.9" />
              <circle cx="-27" cy="4.2" r="1.2" fill="#F2D48F" opacity="0.8" />
              <circle cx="-39" cy="-2.8" r="1.1" fill="#FFFDF5" opacity="0.7" />
              <circle cx="-50" cy="3.1" r="0.9" fill="#F2D48F" opacity="0.55" />
              <circle cx="-62" cy="-1.4" r="0.8" fill="#FFF5D4" opacity="0.4" />

              <circle r="24" fill="url(#shootingStarCorona)" />

              <g filter="url(#starHeadGlow)">
                <path
                  d="M 0 -15 L 2.2 -2.2 L 15 0 L 2.2 2.2 L 0 15 L -2.2 2.2 L -15 0 L -2.2 -2.2 Z"
                  fill="#FFFDF5"
                />
                <path
                  d="M -7 -7 L 7 7 M 7 -7 L -7 7"
                  stroke="#F6DC97"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <circle r="4.2" fill="#FFFFFF" />
              </g>
            </g>
          </svg>
        )}
      </div>

      {/* Interactive story nodes perched cleanly on every outer bend apex */}
      <div className={styles.nodesLayer}>
        {geometry.nodes.map(({ x, y, side, chapter }) => (
          <StoryNode
            key={chapter.id}
            chapter={chapter}
            x={x}
            y={y}
            side={side}
            isActive={chapter.index === activeChapter}
            isCompleted={chapter.index < activeChapter || chapter.index <= maxReachedChapter}
            onSelect={onSelectChapter}
          />
        ))}
      </div>
    </>
  )
}
