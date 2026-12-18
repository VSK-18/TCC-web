import { useId } from 'react';

// Blueprint-style drawings for journal covers (navy) and gallery sketches (paper).
// Every motif is drawn in a 320 × 240 box centred on the origin.

const tones = {
  navy: {
    bg1: '#0A2A78',
    bg2: '#011A4F',
    grid: 'rgba(106,168,240,0.10)',
    line: '#A9CBF5',
    soft: 'rgba(169,203,245,0.42)',
    fill: 'rgba(106,168,240,0.14)',
    solid: '#1A5BC4',
    accent: '#DFA421',
    text: '#FFFFFF',
  },
  paper: {
    bg1: '#FFFFFF',
    bg2: '#F6F1E6',
    grid: 'rgba(26,91,196,0.08)',
    line: '#012974',
    soft: 'rgba(1,41,116,0.3)',
    fill: 'rgba(26,91,196,0.08)',
    solid: '#1A5BC4',
    accent: '#DFA421',
    text: '#012974',
  },
};

const sizes = {
  wide: [800, 400],
  landscape: [400, 300],
  square: [400, 400],
  tall: [400, 520],
};

function gear(teeth, r, missing = -1) {
  const p = (Math.PI * 2) / teeth;
  const outer = r + 9;
  const root = r - 6;
  const pt = (rad, a) => `${(Math.cos(a) * rad).toFixed(1)} ${(Math.sin(a) * rad).toFixed(1)}`;
  let d = '';
  for (let i = 0; i < teeth; i += 1) {
    const a = i * p;
    const top = i === missing ? root : outer;
    d += `${i ? 'L' : 'M'}${pt(root, a - p / 2)} L${pt(root, a - p * 0.25)} L${pt(top, a - p * 0.12)} L${pt(top, a + p * 0.12)} L${pt(root, a + p * 0.25)} `;
  }
  return `${d}Z`;
}

