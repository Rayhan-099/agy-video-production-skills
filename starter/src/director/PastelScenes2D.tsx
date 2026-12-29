import React from 'react';
import {spring} from 'remotion';
import {BackgroundId, FXId} from './storyboardSchema';

const BG_INK = '#6e5c63'; // softer, desaturated background ink so dark-outlined characters pop!
const UI_INK = '#2d1f24';

export const PastelRoom2D: React.FC<{background: BackgroundId; frame: number}> = ({background, frame}) => {
  const drift = (frame * 1.1) % 1080;

  if (background === 'apartment_day') {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <rect width={1080} height={1380} fill="#edf4fc" />
        {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 96} y={0} width={44} height={1380} fill="#ddebfb" opacity={0.7} />)}
        <rect y={1340} width={1080} height={580} fill="#dfc09c" stroke={BG_INK} strokeWidth={4} />
        {[1455, 1580, 1710, 1840].map((y) => <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#c19d76" strokeWidth={3} />)}
        <rect x={630} y={240} width={350} height={420} rx={12} fill="#a8d8ff" stroke={BG_INK} strokeWidth={4.5} />
        <ellipse cx={720 + ((frame * 0.6) % 160)} cy={355} rx={64} ry={30} fill="#ffffff" opacity={0.88} />
        <line x1={805} y1={240} x2={805} y2={660} stroke="#ffffff" strokeWidth={10} />
        <line x1={630} y1={450} x2={980} y2={450} stroke="#ffffff" strokeWidth={10} />
        <path d="M 622 234 L 696 234 L 664 676 L 614 676 Z" fill="#fff7fa" stroke={BG_INK} strokeWidth={3.5} />
        <path d="M 988 234 L 914 234 L 946 676 L 996 676 Z" fill="#fff7fa" stroke={BG_INK} strokeWidth={3.5} />
        <rect x={115} y={330} width={215} height={260} rx={10} fill="#ffffff" stroke={BG_INK} strokeWidth={4.5} />
        <path d="M 222 500 C 154 452 158 386 202 386 C 218 386 222 404 222 412 C 222 404 226 386 242 386 C 286 386 290 452 222 500 Z" fill="#f5a6c2" />
        <rect x={60} y={1080} width={960} height={300} rx={42} fill="#88a8cc" stroke={BG_INK} strokeWidth={4.5} />
        <rect x={80} y={1205} width={920} height={145} rx={28} fill="#a4c0de" stroke={BG_INK} strokeWidth={3.5} />
        <rect x={92} y={1185} width={86} height={105} rx={12} fill="#d98c75" stroke={BG_INK} strokeWidth={4} />
        <ellipse cx={135} cy={1125} rx={62} ry={74} fill="#76be95" stroke={BG_INK} strokeWidth={4} />
      </svg>
    );
  }

  if (background === 'hallway_pink') {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <rect width={1080} height={1380} fill="#fff0f4" />
        <rect y={900} width={1080} height={480} fill="#ffe0ea" stroke={BG_INK} strokeWidth={3.5} />
        <rect y={1360} width={1080} height={560} fill="#e6c4cb" stroke={BG_INK} strokeWidth={4} />
        {Array.from({length: 6}, (_, i) => <rect key={i} x={30 + i * 176} y={940} width={140} height={360} rx={10} fill="none" stroke="#eab3c5" strokeWidth={3.5} />)}
        <rect x={140} y={295} width={375} height={1065} rx={14} fill="#fffbf7" stroke={BG_INK} strokeWidth={5} />
        <rect x={190} y={355} width={275} height={375} rx={10} fill="#fff1f5" stroke={BG_INK} strokeWidth={3.5} />
        <circle cx={464} cy={835} r={20} fill="#f2cf7e" stroke={BG_INK} strokeWidth={3.5} />
        <ellipse cx={800} cy={565} rx={138} ry={196} fill="#e0f2fc" stroke="#d999b0" strokeWidth={14} />
        <line x1={744} y1={485} x2={838} y2={615} stroke="#ffffff" strokeWidth={14} opacity={0.65} />
        {Array.from({length: 8}, (_, i) => <circle key={i} cx={60 + i * 138} cy={225 + Math.sin(i * 0.9 + frame * 0.08) * 14} r={18} fill={i % 2 === 0 ? '#f59ab8' : '#f7d98b'} stroke={BG_INK} strokeWidth={3} />)}
        <ellipse cx={540} cy={1565} rx={360} ry={82} fill="#f5b8c9" stroke={BG_INK} strokeWidth={4} />
      </svg>
    );
  }

  if (background === 'cafe_mint') {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <rect width={1080} height={1380} fill="#e7f8f1" />
        {Array.from({length: 8}, (_, r) =>
          Array.from({length: 9}, (_, c) => (
            <rect key={`${r}_${c}`} x={c * 124} y={620 + r * 70} width={120} height={66} fill="#fbfefd" stroke="#bce0d5" strokeWidth={3} />
          ))
        )}
        <rect x={120} y={245} width={430} height={300} rx={14} fill="#365950" stroke="#967058" strokeWidth={14} />
        <text x={335} y={335} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={44} fill="#f7e8a8">CAFE MENU</text>
        <text x={335} y={405} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={32} fill="#f0fdf4">LATTE  ¥450</text>
        <text x={335} y={465} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={32} fill="#bbf7d0">COCOA  ¥420</text>
        <rect x={630} y={395} width={350} height={22} fill="#a67c5e" stroke={BG_INK} strokeWidth={3.5} />
        <rect x={630} y={540} width={350} height={22} fill="#a67c5e" stroke={BG_INK} strokeWidth={3.5} />
        {[[680, '#f5a3be'], [770, '#f7df8b'], [860, '#a3e4f5'], [930, '#f5b88a']].map(([mx, col], i) => (
          <rect key={i} x={mx as number} y={342} width={48} height={52} rx={8} fill={col as string} stroke={BG_INK} strokeWidth={3.5} />
        ))}
        {[260, 820].map((lx) => (
          <g key={lx}>
            <line x1={lx} y1={0} x2={lx} y2={150} stroke={BG_INK} strokeWidth={4.5} />
            <path d={`M ${lx - 60} 195 Q ${lx} 122 ${lx + 60} 195 Z`} fill="#f7dc8e" stroke={BG_INK} strokeWidth={4} />
          </g>
        ))}
        <rect y={1205} width={1080} height={715} fill="#c49a79" stroke={BG_INK} strokeWidth={4.5} />
        <rect y={1205} width={1080} height={44} fill="#ebd1b3" stroke={BG_INK} strokeWidth={4} />
      </svg>
    );
  }

  if (background === 'park_sunny') {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <rect width={1080} height={1160} fill="#96d6ff" />
        {[[180, 260, 1.05], [680, 195, 0.9]].map(([cx, cy, s], i) => (
          <g key={i} transform={`translate(${(cx + drift * (0.2 + i * 0.05)) % 1280 - 100}, ${cy}) scale(${s})`}>
            <ellipse cx={0} cy={0} rx={88} ry={38} fill="#ffffff" />
            <ellipse cx={-48} cy={12} rx={52} ry={28} fill="#ffffff" />
            <ellipse cx={52} cy={12} rx={54} ry={28} fill="#ffffff" />
          </g>
        ))}
        <ellipse cx={260} cy={1185} rx={520} ry={235} fill="#96d692" stroke={BG_INK} strokeWidth={4} />
        <ellipse cx={860} cy={1215} rx={500} ry={225} fill="#82c97e" stroke={BG_INK} strokeWidth={4} />
        <rect y={1180} width={1080} height={740} fill="#aae09e" />
        <path d="M 380 1180 L 700 1180 L 940 1920 L 140 1920 Z" fill="#f5e6cf" stroke={BG_INK} strokeWidth={3.5} />
        {Array.from({length: 14}, (_, i) => <rect key={i} x={i * 80 + 10} y={1025} width={36} height={170} rx={8} fill="#fffdf7" stroke={BG_INK} strokeWidth={3.5} />)}
        <rect x={85} y={560} width={72} height={635} fill="#966c4f" stroke={BG_INK} strokeWidth={4} />
        <circle cx={120} cy={475} r={185} fill="#72c288" stroke={BG_INK} strokeWidth={4} />
        <circle cx={238} cy={520} r={126} fill="#8cd49c" stroke={BG_INK} strokeWidth={4} />
      </svg>
    );
  }

  if (background === 'kitchen_indigo' || background === 'street_dusk') {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <rect width={1080} height={1400} fill="#2c3a5e" />
        <rect y={1360} width={1080} height={560} fill="#1f2945" />
        {Array.from({length: 9}, (_, r) =>
          Array.from({length: 8}, (_, c) => (
            <rect key={`${r}_${c}`} x={c * 140} y={240 + r * 120} width={136} height={116} fill="#364873" stroke="#222e4f" strokeWidth={3} />
          ))
        )}
        <rect x={685} y={285} width={325} height={1075} rx={22} fill="#8da7cf" stroke="#1b2338" strokeWidth={5} />
        <line x1={685} y1={660} x2={1010} y2={660} stroke="#1b2338" strokeWidth={5} />
        <line x1={380} y1={0} x2={380} y2={195} stroke="#1b2338" strokeWidth={6} />
        <path d="M 300 246 L 460 246 L 410 188 L 350 188 Z" fill="#f7d06b" stroke="#1b2338" strokeWidth={4.5} />
        <polygon points="310,246 450,246 680,1260 60,1260" fill="#ffe8a3" opacity={0.14} />
        <rect y={1225} width={685} height={235} fill="#4b608a" stroke="#1b2338" strokeWidth={5} />
      </svg>
    );
  }

  // sunset_balcony
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="agySunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff7a7a" />
          <stop offset="48%" stopColor="#ffb36b" />
          <stop offset="100%" stopColor="#ffea9f" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1340} fill="url(#agySunset)" />
      <circle cx={540} cy={780} r={205} fill="#fff5c9" opacity={0.85} />
      {[[40, 260, 140], [190, 380, 160], [360, 210, 120], [500, 300, 160], [670, 420, 150], [830, 280, 190]].map(([bx, bh, bw], i) => (
        <rect key={i} x={bx} y={1180 - bh} width={bw} height={bh} fill="#b85b6c" opacity={0.55} />
      ))}
      <rect y={1180} width={1080} height={32} fill="#8a4b3f" stroke={BG_INK} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={24 + i * 92} y={1210} width={18} height={180} fill="#8a4b3f" stroke={BG_INK} strokeWidth={3} />)}
      <rect y={1360} width={1080} height={560} fill="#cf835f" stroke={BG_INK} strokeWidth={5} />
      {Array.from({length: 16}, (_, i) => (
        <circle key={i} cx={(i * 97 + frame * 1.4) % 1080} cy={220 + ((i * 151 - frame * 2.0) % 1080 + 1080) % 1080} r={6 + (i % 4) * 3} fill="#fff8cf" opacity={0.78} />
      ))}
    </svg>
  );
};

