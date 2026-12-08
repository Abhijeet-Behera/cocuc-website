'use client'

import { AMBIENT_SNOWFLAKES, SNOW_BOKEH_DOTS } from '../assets/christmasConfig'
import pineGarlandImg from '../images/pine-garland.svg'
import redBaubleImg from '../images/red-bauble.svg'
import churchHillImg from '../images/church-hill.svg'
import nativityMangerImg from '../images/nativity-manger.svg'
import snowflakeIcon from '../icons/snowflake.svg'
import styles from './Preloader.module.css'

const resolveSrc = (asset) => (typeof asset === 'string' ? asset : asset?.src || '')

/**
 * PineGarlandCorner
 * Renders the evergreen pine garland + fairy lights SVG from /christmas/src/images/pine-garland.svg
 * and the hanging red snowflake bauble from /christmas/src/images/red-bauble.svg.
 * Mirrored cleanly for top-left and top-right corners.
 */
function PineGarlandCorner({ side }) {
  const isRight = side === 'right'

  return (
    <div
      className={`${styles.cornerDecor} ${isRight ? styles.cornerRight : styles.cornerLeft}`}
      aria-hidden="true"
    >
      <img
        src={resolveSrc(pineGarlandImg)}
        alt=""
        draggable={false}
        className={styles.garlandSvg}
      />

      <div className={`${styles.baubleWrap} ${isRight ? styles.baubleWrapRight : styles.baubleWrapLeft}`}>
        <img
          src={resolveSrc(redBaubleImg)}
          alt=""
          draggable={false}
          className={styles.baubleSvg}
        />
      </div>
    </div>
  )
}

/**
 * AmbientSnowflakes
 * Renders snowflakes from /christmas/src/icons/snowflake.svg and soft bokeh snow dots.
 */
function AmbientSnowflakes() {
  const sfSrc = resolveSrc(snowflakeIcon)

  return (
    <div className={styles.snowLayer} aria-hidden="true">
      {AMBIENT_SNOWFLAKES.map((sf) => (
        <img
          key={sf.id}
          src={sfSrc}
          alt=""
          draggable={false}
          className={styles.snowflake}
          style={{
            left: sf.left,
            width: sf.size,
            height: sf.size,
            '--peak-opacity': sf.opacity,
            '--sway-1': sf.sway1,
            '--sway-2': sf.sway2,
            '--end-x': sf.endX,
            '--spin-end': sf.spin,
            animationDelay: sf.delay,
            animationDuration: sf.duration,
          }}
        />
      ))}

      {SNOW_BOKEH_DOTS.map((dot) => (
        <span
          key={dot.id}
          className={styles.snowDot}
          style={{
            left: dot.left,
            width: dot.size,
            height: dot.size,
            '--peak-opacity': dot.opacity,
            '--sway-1': dot.sway1,
            '--sway-2': dot.sway2,
            '--end-x': dot.endX,
            animationDelay: dot.delay,
            animationDuration: dot.duration,
          }}
        />
      ))}
    </div>
  )
}

/**
 * BottomLandscape
 * Rolling dark-crimson snowy hills across the bottom edge, plus church-hill.svg (left)
 * and nativity-manger.svg (right) from /christmas/src/images/.
 */