const motifs = {
  path: (c) => (
    <g>
      <circle cx="-95" cy="-45" r="30" fill={c.fill} stroke={c.line} strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="-95" y1="-75" x2="-95" y2="-67" stroke={c.line} strokeWidth="3" transform={`rotate(${i * 30} -95 -45)`} />
      ))}
      <path d="M-140 70 C -60 70 -60 -40 10 -40 S 100 50 145 -30" fill="none" stroke={c.accent} strokeWidth="5" strokeDasharray="12 9" strokeLinecap="round" />
      {[[-140, 70], [145, -30]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="8" fill={c.accent} />
      ))}
      <g transform="translate(10 -40) rotate(-8)">
        <rect x="-24" y="-18" width="48" height="36" rx="8" fill={c.solid} stroke={c.line} strokeWidth="2.5" />
        <path d="M30 0 L48 0 M40 -8 L48 0 L40 8" stroke={c.line} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </g>
  ),
  telemetry: (c) => (
    <g>
      <rect x="-140" y="-45" width="150" height="95" rx="10" fill={c.fill} stroke={c.line} strokeWidth="3" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect x={-130 + i * 15} y="-56" width="7" height="11" fill={c.line} />
          <rect x={-130 + i * 15} y="50" width="7" height="11" fill={c.line} />
        </g>
      ))}
      <rect x="-95" y="-20" width="50" height="45" rx="5" fill={c.solid} />
      <path d="M-20 -30 h16 v10 h-12 v10 h12 v10 h-12" fill="none" stroke={c.accent} strokeWidth="3" />
      {[24, 44, 64].map((r, i) => (
        <path key={r} d={`M ${60 - r * 0.7} ${-40 - r * 0.7} A ${r} ${r} 0 0 1 ${60 + r * 0.7} ${-40 - r * 0.7}`} fill="none" stroke={c.accent} strokeWidth="4" strokeLinecap="round" opacity={1 - i * 0.25} transform="translate(0 40)" />
      ))}
      <circle cx="60" cy="0" r="6" fill={c.accent} />
      <polyline points="30,90 55,70 75,80 100,45 120,58 145,30" fill="none" stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
    </g>
  ),
  vision: (c) => (
    <g>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => (
        <path key={`${sx}${sy}`} d={`M ${sx * 140} ${sy * 70} v ${-sy * 26} M ${sx * 140} ${sy * 70} h ${-sx * 26}`} transform={`translate(0 ${sy * 30})`} stroke={c.soft} strokeWidth="4" fill="none" />
      ))}
      <path d="M-10 60 L 20 -10 L 50 60 Z" fill={c.accent} opacity="0.85" />
      <rect x="-12" y="60" width="64" height="10" rx="3" fill={c.accent} />
      <rect x="-35" y="-35" width="110" height="115" fill="none" stroke={c.accent} strokeWidth="3.5" />
      <rect x="-35" y="-58" width="92" height="23" fill={c.accent} />
      <text x="-28" y="-41" fontFamily="ui-monospace, monospace" fontSize="14" fontWeight="700" fill="#0B1B3F">cone 0.94</text>
      <circle cx="-95" cy="10" r="16" fill="none" stroke={c.line} strokeWidth="2.5" />
      <path d="M-95 -14 v12 M-95 22 v12 M-119 10 h12 M-83 10 h12" stroke={c.line} strokeWidth="2.5" />
    </g>
  ),
  robot: (c) => (
    <g>
      <rect x="-12" y="-95" width="20" height="135" rx="3" fill={c.fill} stroke={c.line} strokeWidth="3" />
      <rect x="-6" y="-75" width="8" height="110" fill={c.soft} />
      <path d="M-30 -95 h56 M-26 -95 v-18 l10 -8 M22 -95 v-18 l-10 -8" stroke={c.accent} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-120" y="35" width="220" height="34" rx="8" fill={c.solid} stroke={c.line} strokeWidth="3" />
      <rect x="70" y="10" width="34" height="25" rx="5" fill={c.fill} stroke={c.line} strokeWidth="3" />
      <circle cx="96" cy="22" r="6" fill={c.accent} />
      {[-80, 50].map((x) => (
        <g key={x}>
          <circle cx={x} cy="78" r="26" fill={c.bg2} stroke={c.line} strokeWidth="3" />
          <circle cx={x} cy="78" r="9" fill={c.accent} />
        </g>
      ))}
    </g>
  ),
  pcb: (c) => (
    <g>
      <rect x="-145" y="-95" width="290" height="190" rx="14" fill={c.fill} stroke={c.soft} strokeWidth="3" />
      <path d="M-120 -60 h60 l20 20 h70 M-120 60 h40 l30 -30 h60 l20 20 h70 M40 -70 v40 l20 20 h60 M-20 70 v-30" fill="none" stroke={c.accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {[[-120, -60], [-120, 60], [40, -70], [120, -10], [120, 30], [-20, 70]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="7" fill={c.bg1} stroke={c.accent} strokeWidth="3" />
      ))}
      <rect x="-40" y="-50" width="56" height="56" rx="6" fill={c.solid} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-36 + i * 14} y="-60" width="6" height="10" fill={c.line} />
          <rect x={-36 + i * 14} y="6" width="6" height="10" fill={c.line} />
        </g>
      ))}
      <rect x="60" y="10" width="38" height="44" rx="4" fill={c.line} opacity="0.85" />
    </g>
  ),
  failure: (c) => (
    <g>
      <g transform="translate(-30 10)">
        <path d={gear(12, 70, 1)} fill={c.fill} stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
        <circle r="22" fill={c.bg2} stroke={c.line} strokeWidth="3" />
        <path d="M30 -38 L 14 -18 L 26 -6 L 8 12" fill="none" stroke={c.accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(105 -45)">
        <path d="M0 -34 L 32 24 H -32 Z" fill="none" stroke={c.accent} strokeWidth="5" strokeLinejoin="round" />
        <path d="M0 -10 v16" stroke={c.accent} strokeWidth="5" strokeLinecap="round" />
        <circle cy="15" r="3.5" fill={c.accent} />
      </g>
      <path d="M80 60 l14 -10 l10 14 l14 -10" fill="none" stroke={c.soft} strokeWidth="3" />
    </g>
  ),
  neural: (c) => {
    const layers = [
      { x: -110, ys: [-60, 0, 60] },
      { x: 0, ys: [-80, -27, 27, 80] },
      { x: 110, ys: [-35, 35] },
    ];
    const edges = [];
    layers.slice(0, -1).forEach((L, li) => {
      L.ys.forEach((y1) => layers[li + 1].ys.forEach((y2) => edges.push([L.x, y1, layers[li + 1].x, y2])));
    });
    const hot = [[-110, 0, 0, -27], [0, -27, 110, 35]];
    return (
      <g>
        {edges.map(([x1, y1, x2, y2]) => (
          <line key={`${x1}${y1}${x2}${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c.soft} strokeWidth="2" />
        ))}
        {hot.map(([x1, y1, x2, y2]) => (
          <line key={`h${x1}${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c.accent} strokeWidth="5" strokeLinecap="round" />
        ))}
        {layers.flatMap((L) =>
          L.ys.map((y) => <circle key={`${L.x}${y}`} cx={L.x} cy={y} r="14" fill={c.bg1} stroke={c.line} strokeWidth="3" />),
        )}
        <circle cx="110" cy="35" r="14" fill={c.accent} />
      </g>
    );
  },
  slam: (c) => {
    const filled = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 19, 20, 29, 30, 39, 40, 49, 50, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 24, 25, 34, 35, 47];
    return (
      <g>
        {Array.from({ length: 70 }, (_, i) => {
          const x = -140 + (i % 10) * 28;
          const y = -100 + Math.floor(i / 10) * 28;
          return <rect key={i} x={x} y={y} width="26" height="26" rx="3" fill={filled.includes(i) ? c.soft : c.fill} />;
        })}
        {[-150, -110, -60, -20, 20, 70, 120, 160, 200, 250, 300].map((deg) => (
          <line key={deg} x1="-40" y1="20" x2={-40 + Math.cos((deg * Math.PI) / 180) * 95} y2={20 + Math.sin((deg * Math.PI) / 180) * 95} stroke={c.accent} strokeWidth="2.5" opacity="0.75" />
        ))}
        <circle cx="-40" cy="20" r="12" fill={c.accent} stroke={c.bg1} strokeWidth="4" />
      </g>
    );
  },
  twin: (c) => {
    const cube = (dx, solid) => (
      <g transform={`translate(${dx} 0)`}>
        <path d="M0 -60 L 55 -32 L 55 32 L 0 60 L -55 32 L -55 -32 Z" fill={solid ? c.solid : 'none'} stroke={c.line} strokeWidth="3" strokeDasharray={solid ? undefined : '8 6'} />
        <path d="M-55 -32 L 0 -4 L 55 -32 M0 -4 V 60" fill="none" stroke={solid ? c.bg1 : c.line} strokeWidth="3" strokeDasharray={solid ? undefined : '8 6'} />
        {solid && <path d="M0 -60 L 55 -32 L 0 -4 L -55 -32 Z" fill={c.accent} />}
      </g>
    );
    return (
      <g>
        {cube(-85, false)}
        {cube(85, true)}
        <path d="M-15 -14 h30 M5 -22 l10 8 l-10 8 M15 14 h-30 M-5 6 l-10 8 l10 8" stroke={c.accent} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  },
  ar: (c) => {
    const cells = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0];
    return (
      <g>
        <rect x="-140" y="-70" width="120" height="120" fill={c.line} />
        <rect x="-128" y="-58" width="96" height="96" fill={c.bg1} />
        {cells.map((on, i) =>
          on ? <rect key={i} x={-128 + (i % 4) * 24} y={-58 + Math.floor(i / 4) * 24} width="24" height="24" fill={c.line} /> : null,
        )}
        <g transform="translate(70 30)">
          <line x1="0" y1="0" x2="80" y2="0" stroke={c.accent} strokeWidth="6" strokeLinecap="round" />
          <line x1="0" y1="0" x2="0" y2="-90" stroke={c.solid} strokeWidth="6" strokeLinecap="round" />
          <line x1="0" y1="0" x2="-45" y2="40" stroke={c.line} strokeWidth="6" strokeLinecap="round" />
          <circle r="9" fill={c.bg1} stroke={c.line} strokeWidth="3" />
        </g>
        <path d="M-20 -70 L 70 30 M-20 50 L 70 30" stroke={c.soft} strokeWidth="2.5" strokeDasharray="7 6" />
      </g>
    );
  },
  boards: (c) => (
    <g>
      {[
        { x: -150, y: -45, w: 90, h: 70, label: 'UNO', fill: c.solid },
        { x: -45, y: -60, w: 90, h: 100, label: 'ESP32', fill: c.fill },
        { x: 60, y: -45, w: 95, h: 70, label: 'Pi', fill: c.solid },
      ].map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill={b.fill} stroke={c.line} strokeWidth="3" />
          {Array.from({ length: Math.floor(b.w / 14) }, (_, i) => (
            <rect key={i} x={b.x + 8 + i * 14} y={b.y + 6} width="6" height="8" fill={c.accent} />
          ))}
          <text x={b.x + b.w / 2} y={b.y + b.h + 30} textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="17" fontWeight="700" fill={c.text}>
            {b.label}
          </text>
        </g>
      ))}
    </g>
  ),
  chassis: (c) => (
    <g>
      <rect x="-80" y="-90" width="160" height="180" rx="12" fill={c.fill} stroke={c.line} strokeWidth="3" />
      <path d="M-80 -30 H 80 M-80 30 H 80" stroke={c.line} strokeWidth="3" />
      <rect x="-30" y="-20" width="60" height="40" rx="5" fill={c.solid} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => (
        <g key={`${sx}${sy}`} transform={`translate(${sx * 105} ${sy * 62})`}>
          <rect x="-18" y="-34" width="36" height="68" rx="8" fill={c.bg2} stroke={c.line} strokeWidth="3" />
          {[-20, -6, 8, 22].map((y) => (
            <line key={y} x1="-12" y1={y + sx * sy * 6} x2="12" y2={y - sx * sy * 6} stroke={c.accent} strokeWidth="3" strokeLinecap="round" />
          ))}
        </g>
      ))}
      <path d="M0 -60 v-30 M-8 -82 l8 -10 l8 10" stroke={c.accent} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  arena: (c) => (
    <g>
      <rect x="-140" y="-100" width="280" height="200" rx="6" fill={c.fill} stroke={c.line} strokeWidth="3" />
      {[-70, 0, 70].map((x) => (
        <line key={x} x1={x} y1="-100" x2={x} y2="100" stroke={c.soft} strokeWidth="1.5" />
      ))}
      {[-33, 33].map((y) => (
        <line key={y} x1="-140" y1={y} x2="140" y2={y} stroke={c.soft} strokeWidth="1.5" />
      ))}
      <path d="M-100 70 C -60 70 -40 0 20 -10 S 90 -60 110 -70" fill="none" stroke={c.accent} strokeWidth="4" strokeDasharray="10 8" strokeLinecap="round" />
      <g transform="translate(-100 70) rotate(-10)">
        <rect x="-22" y="-22" width="44" height="44" rx="6" fill={c.solid} stroke={c.line} strokeWidth="3" />
      </g>
      {[[40, 40], [70, 60], [100, 30], [-20, -60]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="10" fill={c.accent} />
      ))}
    </g>
  ),
  solder: (c) => (
    <g>
      <rect x="-145" y="15" width="290" height="80" rx="8" fill={c.fill} stroke={c.line} strokeWidth="3" />
      {[-110, -70, -30, 10, 50, 90].map((x) => (
        <g key={x}>
          <circle cx={x} cy="55" r="9" fill={c.accent} />
          <line x1={x} y1="15" x2={x} y2="-5" stroke={c.line} strokeWidth="3" />
        </g>
      ))}
      <g transform="translate(55 -20) rotate(-38)">
        <rect x="0" y="-9" width="120" height="18" rx="9" fill={c.solid} />
        <rect x="-50" y="-4" width="52" height="8" rx="2" fill={c.line} />
        <path d="M-50 -4 L -66 0 L -50 4 Z" fill={c.accent} />
      </g>
      <path d="M8 -10 c -8 -14 8 -20 0 -34 c -8 -14 8 -20 0 -34 M26 -18 c -8 -14 8 -20 0 -34" fill="none" stroke={c.soft} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  printer: (c) => (
    <g>
      <path d="M-120 100 V -100 H 120 V 100" fill="none" stroke={c.line} strokeWidth="5" strokeLinejoin="round" />
      <rect x="-120" y="-60" width="240" height="10" fill={c.line} />
      <rect x="-22" y="-72" width="44" height="40" rx="5" fill={c.solid} />
      <path d="M-8 -32 h16 l-8 14 Z" fill={c.accent} />
      <rect x="-100" y="80" width="200" height="12" rx="3" fill={c.soft} />
      <g transform="translate(0 52)">
        <path d={gear(10, 22)} fill={c.accent} />
        <circle r="8" fill={c.bg1} />
      </g>
      {[0, 1, 2].map((i) => (
        <line key={i} x1="-40" y1={24 - i * 6} x2="40" y2={24 - i * 6} stroke={c.accent} strokeWidth="2" opacity={0.6 - i * 0.18} />
      ))}
    </g>
  ),
  weather: (c) => (
    <g>
      <line x1="-40" y1="100" x2="-40" y2="-60" stroke={c.line} strokeWidth="6" strokeLinecap="round" />
      <path d="M-80 100 h80" stroke={c.line} strokeWidth="6" strokeLinecap="round" />
      <line x1="-90" y1="-60" x2="10" y2="-60" stroke={c.line} strokeWidth="4" />
      {[-90, 10].map((x) => (
        <path key={x} d={`M ${x - 14} -60 a 14 14 0 0 0 28 0`} fill={c.accent} />
      ))}
      <path d="M-40 -60 L -40 -90 M-40 -90 L 0 -84 L -40 -78" stroke={c.line} strokeWidth="4" fill={c.solid} strokeLinejoin="round" />
      <rect x="-62" y="10" width="44" height="38" rx="6" fill={c.solid} stroke={c.line} strokeWidth="3" />
      <circle cx="90" cy="-40" r="40" fill={c.fill} stroke={c.line} strokeWidth="3" />
      <path d="M90 0 q -10 30 0 50 q 10 20 0 40" fill="none" stroke={c.soft} strokeWidth="3" />
      <circle cx="78" cy="-52" r="9" fill={c.accent} opacity="0.8" />
    </g>
  ),
};

export default function Illustration({ kind = 'robot', tone = 'navy', aspect = 'wide', caption, className = '' }) {
  const c = tones[tone];
  const [W, H] = sizes[aspect];
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const scale = Math.min(W / 360, H / 290);
  const draw = motifs[kind] ?? motifs.robot;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.bg1} />
          <stop offset="1" stopColor={c.bg2} />
        </linearGradient>
        <pattern id={`grid${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0 H0 V24" fill="none" stroke={c.grid} strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#bg${id})`} />
      <rect width={W} height={H} fill={`url(#grid${id})`} />
      <g transform={`translate(${W / 2} ${H / 2 - (caption ? 10 : 0)}) scale(${scale})`}>{draw(c)}</g>
      {caption && (
        <text x="24" y={H - 22} fontFamily="ui-monospace, Menlo, monospace" fontSize="14" fontWeight="600" letterSpacing="2.5" fill={c.text} opacity="0.7">
          {caption.toUpperCase()}
        </text>
      )}
    </svg>
  );
}