export const DirectorHUD: React.FC<{label: string; frame: number; fps: number; keyF: number}> = ({label, frame, fps, keyF}) => {
  const s = 0.9 + 0.1 * spring({frame: Math.max(0, frame - keyF), fps, config: {damping: 11, stiffness: 250, mass: 0.6}});
  return (
    <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: 'none', transform: `scale(${s})`}}>
      <div style={{background: '#ffe6a3', border: `5px solid ${UI_INK}`, borderRadius: 22, padding: '8px 26px', boxShadow: `0 6px 0 ${UI_INK}`, fontFamily: 'sans-serif', fontWeight: 900, fontSize: 32, color: UI_INK}}>
        {label}
      </div>
    </div>
  );
};

export const MangaSpeechBubble: React.FC<{
  speaker: string;
  text: string;
  accent?: string;
  frame: number;
  fps: number;
  tailDir?: 'left' | 'center' | 'right';
}> = ({speaker, text, accent = '#e03a62', frame, fps, tailDir = 'center'}) => {
  const sc = 0.78 + 0.22 * spring({frame, fps, config: {damping: 12, stiffness: 280, mass: 0.55}});
  const tailX = tailDir === 'left' ? '28%' : tailDir === 'right' ? '72%' : '50%';
  return (
    <div style={{position: 'absolute', top: 325, left: 108, right: 108, display: 'flex', justifyContent: 'center', pointerEvents: 'none', transform: `scale(${sc})`}}>
      <div style={{position: 'relative', maxWidth: 820, background: '#fffdf9', border: `6px solid ${accent}`, borderRadius: 30, padding: '18px 32px', boxShadow: `0 8px 0 ${UI_INK}20`, textAlign: 'center'}}>
        <span style={{fontFamily: 'sans-serif', fontWeight: 900, fontSize: 44, lineHeight: 1.18, color: UI_INK}} data-speaker={speaker}>
          {text}
        </span>
        <div style={{position: 'absolute', bottom: -22, left: tailX, width: 30, height: 30, background: '#fffdf9', borderRight: `6px solid ${accent}`, borderBottom: `6px solid ${accent}`, transform: 'translateX(-50%) rotate(45deg)'}} />
      </div>
    </div>
  );
};

