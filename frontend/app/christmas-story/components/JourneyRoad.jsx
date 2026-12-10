'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import { useReducedMotion } from 'framer-motion'
import StoryNode from './StoryNode'
import styles from '../christmasStory.module.css'

/**
 * Builds ONE single continuous wide sweeping hairpin S-curve SVG path
 * AND computes the exact normalized path-length checkpoint (0..1) for every
 * interior story node so card animations trigger the instant the glowing path
 * crosses each checkpoint.
 */
function buildSweepingRoadGeometry(points) {
  if (points.length < 2) return { d: '', nodeCheckpoints: [] }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  const segmentLengths = []

  const sampleCubicLength = (p0, cp1, cp2, p1, steps = 20) => {
    let len = 0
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
      len += Math.hypot(x - prevX, y - prevY)
      prevX = x
      prevY = y
    }
    return len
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
      // Smooth concluding exit flowing from final chapter node into the conclusion
      cp1 = { x: p0.x, y: p0.y + dy * 0.45 }
      cp2 = { x: p1.x, y: p1.y - dy * 0.45 }
    } else {
      // Wide sweeping hairpin switchback across the full width between alternating outer bends
      const k = 0.62
      cp1 = { x: p0.x, y: p0.y + dy * k }
      cp2 = { x: p1.x, y: p1.y - dy * k }
    }

    d += ` C ${cp1.x.toFixed(1)} ${cp1.y.toFixed(1)}, ${cp2.x.toFixed(1)} ${cp2.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
    segmentLengths.push(sampleCubicLength(p0, cp1, cp2, p1))
  }

  const totalLen = segmentLengths.reduce((sum, l) => sum + l, 0) || 1
  const nodeCheckpoints = []
  let cumulative = 0

  // Interior points [1 .. points.length - 2] correspond to story chapters 0..6
  for (let i = 0; i < segmentLengths.length - 1; i++) {
    cumulative += segmentLengths[i]
    nodeCheckpoints.push(cumulative / totalLen)
  }

  return { d, nodeCheckpoints }
}

// Alternating outer bends: Ch1 Right -> Ch2 Left -> Ch3 Right -> Ch4 Left -> Ch5 Right -> Ch6 Left -> Ch7 Center
const BEND_SIDES = ['right', 'left', 'right', 'left', 'right', 'left', 'center']

export default function JourneyRoad({
  containerRef,
  chapterRefs,
  chapters,
  activeChapter,
  maxReachedChapter,
  scrollProgress,
  onSelectChapter,
  onCheckpointsComputed,
}) {
  const prefersReducedMotion = useReducedMotion()
  const pathRef = useRef(null)
  const travellerGroupRef = useRef(null)
  const [geometry, setGeometry] = useState({
    width: 1280,
    height: 5200,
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
        const height = Math.max(1, container.scrollHeight)
        const isMobile = width < 768
        const isDesktop = width >= 1024

        // Compute outer left & right bend apex X coordinates cleanly framing the chapters
        let leftX = isMobile ? 26 : 38
        let rightX = isMobile ? width - 26 : width - 38

        if (isDesktop) {
          const firstChapterEl = chapterRefs.current[0]
          if (firstChapterEl) {
            const chRect = firstChapterEl.getBoundingClientRect()
            const chLeft = chRect.left - containerRect.left
            const chRight = chRect.right - containerRect.left
            // Symmetrically frame the alternating chapter edges on both flanks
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
          let y = ((idx + 1) / (chapters.length + 1)) * height

          if (el) {
            const elRect = el.getBoundingClientRect()
            const relTop = elRect.top - containerRect.top
            if (isMobile) {
              // On mobile, place each bend apex cleanly in the open seam right above each chapter
              y = Math.max(48, relTop - 16)
            } else if (chapter.layout === 'concluding') {
              // Crown node right above Chapter 07's grand concluding illustration
              y = relTop + 14
            } else {
              y = relTop + elRect.height * 0.48
            }
          }

          const x =
            side === 'right' ? rightX : side === 'left' ? leftX : centerX

          return { x, y, side, chapter }
        })

        const startPoint = { x: centerX, y: 0 }
        const endPoint = { x: centerX, y: height }

        setGeometry({
          width,
          height,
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

    window.addEventListener('resize', measure, { passive: true })

    return () => {
      cancelAnimationFrame(frameId)
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [containerRef, chapterRefs, chapters])

  const { d: pathData, nodeCheckpoints } = useMemo(
    () => buildSweepingRoadGeometry(geometry.pathPoints),
    [geometry.pathPoints]
  )

  useEffect(() => {
    if (onCheckpointsComputed && nodeCheckpoints.length > 0) {
      onCheckpointsComputed(nodeCheckpoints)
    }
  }, [nodeCheckpoints, onCheckpointsComputed])

  useEffect(() => {
    if (pathRef.current && pathData) {
      try {
        setPathLength(pathRef.current.getTotalLength())
      } catch {
        setPathLength(0)
      }
    }
  }, [pathData])

  const clampedProgress = Math.max(0, Math.min(1, scrollProgress))
  const dashOffset = pathLength > 0 ? pathLength * (1 - clampedProgress) : 0

  // Smoothly move the golden lantern orb along the sweeping SVG road
  useEffect(() => {
    const groupEl = travellerGroupRef.current
    const pathEl = pathRef.current
    if (!groupEl) return

    if (
      !pathEl ||
      pathLength <= 0 ||
      prefersReducedMotion ||
      clampedProgress <= 0.005 ||
      clampedProgress >= 0.995
    ) {
      groupEl.style.opacity = '0'
      return
    }

    try {
      const pt = pathEl.getPointAtLength(pathLength * clampedProgress)
      groupEl.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`
      )
      groupEl.style.opacity = '1'
    } catch {
      groupEl.style.opacity = '0'
    }
  }, [clampedProgress, pathLength, prefersReducedMotion])

  const outerEmbankmentWidth = geometry.isMobile ? 22 : 46
  const dirtRoadWidth = geometry.isMobile ? 14 : 32
  const innerSandstoneWidth = geometry.isMobile ? 8 : 19
  const centerDashWidth = geometry.isMobile ? 1.5 : 2.2
  const goldGlowWidth = geometry.isMobile ? 4 : 7.5

  return (
    <>
      {/* Continuous sweeping S-curve dirt-road SVG */}
      <div className={styles.roadLayer} aria-hidden="true">
        {pathData && (
          <svg
            className={styles.roadSvg}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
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
                <stop offset="100%" stopColor="#D5AD62" stopOpacity="0.9" />
              </linearGradient>

              <radialGradient id="lanternOrbGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF9E6" stopOpacity="1" />
                <stop offset="35%" stopColor="#F2D48F" stopOpacity="0.88" />
                <stop offset="70%" stopColor="#D5AD62" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#D5AD62" stopOpacity="0" />
              </radialGradient>

              <filter id="roadSoftGlow" x="-15%" y="-5%" width="130%" height="110%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Layer 1: Dark earthy embankment shadow */}
            <path
              d={pathData}
              stroke="#241D16"
              strokeOpacity="0.65"
              strokeWidth={outerEmbankmentWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Layer 2: Wide earthy-brown dirt road */}
            <path
              ref={pathRef}
              d={pathData}
              stroke="url(#judeanDirtBase)"
              strokeWidth={dirtRoadWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Layer 3: Inner warm sandstone worn path */}
            <path
              d={pathData}
              stroke="url(#sandstoneTrack)"
              strokeWidth={innerSandstoneWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Layer 4: Subtle cream/sandstone center road marking */}
            <path
              d={pathData}
              stroke="#F3EBDD"
              strokeOpacity="0.44"
              strokeWidth={centerDashWidth}
              strokeDasharray={geometry.isMobile ? '6 10' : '10 15'}
              strokeLinecap="round"
            />

            {/* Layer 5: Progressive golden illumination tracing visitor progress */}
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

            {/* Layer 6: Glowing outer halos directly behind each bend apex node */}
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

            {/* Travelling golden lantern light gliding along the sweeping road */}
            <g ref={travellerGroupRef} style={{ opacity: 0 }}>
              <circle r={geometry.isMobile ? 14 : 24} fill="url(#lanternOrbGlow)" />
              <circle r={geometry.isMobile ? 3.5 : 5} fill="#FFFDF5" />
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
