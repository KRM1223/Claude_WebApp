// Small illustrated pieces shared across scenes. Kept flat SVG so the
// whole illustration reads as one consistent piece.

export function Sun({ cx, cy, r = 60, color = '#f9c66c' }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 22} fill={color} opacity="0.28" />
      <circle cx={cx} cy={cy} r={r + 10} fill={color} opacity="0.45" />
      <circle cx={cx} cy={cy} r={r} fill={color} stroke="#3a1f13" strokeWidth="2.5" />
    </g>
  )
}

// A soft, hand-drawn cloud made of stacked ellipses.
export function Cloud({ x = 0, y = 0, scale = 1, color = '#fffbf0' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="0" rx="42" ry="14" fill={color} stroke="#3a1f13" strokeWidth="2" />
      <ellipse cx="-22" cy="-8" rx="20" ry="14" fill={color} stroke="#3a1f13" strokeWidth="2" />
      <ellipse cx="12" cy="-12" rx="24" ry="16" fill={color} stroke="#3a1f13" strokeWidth="2" />
      <ellipse cx="34" cy="-6" rx="18" ry="12" fill={color} stroke="#3a1f13" strokeWidth="2" />
    </g>
  )
}

// A coffee plant — leaves and cherries.
export function Plant({ x = 0, y = 0, scale = 1, cherries = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* stem */}
      <path d="M0 0 L0 -140" stroke="#3a1f13" strokeWidth="4" strokeLinecap="round" />
      {/* leaves — mirrored pairs */}
      {[10, 40, 70, 100, 130].map((off, i) => (
        <g key={i}>
          <path
            d={`M0 ${-off} Q-38 ${-off - 20} -46 ${-off - 4} Q-30 ${-off + 6} 0 ${-off}`}
            fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2.2" strokeLinejoin="round"
          />
          <path
            d={`M0 ${-off} Q38 ${-off - 20} 46 ${-off - 4} Q30 ${-off + 6} 0 ${-off}`}
            fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2.2" strokeLinejoin="round"
          />
        </g>
      ))}
      {/* cherries */}
      {cherries && (
        <g>
          <circle cx="-8" cy="-30" r="6" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.8" />
          <circle cx="9" cy="-24" r="6" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.8" />
          <circle cx="14" cy="-80" r="6" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.8" />
          <circle cx="-14" cy="-100" r="6" fill="#a52218" stroke="#3a1f13" strokeWidth="1.8" />
          <circle cx="-4" cy="-114" r="6" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.8" />
        </g>
      )}
    </g>
  )
}

// Coffee mug with animated steam.
export function Mug({ x = 0, y = 0, scale = 1, steam = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {steam && (
        <g style={{ transformOrigin: '30px -6px' }}>
          {[0, 8, 16].map((dx, i) => (
            <ellipse
              key={i}
              cx={30 + dx * (i % 2 === 0 ? -1 : 1)}
              cy={-14 - i * 6}
              rx={8 - i}
              ry={10 - i}
              fill="#fffbf0"
              opacity={0.85 - i * 0.2}
              style={{
                animation: `steamRise 2.4s ease-out infinite`,
                animationDelay: `${i * 0.4}s`,
                transformOrigin: 'center',
              }}
            />
          ))}
        </g>
      )}
      <path
        d="M0 0 L0 34 Q0 46 12 46 L46 46 Q58 46 58 34 L58 0 Z"
        fill="#c9552a" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round"
      />
      <path d="M58 8 Q72 8 72 20 Q72 32 58 32" fill="#c9552a" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="29" cy="0" rx="29" ry="6" fill="#3a1f13" />
      <ellipse cx="29" cy="-2" rx="26" ry="4" fill="#5a2210" />
    </g>
  )
}

// A single coffee cherry pair — cute little detail.
export function Cherry({ x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-6 -14 Q0 -22 6 -14" stroke="#2f4b1c" strokeWidth="2" fill="none" />
      <circle cx="-6" cy="-8" r="8" fill="#c9302a" stroke="#3a1f13" strokeWidth="2" />
      <circle cx="6" cy="-4" r="8" fill="#a52218" stroke="#3a1f13" strokeWidth="2" />
      <circle cx="-8" cy="-10" r="2" fill="#f6b6a2" opacity="0.7" />
    </g>
  )
}

// A rolling hill silhouette — width x height. Anchored at origin.
export function Hill({ w = 800, h = 200, y = 0, color = '#5b8a3c' }) {
  return (
    <path
      d={`M0 ${y + h} Q${w * 0.25} ${y + h * 0.2} ${w * 0.5} ${y + h * 0.55} T${w} ${y + h * 0.5} L${w} ${y + h} Z`}
      fill={color}
      stroke="#3a1f13"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  )
}

// A softly-rendered mountain ridge.
export function Ridge({ w = 1000, y = 300, amp = 90, color = '#8b5a35' }) {
  const pts = []
  const steps = 24
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * w
    const noise = Math.sin(i * 1.3) * amp + Math.cos(i * 0.7) * amp * 0.3
    pts.push([x, y + noise])
  }
  const d =
    `M0 ${y + amp + 60} ` +
    pts.map(([x, py]) => `L${x} ${py}`).join(' ') +
    ` L${w} ${y + amp + 60} Z`
  return <path d={d} fill={color} stroke="#3a1f13" strokeWidth="2.4" strokeLinejoin="round" />
}
