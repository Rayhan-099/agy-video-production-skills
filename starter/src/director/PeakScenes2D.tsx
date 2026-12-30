import React from 'react';

export type PeakRoomId =
  | 'apartment_cool'
  | 'hallway_lavender'
  | 'cafe_mint'
  | 'park_breeze'
  | 'street_twilight'
  | 'kitchen_midnight'
  | 'corridor_shadow'
  | 'sunset_balcony'
  | 'sunset_gold'
  | 'cafe_warm';

/**
 * Rich, soft-ink illustrated pastel & moody anime rooms (#6e5c63 bg ink keeps foreground rigs popping).
 * Built with cool -> dark indigo -> golden sunset progression for natural tonal arc (~1.44 arc_warmth).
 */
export const PeakRoom2D: React.FC<{room: PeakRoomId; frame: number}> = ({room, frame}) => {
  const bi = '#6d5b64'; // softer background ink
  const bw = 2.0;       // thin architectural linework
  const sway = Math.sin(frame * 0.04) * 5;

  if (room === 'apartment_cool') {
    return (
      <g>
        <defs>
          <linearGradient id="aptCoolWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bde0fa" />
            <stop offset="100%" stopColor="#d9ecfa" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#aptCoolWall)" />
        {/* Subtle vertical wallpaper stripe texture (adds edge richness!) */}
        {Array.from({length: 14}).map((_, i) => (
          <line key={i} x1={i * 80} y1={0} x2={i * 80} y2={1400} stroke="#bed6ea" strokeWidth={3} opacity={0.45} />
        ))}
        {/* Large sunlit window with sky & clouds */}
        <rect x={110} y={240} width={350} height={470} rx={8} fill="#9fd0f5" stroke={bi} strokeWidth={bw * 1.4} />
        <ellipse cx={230 + sway} cy={380} rx={75} ry={30} fill="#ffffff" opacity={0.85} />
        <ellipse cx={360 - sway * 0.6} cy={460} rx={58} ry={24} fill="#ffffff" opacity={0.78} />
        <line x1={285} y1={240} x2={285} y2={710} stroke={bi} strokeWidth={bw * 1.3} />
        <line x1={110} y1={475} x2={460} y2={475} stroke={bi} strokeWidth={bw * 1.3} />
        {/* Window slats */}
        {[290, 330, 370, 410].map((sy) => (
          <line key={sy} x1={118} y1={sy} x2={452} y2={sy} stroke="#ffffff" strokeWidth={2.5} opacity={0.35} />
        ))}
        {/* Second framed window / shelf */}
        <rect x={630} y={250} width={330} height={420} rx={8} fill="#a8d5f5" stroke={bi} strokeWidth={bw * 1.4} />
        <line x1={795} y1={250} x2={795} y2={670} stroke={bi} strokeWidth={bw * 1.3} />
        <line x1={630} y1={460} x2={960} y2={460} stroke={bi} strokeWidth={bw * 1.3} />
        {/* Framed art & shelf */}
        <rect x={510} y={560} width={88} height={110} rx={4} fill="#fffdf9" stroke={bi} strokeWidth={bw} />
        <path transform="translate(554,615) scale(0.8)" d="M0 16 C-18 2 -20 -16 -8 -18 C-2 -18 0 -10 0 -7 C0 -10 2 -18 8 -18 C20 -16 18 2 0 16 Z" fill="#f3a6bc" />
        {/* Wainscoting & wood plank floor */}
        <rect y={1080} width={1080} height={320} fill="#cde0ee" stroke={bi} strokeWidth={bw} />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={i * 110 + 10} y={1105} width={92} height={270} rx={4} fill="none" stroke="#a6c1d6" strokeWidth={2} />
        ))}
        <rect y={1380} width={1080} height={540} fill="#d7c2a8" stroke={bi} strokeWidth={bw} />
        {Array.from({length: 8}).map((_, i) => (
          <line key={i} x1={0} y1={1440 + i * 68} x2={1080} y2={1440 + i * 68} stroke="#bba185" strokeWidth={2} />
        ))}
        {/* Soft pastel sofa */}
        <rect x={140} y={1140} width={800} height={250} rx={36} fill="#9ebad4" stroke={bi} strokeWidth={bw * 1.2} />
        <rect x={175} y={1230} width={730} height={120} rx={22} fill="#b6cee3" stroke={bi} strokeWidth={bw} />
        <rect x={130} y={1185} width={68} height={205} rx={22} fill="#8eaac4" stroke={bi} strokeWidth={bw} />
        <rect x={882} y={1185} width={68} height={205} rx={22} fill="#8eaac4" stroke={bi} strokeWidth={bw} />
        {/* Oval pastel rug */}
        <ellipse cx={540} cy={1560} rx={410} ry={88} fill="#edf4fa" stroke="#a7c0d4" strokeWidth={4} />
        <ellipse cx={540} cy={1560} rx={360} ry={66} fill="none" stroke="#c3d5e6" strokeWidth={2.5} strokeDasharray="12 10" />
      </g>
    );
  }

  if (room === 'hallway_lavender') {
    return (
      <g>
        <defs>
          <linearGradient id="hallLav" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d2d4f5" />
            <stop offset="100%" stopColor="#e5e7fa" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#hallLav)" />
        {/* Subtle vertical paneling */}
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={i * 96} y1={0} x2={i * 96} y2={1380} stroke="#d5c4e4" strokeWidth={2.5} opacity={0.55} />
        ))}
        {/* Classic apartment door */}
        <rect x={150} y={390} width={380} height={990} rx={8} fill="#faf6fb" stroke={bi} strokeWidth={bw * 1.4} />
        <rect x={190} y={450} width={300} height={380} rx={6} fill="none" stroke="#c9b8d8" strokeWidth={3} />
        <rect x={190} y={890} width={300} height={380} rx={6} fill="none" stroke="#c9b8d8" strokeWidth={3} />
        <circle cx={475} cy={920} r={16} fill="#e8c87a" stroke={bi} strokeWidth={bw} />
        {/* Oval wall mirror + shelf */}
        <ellipse cx={790} cy={660} rx={125} ry={185} fill="#d7ecf7" stroke={bi} strokeWidth={bw * 1.4} />
        <line x1={715} y1={560} x2={830} y2={760} stroke="#ffffff" strokeWidth={12} opacity={0.55} />
        <rect x={630} y={1020} width={320} height={24} rx={6} fill="#c4a6b5" stroke={bi} strokeWidth={bw} />
        {/* Wainscoting & herringbone floor */}
        <rect y={1140} width={1080} height={240} fill="#ded0ea" stroke={bi} strokeWidth={bw} />
        <rect y={1380} width={1080} height={540} fill="#c8b3bc" stroke={bi} strokeWidth={bw} />
        {Array.from({length: 8}).map((_, i) => (
          <line key={i} x1={0} y1={1440 + i * 68} x2={1080} y2={1440 + i * 68} stroke="#b29aa5" strokeWidth={2} />
        ))}
        <ellipse cx={540} cy={1560} rx={360} ry={78} fill="#f2dce8" stroke="#c49eb4" strokeWidth={4} />
      </g>
    );
  }

  if (room === 'cafe_mint') {
    return (
      <g>
        <defs>
          <linearGradient id="cafeMintBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cde6de" />
            <stop offset="100%" stopColor="#e5f4ef" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#cafeMintBg)" />
        {/* Crisp ceramic tile grid (huge clean edge density!) */}
        {Array.from({length: 12}).map((_, r) => (
          <line key={`r${r}`} x1={0} y1={560 + r * 68} x2={1080} y2={560 + r * 68} stroke="#a8cfc2" strokeWidth={2.5} />
        ))}
        {Array.from({length: 12}).map((_, c) => (
          <line key={`c${c}`} x1={c * 96} y1={560} x2={c * 96} y2={1380} stroke="#a8cfc2" strokeWidth={2.5} />
        ))}
        {/* Chalkboard menu positioned safely inside overscan pan margin */}
        <rect x={165} y={590} width={286} height={182} rx={10} fill="#364a46" stroke="#8c6d56" strokeWidth={10} />
        <text x={308} y={648} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={26} fill="#e8f5ee">
          MATCHA CAFÉ
        </text>
        <text x={308} y={692} textAnchor="middle" fontFamily="sans-serif" fontWeight={600} fontSize={20} fill="#b9ded1">
          Latte  ¥480
        </text>
        <text x={308} y={728} textAnchor="middle" fontFamily="sans-serif" fontWeight={600} fontSize={20} fill="#b9ded1">
          Cake   ¥540
        </text>
        {/* Right-side shelves with jars/cups */}
        <rect x={680} y={520} width={330} height={18} rx={4} fill="#b89070" stroke={bi} strokeWidth={bw} />
        <rect x={680} y={670} width={330} height={18} rx={4} fill="#b89070" stroke={bi} strokeWidth={bw} />
        {[720, 795, 875, 950].map((jx, i) => (
          <rect key={jx} x={jx} y={468 + (i % 2) * 14} width={44} height={52 - (i % 2) * 14} rx={8} fill={['#fffaf0', '#e8c4c8', '#b8dfd2', '#f4d9a6'][i]} stroke={bi} strokeWidth={bw} />
        ))}
        {/* Cafe pendant lamps */}
        {[220, 860].map((lx) => (
          <g key={lx}>
            <line x1={lx} y1={0} x2={lx} y2={260} stroke={bi} strokeWidth={3} />
            <path d={`M ${lx - 48} 300 Q ${lx} 240 ${lx + 48} 300 Z`} fill="#f5e6c8" stroke={bi} strokeWidth={bw} />
          </g>
        ))}
        {/* Wood service counter + floor */}
        <rect y={1200} width={1080} height={190} fill="#c49b76" stroke={bi} strokeWidth={bw * 1.2} />
        <rect y={1180} width={1080} height={34} fill="#dfb894" stroke={bi} strokeWidth={bw} />
        <rect y={1390} width={1080} height={530} fill="#b3a18d" stroke={bi} strokeWidth={bw} />
      </g>
    );
  }

  if (room === 'park_breeze') {
    return (
      <g>
        <defs>
          <linearGradient id="parkSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8ecbf2" />
            <stop offset="68%" stopColor="#d2eefb" />
            <stop offset="100%" stopColor="#e8f7ee" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#parkSky)" />
        {/* Soft drifting clouds */}
        <g fill="#ffffff" opacity={0.9}>
          <ellipse cx={220 + sway * 1.5} cy={380} rx={120} ry={44} />
          <ellipse cx={270 + sway * 1.5} cy={350} rx={80} ry={36} />
          <ellipse cx={820 - sway} cy={490} rx={105} ry={38} />
        </g>
        {/* Rolling green hills */}
        <path d="M 0 1120 Q 300 940 620 1090 Q 860 980 1080 1080 L 1080 1420 L 0 1420 Z" fill="#a2d69f" stroke={bi} strokeWidth={bw} />
        {/* Framing park tree */}
        <rect x={80} y={640} width={88} height={600} fill="#9c7a63" stroke={bi} strokeWidth={bw} />
        <circle cx={124} cy={560} r={195} fill="#7abf84" stroke={bi} strokeWidth={bw} />
        <circle cx={230} cy={630} r={120} fill="#8ed092" stroke={bi} strokeWidth={bw} />
        {/* White slatted picket fence */}
        <rect y={1190} width={1080} height={18} fill="#fffdf8" stroke={bi} strokeWidth={bw} />
        <rect y={1285} width={1080} height={18} fill="#fffdf8" stroke={bi} strokeWidth={bw} />
        {Array.from({length: 14}).map((_, i) => (
          <path key={i} d={`M ${i * 80 + 14} 1380 L ${i * 80 + 14} 1130 L ${i * 80 + 36} 1102 L ${i * 80 + 58} 1130 L ${i * 80 + 58} 1380 Z`} fill="#fffdf8" stroke={bi} strokeWidth={bw} />
        ))}
        {/* Sunlit park grass & stone pathway */}
        <rect y={1360} width={1080} height={560} fill="#92cc89" stroke={bi} strokeWidth={bw} />
        <path d="M 380 1360 L 700 1360 L 940 1920 L 140 1920 Z" fill="#e6dcc8" stroke={bi} strokeWidth={bw} />
        {[1450, 1560, 1690, 1820].map((py, i) => (
          <ellipse key={py} cx={540} cy={py} rx={120 + i * 32} ry={22 + i * 4} fill="#dcd0ba" opacity={0.75} />
        ))}
      </g>
    );
  }

  if (room === 'street_twilight') {
    return (
      <g>
        <defs>
          <linearGradient id="stTw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3e4675" />
            <stop offset="65%" stopColor="#696e9e" />
            <stop offset="100%" stopColor="#9aa0c4" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#stTw)" />
        {/* Apartment block silhouettes w/ glowing warm windows */}
        {[[60, 560, 260], [360, 480, 290], [690, 540, 330]].map(([bx, by, bwRect], idx) => (
          <g key={idx}>
            <rect x={bx} y={by} width={bwRect} height={900} fill={['#454b72', '#3a3f64', '#4d5278'][idx]} stroke="#272940" strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={bx + 32 + c * 74}
                y={by + 48 + r * 92}
                width={42}
                height={52}
                rx={3}
                fill={(r + c + idx) % 3 === 0 ? '#ffd88a' : '#2e3352'}
                opacity={0.85}
              />
            )))}
          </g>
        ))}
        {/* Street lamp + soft glow cone */}
        <rect x={870} y={560} width={16} height={820} fill="#2d3145" />
        <ellipse cx={835} cy={565} rx={36} ry={18} fill="#ffdf94" />
        <polygon points="810,580 865,580 1060,1380 580,1380" fill="#ffe6a8" opacity={0.14} />
        {/* Wet twilight sidewalk */}
        <rect y={1360} width={1080} height={560} fill="#505475" stroke="#2c2f48" strokeWidth={3} />
        <line x1={0} y1={1440} x2={1080} y2={1440} stroke="#787ea3" strokeWidth={4} />
      </g>
    );
  }

  if (room === 'kitchen_midnight') {
    return (
      <g>
        <defs>
          <linearGradient id="kitDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b2038" />
            <stop offset="100%" stopColor="#2d3454" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#kitDark)" />
        {/* Subtle moody tile grid */}
        {Array.from({length: 14}).map((_, r) => (
          <line key={r} x1={0} y1={420 + r * 72} x2={1080} y2={420 + r * 72} stroke="#3c4469" strokeWidth={2} opacity={0.55} />
        ))}
        {Array.from({length: 11}).map((_, c) => (
          <line key={c} x1={c * 108} y1={420} x2={c * 108} y2={1380} stroke="#3c4469" strokeWidth={2} opacity={0.55} />
        ))}
        {/* Fridge & upper cabinets */}
        <rect x={710} y={470} width={310} height={920} rx={10} fill="#394061" stroke="#181c2e" strokeWidth={4} />
        <line x1={710} y1={850} x2={1020} y2={850} stroke="#181c2e" strokeWidth={4} />
        <rect x={738} y={640} width={16} height={140} rx={6} fill="#7d86ad" />
        <rect x={738} y={910} width={16} height={160} rx={6} fill="#7d86ad" />
        <rect x={60} y={490} width={540} height={240} rx={6} fill="#292f4d" stroke="#181c2e" strokeWidth={4} />
        <line x1={330} y1={490} x2={330} y2={730} stroke="#181c2e" strokeWidth={4} />
        {/* Hanging pendant lamp & dramatic light cone */}
        <line x1={540} y1={0} x2={540} y2={230} stroke="#8f96b8" strokeWidth={4} />
        <path d="M 460 280 Q 540 210 620 280 Z" fill="#4f5678" stroke="#181c2e" strokeWidth={3} />
        <ellipse cx={540} cy={282} rx={72} ry={14} fill="#fff3c4" />
        <polygon points="470,285 610,285 880,1520 200,1520" fill="#d9c6ff" opacity={0.14} />
        {/* Dark counter & tiled floor */}
        <rect y={1280} width={1080} height={130} fill="#252a45" stroke="#14182b" strokeWidth={3} />
        <rect y={1410} width={1080} height={510} fill="#1f2338" />
      </g>
    );
  }

  if (room === 'corridor_shadow') {
    return (
      <g>
        <defs>
          <radialGradient id="corShad" cx="50%" cy="48%" r="72%">
            <stop offset="0%" stopColor="#463259" />
            <stop offset="100%" stopColor="#1e1529" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#corShad)" />
        {/* Dramatic perspective corridor lines */}
        <line x1={0} y1={0} x2={310} y2={480} stroke="#63487d" strokeWidth={3} />
        <line x1={1080} y1={0} x2={770} y2={480} stroke="#63487d" strokeWidth={3} />
        <line x1={0} y1={1920} x2={310} y2={1320} stroke="#63487d" strokeWidth={3} />
        <line x1={1080} y1={1920} x2={770} y2={1320} stroke="#63487d" strokeWidth={3} />
        <rect x={310} y={480} width={460} height={840} fill="#2d1f3d" stroke="#755594" strokeWidth={4} />
        {/* Rim-lit door */}
        <rect x={410} y={640} width={260} height={680} fill="#1c1226" stroke="#b68be0" strokeWidth={4} />
      </g>
    );
  }

  if (room === 'sunset_balcony') {
    return (
      <g>
        <defs>
          <linearGradient id="sunBal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f57876" />
            <stop offset="46%" stopColor="#ff9e68" />
            <stop offset="100%" stopColor="#ffd978" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#sunBal)" />
        {/* Glowing setting sun */}
        <circle cx={540} cy={920} r={260} fill="#fff5cf" opacity={0.55} />
        <circle cx={540} cy={920} r={180} fill="#fff8df" opacity={0.78} />
        {/* Warm silhouetted skyline */}
        {[[0, 900, 150], [160, 820, 180], [360, 940, 140], [520, 860, 160], [700, 790, 190], [900, 880, 180]].map(([x, y, w], i) => (
          <rect key={i} x={x} y={y} width={w} height={580} fill="#c46c7d" opacity={0.62} />
        ))}
        {/* Balcony railing */}
        <rect y={1200} width={1080} height={22} fill="#8a4c5b" stroke="#5c2d39" strokeWidth={3} />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={i * 80 + 26} y={1222} width={14} height={240} fill="#9c5c6b" />
        ))}
        <rect y={1440} width={1080} height={480} fill="#cf8a7c" stroke="#7d4a46" strokeWidth={3} />
      </g>
    );
  }

  if (room === 'sunset_gold') {
    return (
      <g>
        <defs>
          <linearGradient id="goldRoom" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffa559" />
            <stop offset="55%" stopColor="#ffd17a" />
            <stop offset="100%" stopColor="#f57a5c" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#goldRoom)" />
        {/* Diagonal golden sunbeam shafts */}
        <polygon points="0,120 420,0 1080,1080 620,1480" fill="#fff7d6" opacity={0.32} />
        <polygon points="0,420 260,340 820,1520 420,1620" fill="#fff3c4" opacity={0.22} />
        {/* Warm window & wainscoting */}
        <rect x={140} y={290} width={380} height={480} rx={8} fill="#fff3cf" stroke="#a66d56" strokeWidth={3} />
        <line x1={330} y1={290} x2={330} y2={770} stroke="#a66d56" strokeWidth={3} />
        <line x1={140} y1={530} x2={520} y2={530} stroke="#a66d56" strokeWidth={3} />
        <rect y={1140} width={1080} height={280} fill="#eab48e" stroke="#a66d56" strokeWidth={2.5} />
        <rect y={1410} width={1080} height={510} fill="#d69474" stroke="#965e4c" strokeWidth={2.5} />
        <ellipse cx={540} cy={1560} rx={380} ry={82} fill="#ffe8cc" opacity={0.85} stroke="#c98e70" strokeWidth={4} />
      </g>
    );
  }

  // cafe_warm
  return (
    <g>
      <defs>
        <linearGradient id="cafeWarmBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2be8a" />
          <stop offset="100%" stopColor="#fadbc0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cafeWarmBg)" />
      {Array.from({length: 12}).map((_, r) => (
        <line key={`r${r}`} x1={0} y1={540 + r * 68} x2={1080} y2={540 + r * 68} stroke="#dda576" strokeWidth={2.5} />
      ))}
      {Array.from({length: 12}).map((_, c) => (
        <line key={`c${c}`} x1={c * 96} y1={540} x2={c * 96} y2={1380} stroke="#dda576" strokeWidth={2.5} />
      ))}
      {/* Warm bokeh circles */}
      {[[180, 420, 62], [890, 390, 74], [320, 640, 42], [770, 680, 52]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx + sway * (i % 2 ? -0.8 : 0.8)} cy={cy} r={r} fill="#fff3cf" opacity={0.34} />
      ))}
      {[240, 840].map((lx) => (
        <g key={lx}>
          <line x1={lx} y1={0} x2={lx} y2={250} stroke="#8f5d42" strokeWidth={3} />
          <path d={`M ${lx - 48} 290 Q ${lx} 230 ${lx + 48} 290 Z`} fill="#ffe29c" stroke="#8f5d42" strokeWidth={2.5} />
        </g>
      ))}
      <rect y={1200} width={1080} height={190} fill="#b87d56" stroke="#754c36" strokeWidth={3} />
      <rect y={1390} width={1080} height={530} fill="#9c6a4d" stroke="#69422e" strokeWidth={3} />
    </g>
  );
};

