import { useId } from 'react'
import { cn } from '@/lib/utils'

export type MascotPose =
  'welcome' | 'celebrate' | 'sleepy' | 'water' | 'thinking' | 'encourage'

interface MascotProps {
  pose?: MascotPose
  /** Rendered size in px (square). */
  size?: number
  /** Accessible description; omit when the mascot is purely decorative. */
  label?: string
  className?: string
}

const INK = '#3B2470'
const STAR = '#FFD27A'
const STAR_EDGE = '#E9A93B'

// Soft, scalloped pebble-cloud silhouette (docs/DESIGN_SYSTEM.md §6.1).
const BODY =
  'M24 80C14 79 12 64 23 60C21 46 35 38 45 45C49 31 70 29 77 43C89 37 103 47 98 61C109 65 107 83 95 84C90 94 31 94 24 80Z'

function starPath(cx: number, cy: number, r: number): string {
  const points = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? r : r * 0.48
    const angle = (Math.PI / 5) * i - Math.PI / 2
    return `${(cx + radius * Math.cos(angle)).toFixed(1)} ${(cy + radius * Math.sin(angle)).toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}

function Star({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path
      d={starPath(x, y, r)}
      fill={STAR}
      stroke={STAR_EDGE}
      strokeWidth={0.8}
      strokeLinejoin="round"
    />
  )
}

/** Clo, Clarisca's original companion. Self-contained SVG: no network request. */
export function Mascot({
  pose = 'welcome',
  size = 96,
  label,
  className,
}: MascotProps) {
  // Unique ids: duplicated gradient ids break rendering when one copy is hidden.
  const id = useId()
  const body = `${id}-body`
  const glow = `${id}-glow`
  const eyesClosed = pose === 'sleepy' || pose === 'celebrate'

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'shrink-0 overflow-visible',
        pose === 'celebrate' && 'motion-safe:animate-clo-hop',
        className,
      )}
    >
      <defs>
        <radialGradient id={body} cx="34%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#D7C6FF" />
          <stop offset="55%" stopColor="#A98AF4" />
          <stop offset="100%" stopColor="#8466DB" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse
        cx="60"
        cy="101"
        rx="30"
        ry="4.5"
        fill="#4F2F80"
        opacity="0.14"
      />

      {pose === 'sleepy' && (
        <rect
          x="18"
          y="80"
          width="84"
          height="18"
          rx="9"
          fill="#F3EEFF"
          stroke="#D7C6FF"
        />
      )}

      {/* Arms behind the body */}
      {pose === 'celebrate' ? (
        <>
          <ellipse
            cx="22"
            cy="52"
            rx="6"
            ry="9"
            fill="#9A7BEB"
            transform="rotate(-35 22 52)"
          />
          <ellipse
            cx="98"
            cy="52"
            rx="6"
            ry="9"
            fill="#9A7BEB"
            transform="rotate(35 98 52)"
          />
        </>
      ) : pose === 'welcome' ? (
        <ellipse
          cx="102"
          cy="56"
          rx="6"
          ry="9.5"
          fill="#9A7BEB"
          transform="rotate(32 102 56)"
        />
      ) : null}

      <path d={BODY} fill={`url(#${body})`} />
      <ellipse
        cx="46"
        cy="52"
        rx="13"
        ry="7"
        fill={`url(#${glow})`}
        opacity="0.7"
      />

      {/* Face */}
      {eyesClosed ? (
        pose === 'celebrate' ? (
          <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
            <path d="M45 66Q50 60 55 66" />
            <path d="M65 66Q70 60 75 66" />
          </g>
        ) : (
          <g fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round">
            <path d="M45 64Q50 68 55 64" />
            <path d="M65 64Q70 68 75 64" />
          </g>
        )
      ) : (
        <g>
          <ellipse cx="50" cy="64" rx="3.8" ry="4.8" fill={INK} />
          <ellipse cx="70" cy="64" rx="3.8" ry="4.8" fill={INK} />
          <circle cx="51.3" cy="62.2" r="1.3" fill="#FFFFFF" />
          <circle cx="71.3" cy="62.2" r="1.3" fill="#FFFFFF" />
        </g>
      )}
      <ellipse
        cx="41"
        cy="72"
        rx="5.5"
        ry="3.2"
        fill="#FFB3C7"
        opacity="0.85"
      />
      <ellipse
        cx="79"
        cy="72"
        rx="5.5"
        ry="3.2"
        fill="#FFB3C7"
        opacity="0.85"
      />
      {pose === 'sleepy' ? (
        <ellipse cx="60" cy="74" rx="2.4" ry="1.8" fill={INK} />
      ) : pose === 'celebrate' ? (
        <path d="M54 71Q60 80 66 71Z" fill={INK} />
      ) : (
        <path
          d="M55 72Q60 77 65 72"
          fill="none"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}

      {/* Arms in front of the body, holding the pose's prop */}
      {(pose === 'welcome' || pose === 'sleepy') && (
        <ellipse
          cx="25"
          cy="80"
          rx="5.5"
          ry="8"
          fill="#9A7BEB"
          transform="rotate(25 25 80)"
        />
      )}
      {pose === 'sleepy' && (
        <ellipse
          cx="95"
          cy="80"
          rx="5.5"
          ry="8"
          fill="#9A7BEB"
          transform="rotate(-25 95 80)"
        />
      )}

      {pose === 'water' && (
        <g>
          <path
            d="M70 70L92 70L89 96L73 96Z"
            fill="#E7F2FF"
            stroke="#7FB2EE"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M72 79L90 79L88.5 94.5L73.5 94.5Z" fill="#6FA8F0" />
          <ellipse
            cx="78"
            cy="84"
            rx="1.6"
            ry="3"
            fill="#FFFFFF"
            opacity="0.7"
          />
          <ellipse cx="70" cy="86" rx="5.5" ry="7" fill="#9A7BEB" />
          <ellipse cx="92" cy="86" rx="5.5" ry="7" fill="#9A7BEB" />
        </g>
      )}

      {pose === 'thinking' && (
        <g>
          <path
            d="M60 80L36 76L36 96L60 99Z"
            fill="#FFF7E0"
            stroke="#E9C46A"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M60 80L84 76L84 96L60 99Z"
            fill="#FFFBEF"
            stroke="#E9C46A"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M42 83L55 85M42 88L55 90M65 85L78 83M65 90L78 88"
            stroke="#E9C46A"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <ellipse cx="34" cy="88" rx="5.5" ry="7" fill="#9A7BEB" />
          <ellipse cx="86" cy="88" rx="5.5" ry="7" fill="#9A7BEB" />
        </g>
      )}

      {pose === 'encourage' && (
        <g>
          <path
            d="M60 98C47 90 43 84 47 79C50 75 56 76 60 81C64 76 70 75 73 79C77 84 73 90 60 98Z"
            fill="#FF8FB0"
            stroke="#E8668E"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <ellipse cx="45" cy="86" rx="5.5" ry="7" fill="#9A7BEB" />
          <ellipse cx="75" cy="86" rx="5.5" ry="7" fill="#9A7BEB" />
        </g>
      )}

      {pose === 'sleepy' && (
        <text
          x="92"
          y="38"
          fill="#8466DB"
          fontSize="13"
          fontWeight="800"
          fontFamily="inherit"
        >
          z
          <tspan dx="1" dy="-6" fontSize="10">
            z
          </tspan>
        </text>
      )}

      {/* Signature floating star */}
      <Star
        x={pose === 'sleepy' ? 26 : 100}
        y={pose === 'sleepy' ? 34 : 30}
        r={7}
      />
      {pose === 'celebrate' && (
        <>
          <Star x={18} y={30} r={5} />
          <Star x={62} y={16} r={4} />
        </>
      )}
    </svg>
  )
}