function BottomLandscape() {
  return (
    <div className={styles.bottomLandscape} aria-hidden="true">
      {/* Distant mountain ridges, pine silhouettes & snow-covered crimson hills */}
      <svg
        className={styles.hillsSvg}
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Soft frosty-crimson mountain mist */}
          <linearGradient id="xmas-mtn-far" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#420a0a" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#260404" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#140202" stopOpacity="0.98" />
          </linearGradient>

          {/* Mid rolling snow-dusted ridge with subtle moonlit highlight */}
          <linearGradient id="xmas-hill-back" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8e3b3b" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#5c1717" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#480e0e" />
          </linearGradient>

          {/* Foreground snow-covered land bridging church and nativity manger — starts directly with blended white & red snow at bottom */}
          <linearGradient id="xmas-hill-front" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#cf7e7a" stopOpacity="1" />
            <stop offset="35%" stopColor="#b45351" stopOpacity="1" />
            <stop offset="75%" stopColor="#9a3a3a" stopOpacity="1" />
            <stop offset="100%" stopColor="#8b3030" stopOpacity="1" />
          </linearGradient>

          {/* Soft snowy crest sheen */}
          <linearGradient id="xmas-snow-crest" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f2b5b0" stopOpacity="0.44" />
            <stop offset="28%" stopColor="#d88480" stopOpacity="0.30" />
            <stop offset="50%" stopColor="#c06662" stopOpacity="0.22" />
            <stop offset="72%" stopColor="#d88480" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#f2b5b0" stopOpacity="0.44" />
          </linearGradient>

          <radialGradient id="xmas-left-warmth" cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor="#ffaa4c" stopOpacity="0.22" />
            <stop offset="60%" stopColor="#992218" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#3a0000" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="xmas-right-warmth" cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor="#ffb85c" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#992218" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#3a0000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle warm atmospheric glow behind church & manger */}
        <ellipse cx="170" cy="145" rx="220" ry="85" fill="url(#xmas-left-warmth)" />
        <ellipse cx="1270" cy="145" rx="220" ry="85" fill="url(#xmas-right-warmth)" />

        {/* Far misty mountain range */}
        <path
          d="M0,132 L130,92 L285,126 L445,86 L615,134 L775,102 L945,136 L1120,88 L1295,124 L1440,94 L1440,220 L0,220 Z"
          fill="url(#xmas-mtn-far)"
        />

        {/* Distant dark pine tree silhouettes bridging the slopes */}
        <g fill="#190303" opacity="0.82">
          <polygon points="315,152 328,108 341,152" />
          <polygon points="335,155 346,120 357,155" />
          <polygon points="365,158 374,130 383,158" />
          <polygon points="480,162 489,134 498,162" />
          <polygon points="942,162 951,134 960,162" />
          <polygon points="1048,158 1058,126 1068,158" />
          <polygon points="1072,155 1084,114 1096,155" />
          <polygon points="1095,154 1106,122 1117,154" />
        </g>

        {/* Mid rolling hill */}
        <path
          d="M0,148 Q220,104 490,144 T980,140 T1440,138 L1440,220 L0,220 Z"
          fill="url(#xmas-hill-back)"
        />

        {/* Foreground rolling snow-covered hills bridging left and right */}
        <path
          d="M0,166 Q175,134 395,168 T880,166 T1260,146 Q1365,140 1440,162 L1440,220 L0,220 Z"
          fill="url(#xmas-hill-front)"
        />
        <path
          d="M0,166 Q175,134 395,168 T880,166 T1260,146 Q1365,140 1440,162"
          stroke="url(#xmas-snow-crest)"
          strokeWidth="3"
          fill="none"
        />
      </svg>

      {/* Bottom-left: Church & pine trees SVG */}
      <img
        src={resolveSrc(churchHillImg)}
        alt=""
        draggable={false}
        className={styles.churchSvg}
      />

      {/* Bottom-right: Nativity Manger & pine trees SVG */}
      <img
        src={resolveSrc(nativityMangerImg)}
        alt=""
        draggable={false}
        className={styles.mangerSvg}
      />

      {/* Foreground white-and-red snow veil that blends church & manger snow bases smoothly */}
      <svg
        className={styles.snowBlendVeil}
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="xmas-veil-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c97470" stopOpacity="0" />
            <stop offset="35%" stopColor="#ae4c4a" stopOpacity="0.48" />
            <stop offset="75%" stopColor="#943535" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#8a2e2e" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M0,26 Q240,8 520,24 T1020,22 T1440,18 L1440,80 L0,80 Z"
          fill="url(#xmas-veil-grad)"
        />
      </svg>
    </div>
  )
}

export default function ChristmasElements() {
  return (
    <div className={styles.christmasLayer} aria-hidden="true">
      <AmbientSnowflakes />
      <PineGarlandCorner side="left" />
      <PineGarlandCorner side="right" />
      <BottomLandscape />
    </div>
  )
}
