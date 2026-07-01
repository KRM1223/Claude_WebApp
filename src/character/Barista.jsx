// Reusable illustrated barista, drawn as an SVG group so scenes can drop
// them into their own <svg> at whatever transform they need. Optional
// wave / point / hold poses are picked with `pose`; accessories are drawn
// by each scene next to the character.
//
// The whole character is drawn in a local ~200×340 coord space centred
// on x=100 (feet at y=340, head at y=40). Callers scale/translate with
// the outer <g transform>.
export default function Barista({
  x = 0,
  y = 0,
  scale = 1,
  pose = 'wave',
  skin = '#f4c7a1',
  hair = '#4a2618',
  apron = '#c9552a',
  shirt = '#fffbf0',
  pants = '#3a1f13',
  shoes = '#2a1a0f',
  flip = false,
}) {
  const t = `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`
  const waveAngle = pose === 'wave' ? 1 : 0 // used only as a flag for CSS anim

  return (
    <g transform={t}>
      {/* soft ground shadow */}
      <ellipse cx="100" cy="340" rx="52" ry="6" fill="#3a1f13" opacity="0.18" />

      {/* legs + shoes */}
      <g>
        <rect x="72" y="240" width="22" height="82" rx="10" fill={pants} />
        <rect x="106" y="240" width="22" height="82" rx="10" fill={pants} />
        <ellipse cx="83" cy="330" rx="18" ry="8" fill={shoes} />
        <ellipse cx="117" cy="330" rx="18" ry="8" fill={shoes} />
      </g>

      {/* shirt (torso) */}
      <path
        d="M56 152 Q100 138 144 152 L150 244 Q100 258 50 244 Z"
        fill={shirt}
        stroke="#3a1f13"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* apron */}
      <path
        d="M64 168 Q100 156 136 168 L142 248 Q100 262 58 248 Z"
        fill={apron}
        stroke="#3a1f13"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* apron strap */}
      <path
        d="M74 172 Q100 154 126 172"
        fill="none"
        stroke="#3a1f13"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* apron pocket */}
      <rect x="82" y="200" width="36" height="20" rx="4" fill="none" stroke="#3a1f13" strokeWidth="2" />

      {/* left arm (viewer's left, character's right) — down */}
      <g>
        <path
          d="M56 154 Q42 190 46 232"
          fill="none"
          stroke="#3a1f13"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M56 154 Q42 190 46 232"
          fill="none"
          stroke={shirt}
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* hand */}
        <circle cx="46" cy="238" r="10" fill={skin} stroke="#3a1f13" strokeWidth="2" />
      </g>

      {/* right arm — waves. Uses SMIL-free CSS animation applied on the
          transform-origin at the shoulder joint. */}
      <g
        style={{
          transformOrigin: '144px 156px',
          animation: pose === 'wave' ? 'wave 2.2s ease-in-out infinite' : undefined,
        }}
      >
        <path
          d="M144 154 Q168 118 178 74"
          fill="none"
          stroke="#3a1f13"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M144 154 Q168 118 178 74"
          fill="none"
          stroke={shirt}
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* hand */}
        <g transform="translate(178 68)">
          <circle r="14" fill={skin} stroke="#3a1f13" strokeWidth="2" />
          {/* fingers */}
          <path d="M-6 -6 L-8 -16" stroke="#3a1f13" strokeWidth="2" strokeLinecap="round" />
          <path d="M-2 -8 L-4 -18" stroke="#3a1f13" strokeWidth="2" strokeLinecap="round" />
          <path d="M2 -8 L2 -18" stroke="#3a1f13" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 -6 L8 -16" stroke="#3a1f13" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>

      {/* neck */}
      <rect x="90" y="130" width="20" height="22" rx="5" fill={skin} stroke="#3a1f13" strokeWidth="2.2" />

      {/* head */}
      <g>
        {/* face */}
        <ellipse cx="100" cy="98" rx="42" ry="46" fill={skin} stroke="#3a1f13" strokeWidth="2.6" />
        {/* ear */}
        <circle cx="58" cy="100" r="7" fill={skin} stroke="#3a1f13" strokeWidth="2" />
        {/* hair — round mop with a curl */}
        <path
          d="M60 78 Q68 40 110 42 Q152 46 148 92 Q142 74 120 76 Q112 64 90 66 Q68 66 60 78 Z"
          fill={hair}
          stroke="#3a1f13"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M148 60 Q158 62 156 72"
          fill="none"
          stroke={hair}
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* eyes with blink */}
        <g style={{ transformOrigin: '86px 98px', animation: 'blink 5s ease-in-out infinite' }}>
          <ellipse cx="86" cy="98" rx="4" ry="5.5" fill="#3a1f13" />
        </g>
        <g style={{ transformOrigin: '114px 98px', animation: 'blink 5s ease-in-out infinite' }}>
          <ellipse cx="114" cy="98" rx="4" ry="5.5" fill="#3a1f13" />
        </g>

        {/* eyebrows */}
        <path d="M78 86 Q86 82 94 86" fill="none" stroke="#3a1f13" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M106 86 Q114 82 122 86" fill="none" stroke="#3a1f13" strokeWidth="2.4" strokeLinecap="round" />

        {/* rosy cheeks */}
        <ellipse cx="78" cy="112" rx="6" ry="3" fill="#e5a38e" opacity="0.75" />
        <ellipse cx="122" cy="112" rx="6" ry="3" fill="#e5a38e" opacity="0.75" />

        {/* smile */}
        <path d="M90 118 Q100 128 110 118" fill="none" stroke="#3a1f13" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </g>
  )
}