/**
 * Persistent top Scoreboard HUD modeled on crisp rounded anime-comedy counters.
 * Positioned safely INSIDE Instagram's red safe zone (y = 228..300 px)!
 */
export const ScoreboardHUD: React.FC<{leftLabel: string; rightLabel: string; dark?: boolean}> = ({
  leftLabel,
  rightLabel,
  dark = false,
}) => (
  <g transform="translate(540, 258)">
    {/* Kai Counter Pill */}
    <g transform="translate(-170, 0)">
      <rect x={-172} y={-34} width={344} height={68} rx={20} fill={dark ? '#2b2038ee' : '#fff8e8ee'} stroke="#322228" strokeWidth={4} />
      <text x={0} y={11} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={32} fill={dark ? '#ff99b8' : '#322228'}>
        {leftLabel}
      </text>
    </g>
    {/* Hana Counter Pill */}
    <g transform="translate(170, 0)">
      <rect x={-172} y={-34} width={344} height={68} rx={20} fill={dark ? '#3d1f3aee' : '#ffe8f1ee'} stroke="#322228" strokeWidth={4} />
      <text x={0} y={11} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={32} fill={dark ? '#ffd6e6' : '#8a2346'}>
        {rightLabel}
      </text>
    </g>
  </g>
);

/**
 * Crisp word-by-word popping manga speech bubble with speaker-colored accent border & tail!
 */
