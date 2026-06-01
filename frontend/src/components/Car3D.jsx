export default function Car3D({ accentColor = 'rgba(0,229,255,0.15)', scanColor = 'rgba(0,229,255,0.4)' }) {
  return (
    <div className="car-scene" style={{ background: `radial-gradient(ellipse 80% 40% at 50% 80%, ${accentColor} 0%, transparent 70%)` }}>
      <svg className="car-svg" viewBox="0 0 340 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c0c8e0" /><stop offset="100%" stopColor="#6070a0" />
          </linearGradient>
          <linearGradient id="cRoof" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d8e0f8" /><stop offset="100%" stopColor="#8090c0" />
          </linearGradient>
          <linearGradient id="cGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(120,200,255,0.7)" /><stop offset="100%" stopColor="rgba(40,80,180,0.4)" />
          </linearGradient>
          <filter id="cGlow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="cShadow"><feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="rgba(0,0,0,0.6)" /></filter>
        </defs>
        <ellipse cx="170" cy="148" rx="130" ry="10" fill="rgba(0,0,0,0.35)" />
        <path d="M30 110 Q28 90 45 88 L80 88 Q90 65 120 55 L210 53 Q240 53 260 68 L295 88 L310 88 Q325 88 324 105 L324 120 Q324 130 314 130 L26 130 Q20 130 20 118Z" fill="url(#cBody)" filter="url(#cShadow)" />
        <path d="M90 88 Q100 58 128 50 L208 48 Q238 48 256 68 L286 88Z" fill="url(#cRoof)" />
        <path d="M102 86 Q110 62 130 55 L175 53 L175 86Z" fill="url(#cGlass)" opacity="0.9" />
        <path d="M195 86 L195 53 L205 53 Q232 55 248 70 L275 86Z" fill="url(#cGlass)" opacity="0.75" />
        <rect x="178" y="53" width="14" height="33" fill="#7080b0" opacity="0.6" />
        <line x1="175" y1="90" x2="175" y2="128" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        <line x1="220" y1="90" x2="220" y2="128" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        <path d="M260 88 Q272 80 288 88" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" />
        <circle cx="82" cy="130" r="22" fill="#222" />
        <circle cx="82" cy="130" r="14" fill="#111" stroke="#444" strokeWidth="2" />
        <circle cx="82" cy="130" r="5" fill="#555" />
        <circle cx="258" cy="130" r="22" fill="#222" />
        <circle cx="258" cy="130" r="14" fill="#111" stroke="#444" strokeWidth="2" />
        <circle cx="258" cy="130" r="5" fill="#555" />
        <g stroke="#555" strokeWidth="1.5" opacity="0.8">
          <line x1="82" y1="116" x2="82" y2="144" /><line x1="68" y1="130" x2="96" y2="130" />
          <line x1="72" y1="120" x2="92" y2="140" /><line x1="72" y1="140" x2="92" y2="120" />
          <line x1="258" y1="116" x2="258" y2="144" /><line x1="244" y1="130" x2="272" y2="130" />
          <line x1="248" y1="120" x2="268" y2="140" /><line x1="248" y1="140" x2="268" y2="120" />
        </g>
        <ellipse cx="315" cy="100" rx="7" ry="5" fill="#ffe080" opacity="0.85" filter="url(#cGlow)" />
        <ellipse cx="315" cy="100" rx="5" ry="3.5" fill="#fff" opacity="0.6" />
        <rect x="22" y="98" width="8" height="14" rx="2" fill="#ff3333" opacity="0.85" filter="url(#cGlow)" />
        <rect x="148" y="108" width="14" height="3" rx="1.5" fill="rgba(255,255,255,0.3)" />
        <rect x="225" y="108" width="14" height="3" rx="1.5" fill="rgba(255,255,255,0.3)" />
        <ellipse cx="170" cy="135" rx="80" ry="4" fill={scanColor} filter="url(#cGlow)" />
        <rect x="45" y="88" width="240" height="1" fill={scanColor} opacity="0.6">
          <animate attributeName="y" values="88;128;88" dur="2.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.6;0" dur="2.5s" repeatCount="indefinite" />
        </rect>
      </svg>
    </div>
  );
}