export const DirectorFXLayer: React.FC<{fx: FXId[]; frame: number}> = ({fx, frame}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {fx.includes('speed_lines') && (
      <g transform="translate(540, 960)" opacity={0.28}>
        {Array.from({length: 28}, (_, i) => {
          const a = ((i / 28) * 360 + ((frame * 4.2 + i * 9) % 8)) * (Math.PI / 180);
          const len = 620 + ((i * 73 + frame * 29) % 280);
          return <line key={i} x1={Math.cos(a) * 280} y1={Math.sin(a) * 280} x2={Math.cos(a) * len} y2={Math.sin(a) * len} stroke="#ff85b3" strokeWidth={i % 3 === 0 ? 7 : 3.5} strokeLinecap="round" />;
        })}
      </g>
    )}
    {fx.includes('hearts') && Array.from({length: 10}, (_, i) => {
      const x = 110 + ((i * 193) % 860) + Math.sin(frame * 0.08 + i) * 32;
      const y = 1780 - ((frame * (4 + (i % 3) * 1.3) + i * 210) % 1680);
      return (
        <path key={i} transform={`translate(${x}, ${y}) scale(${0.5 + (i % 3) * 0.2})`} d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z" fill="#ff5c93" opacity={0.62} />
      );
    })}
    {fx.includes('petals') && Array.from({length: 14}, (_, i) => (
      <ellipse key={i} cx={(i * 113 + frame * 2.5) % 1080} cy={(i * 179 + frame * 3.8) % 1920} rx={12} ry={7} fill="#ffc2d4" opacity={0.85} transform={`rotate(${(frame * 4 + i * 37) % 360}, ${(i * 113 + frame * 2.5) % 1080}, ${(i * 179 + frame * 3.8) % 1920})`} />
    ))}
    {fx.includes('sparkles') && Array.from({length: 12}, (_, i) => {
      const sx = 140 + ((i * 173) % 800);
      const sy = 360 + ((i * 239) % 1000);
      const r = 10 + Math.abs(Math.sin(frame * 0.25 + i)) * 16;
      return <path key={i} transform={`translate(${sx}, ${sy})`} d={`M 0 ${-r} L ${r * 0.28} ${-r * 0.28} L ${r} 0 L ${r * 0.28} ${r * 0.28} L 0 ${r} L ${-r * 0.28} ${r * 0.28} L ${-r} 0 L ${-r * 0.28} ${-r * 0.28} Z`} fill="#ffe14f" opacity={0.85} />;
    })}
  </svg>
);