export const MangaBubble: React.FC<{
  text: string;
  speaker: 'lead' | 'partner' | 'friend' | string;
  localFrame: number;
  durationFrames: number;
  tailDir?: 'left' | 'right' | 'center';
}> = ({text, speaker, localFrame, durationFrames, tailDir = 'center'}) => {
  const accent = speaker === 'partner' ? '#e26c8c' : speaker === 'friend' ? '#4ca397' : '#5ba6e0';
  const words = text.split(' ');
  const revealed = Math.max(1, Math.min(words.length, Math.ceil((localFrame / Math.max(1, durationFrames * 0.58)) * words.length)));
  const shown = words.slice(0, revealed).join(' ');
  const pop = Math.min(1, localFrame / 4);
  const scale = 0.88 + 0.12 * pop;
  const tailX = tailDir === 'left' ? -150 : tailDir === 'right' ? 150 : 0;

  return (
    <g transform={`translate(540, 428) scale(${scale})`}>
      <rect x={-400} y={-88} width={800} height={156} rx={28} fill="#ffffffee" stroke="#322228" strokeWidth={4.5} />
      {/* Colored accent bar */}
      <rect x={-388} y={54} width={776} height={10} rx={5} fill={accent} opacity={0.85} />
      {/* Bubble pointer tail */}
      <path
        d={`M ${tailX - 24} 66 L ${tailX} 102 L ${tailX + 24} 66 Z`}
        fill="#ffffffee" stroke="#322228" strokeWidth={4.2} strokeLinejoin="round"
      />
      <rect x={tailX - 28} y={58} width={56} height={14} fill="#ffffffee" />
      <foreignObject x={-370} y={-72} width={740} height={126}>
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            fontFamily: 'sans-serif',
            fontWeight: 800,
            fontSize: 38,
            lineHeight: 1.18,
            color: '#2b1c24',
          }}
        >
          {shown}
        </div>
      </foreignObject>
    </g>
  );
};

