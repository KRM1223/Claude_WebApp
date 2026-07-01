// A friendly little animated coffee bean character. Great for the Hero,
// the Roaster, and small foreground props. Drawn at ~90×110 with feet
// centred at (45, 108). Blinks, has a soft bob applied by the caller.
export default function BeanBuddy({
  x = 0,
  y = 0,
  scale = 1,
  color = '#6b3b1e',
  belly = '#e7b578',
  cheek = '#e5a38e',
  smile = true,
}) {
  const t = `translate(${x} ${y}) scale(${scale})`
  return (
    <g transform={t}>
      {/* shadow */}
      <ellipse cx="45" cy="112" rx="24" ry="4" fill="#3a1f13" opacity="0.16" />
      {/* body */}
      <ellipse cx="45" cy="60" rx="34" ry="46" fill={color} stroke="#3a1f13" strokeWidth="3" />
      {/* signature crease */}
      <path d="M45 22 Q40 60 45 100" stroke="#2a1a0f" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M45 22 Q40 60 45 100" stroke={belly} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.5" />

      {/* face — offset slightly left of centre */}
      <g transform="translate(20 0)">
        <g style={{ transformOrigin: '20px 60px', animation: 'blink 5.5s ease-in-out infinite' }}>
          <ellipse cx="20" cy="60" rx="3" ry="4" fill="#fffbf0" />
          <ellipse cx="20" cy="60" rx="2" ry="2.6" fill="#3a1f13" />
        </g>
      </g>
      <g transform="translate(52 0)">
        <g style={{ transformOrigin: '20px 60px', animation: 'blink 5.5s ease-in-out infinite' }}>
          <ellipse cx="20" cy="60" rx="3" ry="4" fill="#fffbf0" />
          <ellipse cx="20" cy="60" rx="2" ry="2.6" fill="#3a1f13" />
        </g>
      </g>
      <ellipse cx="30" cy="74" rx="4" ry="2" fill={cheek} opacity="0.85" />
      <ellipse cx="60" cy="74" rx="4" ry="2" fill={cheek} opacity="0.85" />
      {smile ? (
        <path d="M38 78 Q45 84 52 78" fill="none" stroke="#3a1f13" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <ellipse cx="45" cy="80" rx="3" ry="2.4" fill="#3a1f13" />
      )}

      {/* tiny stick arms */}
      <path d="M12 66 Q4 76 8 88" stroke="#3a1f13" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M78 66 Q86 76 82 88" stroke="#3a1f13" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="8" cy="88" r="4" fill={color} stroke="#3a1f13" strokeWidth="2" />
      <circle cx="82" cy="88" r="4" fill={color} stroke="#3a1f13" strokeWidth="2" />

      {/* tiny legs */}
      <path d="M32 104 L28 118" stroke="#3a1f13" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 104 L62 118" stroke="#3a1f13" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}