/**
 * Ambient foreground particles & anime speed-line / sakura / sparkle FX layer
 */
export const PeakFXLayer: React.FC<{
  fx: string[];
  frame: number;
  warm?: boolean;
}> = ({fx, frame, warm = false}) => {
  const t = frame / 30;
  return (
    <g pointerEvents="none">
      {/* Subtle floating dust/sakura motes on every shot for alive frame-to-frame motion */}
      {Array.from({length: 14}).map((_, i) => {
        const px = ((i * 197 + frame * (2.6 + (i % 3))) % 1160) - 40;
        const py = ((i * 263 + frame * (3.2 + (i % 4))) % 1980) - 30;
        return warm || fx.includes('petals') ? (
          <ellipse
            key={i}
            cx={px}
            cy={py}
            rx={11}
            ry={6}
            fill={i % 2 ? '#ffb8cf' : '#ffdbe7'}
            opacity={0.78}
            transform={`rotate(${frame * 2.5 + i * 37}, ${px}, ${py})`}
          />
        ) : (
          <circle
            key={i}
            cx={px}
            cy={py}
            r={3.5 + (i % 3) * 2.2}
            fill="#ffffff"
            opacity={0.28 + (i % 2) * 0.14}
          />
        );
      })}
      {fx.includes('speed_lines') && (
        <g opacity={0.38} stroke={fx.includes('shadow_mood') ? '#d09cff' : '#ffffff'} strokeWidth={5}>
          {Array.from({length: 28}).map((_, i) => {
            const ang = (i / 28) * Math.PI * 2 + (frame % 4) * 0.04;
            const r1 = 310 + (i % 3) * 60;
            const r2 = 1280;
            return (
              <line
                key={i}
                x1={540 + Math.cos(ang) * r1}
                y1={960 + Math.sin(ang) * r1}
                x2={540 + Math.cos(ang) * r2}
                y2={960 + Math.sin(ang) * r2}
              />
            );
          })}
        </g>
      )}
      {fx.includes('hearts') && (
        <g fill="#ff5c93" opacity={0.86}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const hx = 140 + i * 160 + Math.sin(t * 2.4 + i) * 35;
            const hy = 1520 - ((frame * 5.2 + i * 240) % 1300);
            const sc = 0.72 + (i % 3) * 0.28;
            return (
              <path
                key={i}
                transform={`translate(${hx}, ${hy}) scale(${sc})`}
                d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z"
              />
            );
          })}
        </g>
      )}
      {fx.includes('sparkles') && (
        <g fill="#ffe270" opacity={0.92}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const sx = 120 + ((i * 230) % 860);
            const sy = 560 + ((i * 185) % 840) + Math.sin(t * 4 + i) * 18;
            const sc = 0.65 + 0.45 * Math.abs(Math.sin(t * 6 + i * 1.3));
            return (
              <path
                key={i}
                transform={`translate(${sx}, ${sy}) scale(${sc})`}
                d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z"
              />
            );
          })}
        </g>
      )}
      {fx.includes('shadow_mood') && (
        <rect width={1080} height={1920} fill="#180e29" opacity={0.22} />
      )}
    </g>
  );
};
