import React from 'react';
import {ActionId, ExpressionId} from './characterSchema';
import {CharacterSpec} from './characterSchema';
export interface PeakCharSpec extends CharacterSpec { clipStyle?: 'crescent_gold' | 'none'; apronColor?: string; }

export interface PeakRigProps {
  notebookTitle?: string;
  spec: PeakCharSpec;
  frame: number;
  fps?: number;
  actionFrame?: number;
  expression: ExpressionId;
  action?: ActionId | 'hold_notebook' | 'hold_ledger' | 'hold_latte' | 'shy_hands' | 'floor_flop';
  mouthOpen?: number;
  eyeLook?: [number, number];
  headTiltDeg?: number;
  facing?: 1 | -1;
  x?: number;
  y?: number;
  scale?: number;
  /** Render close-up upper torso mode */
  idPrefix?: string;
}

/**
 * Peak Studio 10-Layer Illustrated Anime SVG Rig
 * Slender 6.5-head proportions, silky pointed bangs with skin peeking gaps,
 * forehead cast shadow, almond eyes with open lower lids & double speculars,
 * slim articulated arms + finger-hinted hands, thin warm-plum two-tier ink.
 */
export const PeakAnimeRig2D: React.FC<PeakRigProps> = ({
  spec,
  frame,
  fps = 30,
  actionFrame = frame,
  expression,
  action = 'idle',
  mouthOpen = 0,
  eyeLook = [0, 0],
  headTiltDeg = 0,
  facing = 1,
  x = 540,
  y = 1280,
  scale = 1,
  idPrefix = spec.id,
  notebookTitle = 'RULES LIST',
}) => {
  const {colors: C, proportions: P, features: F, animation: A} = spec;
  const ink = C.ink;
  const ow = F.outlineWidth;
  const iw = Math.max(1.2, ow * 0.44); // two-tier line weight: ~44% interior
  const t = frame / fps;
  const at = actionFrame / fps;

  // Deterministic subtle motion primitives (zero static holds!)
  const breath = Math.sin(t * 2.3 + A.seed) * A.breathAmp;
  const hairSway = Math.sin(t * 1.9 + A.seed * 0.8) * A.hairSwayAmp;
  const blinkMod = (t + A.seed * 1.37) % A.blinkIntervalS;
  const isBlink = blinkMod < 0.11 && !['shocked', 'yandere', 'crying', 'confused'].includes(expression);

  const trembleX =
    expression === 'nervous' || expression === 'jealous' || expression === 'yandere' || action === 'panic'
      ? Math.sin(frame * 1.9 + A.seed) * (action === 'panic' ? 4.2 : 1.7)
      : 0;

  let bodyBounce = breath;
  let bodyTilt = 0;
  let shiftX = 0;
  // Slim two-segment arms: [shoulderDeg, elbowDeg] (y-down: +left out/up, -right out/up)
  let armL: [number, number] = [10 + Math.sin(t * 1.7 + A.seed) * 2.5, -8];
  let armR: [number, number] = [-10 - Math.sin(t * 1.7 + A.seed) * 2.5, 8];
  let dynamicHeadTilt = headTiltDeg + Math.sin(t * 1.4 + A.seed) * 1.6;
  let armsInFront = false;

  if (action === 'wave') {
    armR = [-128 + Math.sin(t * 11) * 15, -22 + Math.cos(t * 11) * 10];
    dynamicHeadTilt += 4;
    armsInFront = true;
  } else if (action === 'point') {
    armL = [78, -10];
    bodyTilt = -2.2;
    armsInFront = true;
  } else if (action === 'shrug') {
    armL = [38, -72];
    armR = [-38, 72];
    bodyBounce -= 7;
    dynamicHeadTilt += 4.5;
    armsInFront = true;
  } else if (action === 'step_back') {
    shiftX = -Math.min(1, at * 3.5) * 34;
    bodyTilt = -3.2;
    armL = [26, -42];
    armR = [-26, 42];
  } else if (action === 'lean_in') {
    shiftX = Math.min(1, at * 3.2) * 22;
    bodyTilt = 3.5;
    dynamicHeadTilt -= 5;
  } else if (action === 'turn') {
    dynamicHeadTilt += Math.sin(Math.min(1, at * 3.2) * Math.PI * 0.5) * 6;
  } else if (action === 'hold_notebook' || action === 'hold_ledger') {
    armL = [18, -76];
    armR = [-18, 76];
    armsInFront = false;
  } else if (action === 'hold_latte' || action === 'hold_prop') {
    armL = [18, -76];
    armR = [-18, 76];
    armsInFront = true;
  } else if (action === 'shy_hands') {
    armL = [8, -42];
    armR = [-8, 42];
    bodyBounce += 4;
    dynamicHeadTilt -= 5;
    armsInFront = true;
  } else if (action === 'hide_face') {
    armL = [24, -138];
    armR = [-24, 138];
    bodyBounce += 5;
    armsInFront = true;
  } else if (action === 'panic') {
    armL = [132 + Math.sin(t * 16) * 14, -16];
    armR = [-132 - Math.sin(t * 16) * 14, 16];
    bodyBounce += Math.abs(Math.sin(t * 12)) * -10;
    armsInFront = true;
  } else if (action === 'bow') {
    bodyTilt = Math.sin(Math.min(1, at * 2.2) * Math.PI) * 14;
    dynamicHeadTilt += Math.sin(Math.min(1, at * 2.2) * Math.PI) * 10;
  } else if (action === 'nod') {
    dynamicHeadTilt += Math.sin(at * 13) * 6.5 * Math.exp(-at * 1.4);
    bodyBounce += Math.abs(Math.sin(at * 6.5)) * 4.5 * Math.exp(-at * 1.4);
  } else if (action === 'shake_head') {
    shiftX += Math.sin(at * 20) * 8 * Math.exp(-at * 1.8);
  } else if (action === 'celebrate') {
    armL = [142 + Math.sin(t * 10) * 9, -10];
    armR = [-142 - Math.sin(t * 10) * 9, 10];
    bodyBounce -= Math.abs(Math.sin(t * 8.5)) * 16;
    armsInFront = true;
  } else if (action === 'floor_flop' || action === 'flop') {
    // Classic anime face-down flat flop on the living-room rug!
    return (
      <g transform={`translate(${x}, ${y + 120}) rotate(${Math.sin(t * 9) * 1.1}) scale(${scale * P.scale * 1.05})`}>
        {/* Floor contact shadow */}
        <ellipse cx={0} cy={22} rx={250} ry={22} fill="#2a1d24" opacity={0.18} />
        {/* Flung legs */}
        <path d="M 65 -6 L 205 -12 L 208 16 L 65 20 Z" fill={C.bottoms} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        <path d="M 55 4 L 200 12 L 198 36 L 55 28 Z" fill={C.bottoms} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        <ellipse cx={212} cy={4} rx={18} ry={11} fill={C.shoes} stroke={ink} strokeWidth={ow} />
        <ellipse cx={206} cy={26} rx={18} ry={11} fill={C.shoes} stroke={ink} strokeWidth={ow} />
        {/* Flat torso */}
        <path d="M -85 -22 L 75 -16 L 78 24 L -88 22 Z" fill={C.outfitPrimary} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        <line x1={-60} y1={-4} x2={52} y2={0} stroke={ink} strokeWidth={iw} opacity={0.4} />
        {/* Flung overhead arms */}
        <path d="M -78 -14 L -205 -48 L -198 -28 L -75 2 Z" fill={C.outfitPrimary} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        <path d="M -74 12 L -200 32 L -194 50 L -70 24 Z" fill={C.outfitPrimary} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        <ellipse cx={-208} cy={-38} rx={13} ry={9} fill={C.skin} stroke={ink} strokeWidth={ow * 0.9} />
        <ellipse cx={-204} cy={42} rx={13} ry={9} fill={C.skin} stroke={ink} strokeWidth={ow * 0.9} />
        {/* Head face-down */}
        <ellipse cx={-122} cy={-4} rx={48} ry={40} fill={C.hair} stroke={ink} strokeWidth={ow} />
        <path d="M -154 -22 Q -124 -52 -90 -24 Q -122 -36 -154 -22 Z" fill={C.hairHighlight} opacity={0.4} />
        {/* Dizzy anime puff lines */}
        <g stroke="#e06c8c" strokeWidth={3.5} strokeLinecap="round" opacity={0.85}>
          <line x1={-150} y1={-56 - Math.sin(t * 7) * 5} x2={-166} y2={-78 - Math.sin(t * 7) * 5} />
          <line x1={-122} y1={-62 - Math.cos(t * 7) * 5} x2={-122} y2={-86 - Math.cos(t * 7) * 5} />
          <line x1={-92} y1={-56 - Math.sin(t * 7) * 5} x2={-76} y2={-76 - Math.sin(t * 7) * 5} />
        </g>
      </g>
    );
  }

  // Slender anime rig dimensions (origin at waist/hip center ~0)
  const S = scale * P.scale;
  const hScale = P.headScale;
  const sw = P.shoulderWidth; // ~46 (Hana) .. 58 (Ren)
  const torsoH = Math.round(162 * P.heightRatio);
  const legLen = Math.round(256 * P.heightRatio);
  const torsoY = -torsoH;
  const hipY = 0;

  const isSkirt = F.outfit === 'cardigan_skirt';
  const irisGradId = `${idPrefix}_iris_${expression}`;
  const shadowGradId = `${idPrefix}_yshadow`;
  const foreheadGradId = `${idPrefix}_fshadow`;
  const blushGradId = `${idPrefix}_blush`;

  // Slender multi-point oval anime jaw (delicate chin, soft cheeks)
  const facePath =
    P.headShape === 'oval_sharp'
      ? 'M -52 -74 Q -54 -146 0 -150 Q 54 -146 52 -74 Q 49 -26 22 -4 Q 0 10 -22 -4 Q -49 -26 -52 -74 Z'
      : 'M -55 -76 Q -56 -148 0 -152 Q 56 -148 55 -76 Q 53 -26 24 -4 Q 0 10 -24 -4 Q -53 -26 -55 -76 Z';

  // Slim articulated arm with elbow taper & slender finger-hinted hand
  const renderArm = (side: -1 | 1, [shDeg, elDeg]: [number, number]) => {
    const sx = side * (sw - 6);
    const upperL = 88 * P.heightRatio;
    const foreL = 82 * P.heightRatio;
    const slvCol = F.outfit === 'cardigan_skirt' ? '#fffaf4' : C.outfitPrimary;
    return (
      <g transform={`translate(${sx}, ${torsoY + 18}) rotate(${shDeg})`}>
        {/* Upper slim sleeve */}
        <path
          d={`M -11 -8 Q 0 -15 11 -8 L 10 ${upperL + 4} Q 0 ${upperL + 10} -10 ${upperL + 4} Z`}
          fill={slvCol} stroke={ink} strokeWidth={ow * 0.92} strokeLinejoin="round"
        />
        <g transform={`translate(0, ${upperL}) rotate(${elDeg})`}>
          {/* Slim forearm tapering cleanly to wrist */}
          <path
            d={`M -10 -4 Q 0 -10 10 -4 L 8 ${foreL} Q 0 ${foreL + 4} -8 ${foreL} Z`}
            fill={slvCol} stroke={ink} strokeWidth={ow * 0.92} strokeLinejoin="round"
          />
          {/* Crisp cuff seam (thin interior line) */}
          <line x1={-8.5} y1={foreL - 11} x2={8.5} y2={foreL - 11} stroke={ink} strokeWidth={iw} opacity={0.6} />
          {/* Delicate slender anime hand (oval palm + subtle thumb + finger crease) */}
          <g transform={`translate(0, ${foreL + 11})`}>
            <path
              d="M -7 -10 Q -9 6 -4 14 Q 0 17 4 14 Q 9 6 7 -10 Z"
              fill={C.skin} stroke={ink} strokeWidth={ow * 0.8} strokeLinejoin="round"
            />
            <path
              d={`M ${-side * 6} -6 Q ${-side * 12} -1 ${-side * 8} 6`}
              fill={C.skin} stroke={ink} strokeWidth={ow * 0.72} strokeLinecap="round"
            />
            <line x1={-2} y1={6} x2={-2} y2={13} stroke={ink} strokeWidth={iw * 0.7} opacity={0.45} />
            <line x1={2} y1={6} x2={2} y2={13} stroke={ink} strokeWidth={iw * 0.7} opacity={0.45} />
          </g>
        </g>
      </g>
    );
  };

  // Layer 5: Refined tall-almond anime eye (open lower lid, sclera shadow, gradient iris, tiny pupil)
  const renderEye = (cx: number, side: -1 | 1) => {
    const cy = -58;
    const es = F.eyeSize;
    const gx = eyeLook[0] * 4.5;
    const gy = eyeLook[1] * 3;
    const isHappyArc = expression === 'deredere' || (expression === 'happy' && mouthOpen < 0.3 && frame % 110 > 86);

    if (isBlink || isHappyArc || expression === 'crying') {
      if (expression === 'crying') {
        return (
          <g>
            <path d={`M ${cx - 17 * es} ${cy + 5} Q ${cx} ${cy - 9} ${cx + 17 * es} ${cy + 5}`} stroke={ink} strokeWidth={ow * 1.15} fill="none" strokeLinecap="round" />
            <path d={`M ${cx - 13 * es} ${cy + 11} Q ${cx} ${cy + 5} ${cx + 13 * es} ${cy + 11}`} stroke={ink} strokeWidth={iw} fill="none" strokeLinecap="round" />
          </g>
        );
      }
      return (
        <path
          d={isHappyArc
            ? `M ${cx - 17 * es} ${cy + 6} Q ${cx} ${cy - 13 * es} ${cx + 17 * es} ${cy + 6}`
            : `M ${cx - 16 * es} ${cy + 2} Q ${cx} ${cy + 7} ${cx + 16 * es} ${cy + 2}`}
          stroke={ink} strokeWidth={ow * 1.1} fill="none" strokeLinecap="round"
        />
      );
    }

    const isYan = expression === 'yandere';
    const isShock = expression === 'shocked';
    const isEmb = expression === 'embarrassed' || expression === 'nervous';
    const isJeal = expression === 'jealous' || expression === 'smug';
    const isRom = expression === 'romantic';

    const lx = isEmb ? 4.2 : isJeal ? -3.5 : gx;
    const ly = isJeal ? -1.5 : gy;
    const rx = 16 * es;
    const ry = (isShock ? 18 : isJeal ? 12.5 : isYan ? 13.5 : 15.5) * es;
    const irx = (isYan ? 5.8 : isShock ? 6.8 : 9.8) * es;
    const iry = (isYan ? 6.4 : isShock ? 7.4 : 11.8) * es;

    return (
      <g>
        {/* Soft sclera */}
        <path
          d={`M ${cx - rx} ${cy + 3} Q ${cx} ${cy - ry - 4} ${cx + rx} ${cy + 2} Q ${cx + rx * 0.72} ${cy + ry * 0.78} ${cx} ${cy + ry * 0.74} Q ${cx - rx * 0.72} ${cy + ry * 0.78} ${cx - rx} ${cy + 3} Z`}
          fill="#ffffff"
        />
        {/* Upper sclera cast shadow under thick lash */}
        <path
          d={`M ${cx - rx + 1} ${cy - 1} Q ${cx} ${cy - ry - 1} ${cx + rx - 1} ${cy - 1} Q ${cx} ${cy - 5} ${cx - rx + 1} ${cy - 1} Z`}
          fill="#cbbcc8" opacity={0.62}
        />
        {/* Vertical gradient iris */}
        <ellipse cx={cx + lx} cy={cy + 2 + ly} rx={irx} ry={iry} fill={isYan ? '#45122d' : `url(#${irisGradId})`} />
        {!isYan && !isShock && (
          <ellipse cx={cx + lx} cy={cy + 6.5 + ly} rx={irx * 0.68} ry={iry * 0.42} fill={C.irisBottom} opacity={0.78} />
        )}
        {/* Crisp tiny pupil or glowing rose dot / heart */}
        {isRom ? (
          <path
            transform={`translate(${cx + lx}, ${cy + 2.5 + ly}) scale(${0.31 * es})`}
            d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z"
            fill="#ff4f8b"
          />
        ) : (
          <ellipse cx={cx + lx} cy={cy + 2 + ly} rx={isYan ? 2.5 : 3.9 * es} ry={isYan ? 2.8 : 4.8 * es} fill={isYan ? '#ff5f96' : '#1e1218'} />
        )}
        {/* Specular catchlights */}
        {!isYan ? (
          <>
            <ellipse cx={cx + lx - 3.6 * es} cy={cy + ly - 4.4 * es} rx={3.3 * es} ry={2.7 * es} fill="#ffffff" />
            <circle cx={cx + lx + 3.4 * es} cy={cy + ly + 5.8 * es} r={1.6 * es} fill="#ffffff" opacity={0.92} />
          </>
        ) : (
          <circle cx={cx + lx - 1} cy={cy + ly - 1} r={1.4} fill="#ffd6e6" opacity={0.9} />
        )}
        {/* Delicate open lower lid rim */}
        <path
          d={`M ${cx - rx * 0.6} ${cy + ry * 0.68} Q ${cx} ${cy + ry * 0.78} ${cx + rx * 0.6} ${cy + ry * 0.68}`}
          stroke={ink} strokeWidth={iw * 0.85} fill="none" strokeLinecap="round" opacity={0.72}
        />
        {/* Thick tapered winged upper eyelash */}
        <path
          d={`M ${cx - rx - 1.5} ${cy + 2} Q ${cx} ${cy - ry - 7} ${cx + rx + (F.eyeShape === 'sharp_cat' ? 4.5 : 2)} ${cy + (F.eyeShape === 'droopy_gentle' ? 4 : -0.5)}`}
          stroke={ink} strokeWidth={ow * 1.48} fill="none" strokeLinecap="round"
        />
        {/* Subtle crease fold line above eye */}
        <path
          d={`M ${cx - rx * 0.55} ${cy - ry - 5} Q ${cx} ${cy - ry - 8} ${cx + rx * 0.55} ${cy - ry - 5}`}
          stroke={ink} strokeWidth={iw * 0.75} fill="none" opacity={0.42} strokeLinecap="round"
        />
      </g>
    );
  };

  // Layer 6: Expressive eyebrows layered gently over bangs (accurate angles!)
  const renderBrow = (cx: number, side: -1 | 1) => {
    const by = -86;
    let d = `M ${cx - 14} ${by} Q ${cx} ${by - 4} ${cx + 14} ${by}`;
    if (expression === 'angry' || expression === 'jealous') {
      d = `M ${cx - side * 15} ${by + 6} L ${cx + side * 15} ${by - 5}`;
    } else if (expression === 'sad' || expression === 'crying' || expression === 'nervous' || expression === 'embarrassed') {
      d = `M ${cx - side * 15} ${by - 6} L ${cx + side * 15} ${by + 5}`;
    } else if (expression === 'shocked') {
      d = `M ${cx - 14} ${by - 10} Q ${cx} ${by - 17} ${cx + 14} ${by - 10}`;
    } else if (expression === 'confused') {
      d = side === -1 ? `M ${cx - 14} ${by - 10} Q ${cx} ${by - 16} ${cx + 14} ${by - 7}` : `M ${cx - 14} ${by + 2} Q ${cx} ${by + 3} ${cx + 14} ${by}`;
    } else if (expression === 'smug') {
      d = side === 1 ? `M ${cx - 14} ${by - 8} Q ${cx} ${by - 12} ${cx + 14} ${by - 4}` : `M ${cx - 14} ${by + 1} Q ${cx} ${by - 1} ${cx + 14} ${by + 2}`;
    } else if (expression === 'yandere') {
      d = `M ${cx - 14} ${by + 2} Q ${cx} ${by - 1} ${cx + 14} ${by + 2}`;
    }
    return (
      <g opacity={0.88}>
        <path d={d} stroke={C.skin} strokeWidth={iw * 2.4} fill="none" strokeLinecap="round" opacity={0.35} />
        <path d={d} stroke={ink} strokeWidth={iw * 1.95} fill="none" strokeLinecap="round" />
      </g>
    );
  };

  // Layer 7: Subtle anime mouth + RMS lip-sync
  const renderMouth = () => {
    const my = -20;
    if (expression === 'shocked' || expression === 'crying') {
      return <ellipse cx={0} cy={my + 2} rx={9.5} ry={10.5 + mouthOpen * 6} fill="#8a334a" stroke={ink} strokeWidth={iw * 1.45} />;
    }
    if (expression === 'embarrassed') {
      return <path d={`M -11 ${my} Q -5.5 ${my - 5} 0 ${my} Q 5.5 ${my + 5} 11 ${my - 1.5}`} stroke={ink} strokeWidth={iw * 1.45} fill="none" strokeLinecap="round" />;
    }
    if (expression === 'yandere') {
      return <path d={`M -14 ${my - 1} Q 0 ${my + 9} 14 ${my - 1}`} stroke={ink} strokeWidth={iw * 1.45} fill="none" strokeLinecap="round" />;
    }
    if (expression === 'jealous' || expression === 'angry') {
      return <path d={`M -12 ${my + 3} Q 0 ${my - 4} 12 ${my + 3}`} stroke={ink} strokeWidth={iw * 1.4} fill="none" strokeLinecap="round" />;
    }
    if (mouthOpen > 0.16) {
      return <ellipse cx={0} cy={my} rx={8 + mouthOpen * 5} ry={3.5 + mouthOpen * 9} fill="#9c3f59" stroke={ink} strokeWidth={iw * 1.4} />;
    }
    if (expression === 'deredere' || expression === 'happy' || expression === 'romantic') {
      return <path d={`M -13 ${my - 2.5} Q 0 ${my + 10} 13 ${my - 2.5}`} stroke={ink} strokeWidth={iw * 1.45} fill="#f4a1b8" strokeLinecap="round" />;
    }
    if (expression === 'smug') {
      return <path d={`M -10 ${my + 1} Q 4 ${my + 3} 14 ${my - 5}`} stroke={ink} strokeWidth={iw * 1.45} fill="none" strokeLinecap="round" />;
    }
    if (expression === 'sad' || expression === 'nervous') {
      return <path d={`M -10 ${my + 3} Q 0 ${my - 3} 10 ${my + 3}`} stroke={ink} strokeWidth={iw * 1.4} fill="none" strokeLinecap="round" />;
    }
    if (expression === 'confused') {
      return <circle cx={3} cy={my + 1.5} r={5} fill="#9c3f59" stroke={ink} strokeWidth={iw * 1.4} />;
    }
    return <path d={`M -8.5 ${my} Q 0 ${my + 3} 8.5 ${my}`} stroke={ink} strokeWidth={iw * 1.4} fill="none" strokeLinecap="round" />;
  };

  // Optional hand-held illustrated props rendered seamlessly over arms!
  const renderHeldProp = () => {
    if (action === 'hold_notebook') {
      return (
        <g transform={`translate(0, ${torsoY + 95}) rotate(${Math.sin(t * 2.5) * 2})`}>
          <rect x={-56} y={-44} width={112} height={84} rx={6} fill="#fffdf8" stroke={ink} strokeWidth={ow * 0.95} />
          {/* Spiral rings */}
          {[-42, -26, -10, 6, 22, 38].map((rx) => (
            <circle key={rx} cx={rx} cy={-44} r={4} fill="none" stroke="#887a82" strokeWidth={2.2} />
          ))}
          <text x={0} y={-20} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={12} fill="#e26c8c">
            {notebookTitle}
          </text>
          {[0, 14, 28].map((ly, i) => (
            <g key={ly}>
              <line x1={-36} y1={ly - 4} x2={34} y2={ly - 4} stroke="#d4c9cf" strokeWidth={2} />
              <circle cx={-42} cy={ly - 4} r={3.5} fill={i === 0 ? '#ef4444' : '#cbd5e1'} />
            </g>
          ))}
          {/* Cute fingertips gripping left/right edges */}
          <rect x={-62} y={-6} width={12} height={18} rx={5} fill={C.skin} stroke={ink} strokeWidth={iw * 1.1} />
          <rect x={50} y={-6} width={12} height={18} rx={5} fill={C.skin} stroke={ink} strokeWidth={iw * 1.1} />
        </g>
      );
    }
    if (action === 'hold_ledger') {
      return (
        <g transform={`translate(0, ${torsoY + 88})`}>
          <rect x={-72} y={-50} width={144} height={96} rx={5} fill="#33202e" stroke={ink} strokeWidth={ow} />
          <rect x={-64} y={-42} width={60} height={80} rx={2} fill="#f7eef2" stroke={ink} strokeWidth={iw} />
          <rect x={4} y={-42} width={60} height={80} rx={2} fill="#efe5ea" stroke={ink} strokeWidth={iw} />
          {[-26, -12, 2, 16, 28].map((ly) => (
            <g key={ly}>
              <line x1={-56} y1={ly} x2={-14} y2={ly} stroke="#cc335c" strokeWidth={2.2} opacity={0.8} />
              <line x1={12} y1={ly} x2={54} y2={ly} stroke="#8c7a84" strokeWidth={1.6} opacity={0.65} />
            </g>
          ))}
          <text x={-34} y={-30} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={10} fill="#cc2250">
            #47 ✓
          </text>
          {/* Cute fingertips gripping left/right edges */}
          <rect x={-78} y={-8} width={12} height={22} rx={5} fill={C.skin} stroke={ink} strokeWidth={iw * 1.1} />
          <rect x={66} y={-8} width={12} height={22} rx={5} fill={C.skin} stroke={ink} strokeWidth={iw * 1.1} />
        </g>
      );
    }
    if (action === 'hold_latte') {
      return (
        <g transform={`translate(0, ${torsoY + 82})`}>
          <path d="M -22 -18 L 22 -18 L 16 24 L -16 24 Z" fill="#fffaf4" stroke={ink} strokeWidth={ow * 0.9} />
          <rect x={-26} y={-24} width={52} height={8} rx={3} fill="#e8ded6" stroke={ink} strokeWidth={iw} />
          <ellipse cx={0} cy={-4} rx={12} ry={6} fill="#c99362" opacity={0.75} />
          <path d="M -6 -2 Q 0 5 6 -2" fill="#fffaf4" opacity={0.9} />
        </g>
      );
    }
    return null;
  };

  const cryLen = expression === 'crying' ? Math.min(1, Math.max(0.08, actionFrame / 11)) : 0;

  return (
    <g transform={`translate(${x + shiftX + trembleX}, ${y + bodyBounce}) scale(${facing * S}, ${S}) rotate(${bodyTilt})`}>
      <defs>
        <linearGradient id={irisGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.irisTop} />
          <stop offset="100%" stopColor={C.irisBottom} />
        </linearGradient>
        <linearGradient id={foreheadGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.skinShadow} stopOpacity="0.65" />
          <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={shadowGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#27142b" stopOpacity={expression === 'yandere' ? '0.72' : '0.45'} />
          <stop offset="68%" stopColor="#27142b" stopOpacity={expression === 'yandere' ? '0.48' : '0.18'} />
          <stop offset="100%" stopColor="#27142b" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={blushGradId}>
          <stop offset="0%" stopColor={C.blush} stopOpacity={expression === 'embarrassed' || expression === 'romantic' ? '0.68' : '0.35'} />
          <stop offset="100%" stopColor={C.blush} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground contact shadow */}
      <ellipse cx={0} cy={legLen + 4} rx={58} ry={12} fill="#2d1e26" opacity={0.14} />

      {/* LAYER 1: Back Hair (silky waist-length flow w/ gentle sway) */}
      <g transform={`translate(0, ${torsoY - 8}) scale(${hScale})`}>
        {F.hairBack === 'long_flow' && (
          <>
            <path
              d={`M -58 -102 Q ${-76 + hairSway * 0.7} 75 ${-66 + hairSway * 1.4} 248 Q 0 264 ${66 + hairSway * 1.4} 248 Q ${76 + hairSway * 0.7} 75 58 -102 Z`}
              fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
            />
            <path
              d={`M -34 20 Q ${-38 + hairSway} 130 ${-30 + hairSway * 1.2} 224 M 28 24 Q ${34 + hairSway} 135 ${26 + hairSway * 1.2} 222`}
              stroke={C.hairShadow} strokeWidth={iw * 1.1} fill="none" opacity={0.45}
            />
          </>
        )}
      </g>

      {/* LAYER 2: Slim Legs, Shoes, Tailored Outfit & Articulated Arms */}
      <g>
        {/* Slim natural anime legs */}
        <path
          d={`M -34 ${hipY - 4} L -6 ${hipY - 4} L -10 ${legLen - 6} L -30 ${legLen - 6} Z`}
          fill={isSkirt ? C.skin : C.bottoms} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
        />
        <path
          d={`M 6 ${hipY - 4} L 34 ${hipY - 4} L 30 ${legLen - 6} L 10 ${legLen - 6} Z`}
          fill={isSkirt ? C.skin : C.bottoms} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
        />
        {isSkirt && (
          <>
            <path d={`M -31 ${legLen - 84} L -9 ${legLen - 84} L -10 ${legLen - 6} L -30 ${legLen - 6} Z`} fill="#363848" stroke={ink} strokeWidth={ow * 0.85} />
            <path d={`M 9 ${legLen - 84} L 31 ${legLen - 84} L 30 ${legLen - 6} L 10 ${legLen - 6} Z`} fill="#363848" stroke={ink} strokeWidth={ow * 0.85} />
          </>
        )}
        {/* Neat anime loafers / sneakers */}
        <path d={`M -31 ${legLen - 8} Q -19 ${legLen - 16} -7 ${legLen - 6} Q -8 ${legLen + 8} -20 ${legLen + 8} Q -34 ${legLen + 7} -31 ${legLen - 8} Z`} fill={C.shoes} stroke={ink} strokeWidth={ow * 0.9} />
        <path d={`M 7 ${legLen - 6} Q 19 ${legLen - 16} 31 ${legLen - 8} Q 34 ${legLen + 7} 20 ${legLen + 8} Q 8 ${legLen + 8} 7 ${legLen - 6} Z`} fill={C.shoes} stroke={ink} strokeWidth={ow * 0.9} />

        {/* Back arms when resting down */}
        {!armsInFront && (
          <>
            {renderArm(-1, armL)}
            {renderArm(1, armR)}
          </>
        )}

        {/* Pleated Pinafore Skirt (Hana) */}
        {isSkirt && (
          <>
            <path
              d={`M ${-sw + 6} ${hipY - 46} L ${sw - 6} ${hipY - 46} L ${sw + 18} ${hipY + 96} L ${-sw - 18} ${hipY + 96} Z`}
              fill={C.bottoms} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
            />
            {[-28, -10, 10, 28].map((px) => (
              <line key={px} x1={px * 0.8} y1={hipY - 38} x2={px * 1.45} y2={hipY + 92} stroke={ink} strokeWidth={iw} opacity={0.48} />
            ))}
          </>
        )}

        {/* Slender contoured torso / blouse / hoodie */}
        <path
          d={`M ${-sw + 4} ${torsoY + 12} Q ${-sw + 8} ${torsoY - 4} 0 ${torsoY - 4} Q ${sw - 8} ${torsoY - 4} ${sw - 4} ${torsoY + 12} L ${isSkirt ? sw - 12 : sw - 6} ${hipY + 4} L ${isSkirt ? -sw + 12 : -sw + 6} ${hipY + 4} Z`}
          fill={C.outfitPrimary} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
        />
        {/* Subtle right-side cel shadow strip */}
        <path
          d={`M ${sw * 0.36} ${torsoY + 2} L ${sw - 6} ${torsoY + 12} L ${sw - 12} ${hipY + 2} L ${sw * 0.4} ${hipY + 2} Z`}
          fill={ink} opacity={F.celShadowOpacity}
        />

        {/* Outfit details (fine interior lines!) */}
        {F.outfit === 'hoodie_jeans' && (
          <>
            {/* Center zip seam & drawstrings */}
            <line x1={0} y1={torsoY + 6} x2={0} y2={hipY + 2} stroke={ink} strokeWidth={iw} opacity={0.55} />
            <path d={`M -28 ${torsoY - 2} Q 0 ${torsoY + 20} 28 ${torsoY - 2}`} fill="none" stroke={ink} strokeWidth={iw} opacity={0.6} />
            <path d={`M -11 ${torsoY + 6} Q -13 ${torsoY + 38} -11 ${torsoY + 54}`} stroke="#ffffff" strokeWidth={3.2} fill="none" strokeLinecap="round" />
            <path d={`M 11 ${torsoY + 6} Q 13 ${torsoY + 38} 11 ${torsoY + 54}`} stroke="#ffffff" strokeWidth={3.2} fill="none" strokeLinecap="round" />
            <path d={`M -34 ${hipY - 48} L 34 ${hipY - 48} L 30 ${hipY - 10} L -30 ${hipY - 10} Z`} fill={C.outfitSecondary} stroke={ink} strokeWidth={iw} opacity={0.85} />
          </>
        )}
        {F.outfit === 'cardigan_skirt' && (
          <>
            {/* Pinafore straps + crisp cream collar + slim rose ribbon tie */}
            <rect x={-30} y={torsoY - 2} width={14} height={hipY - torsoY - 40} fill={C.bottoms} stroke={ink} strokeWidth={iw} />
            <rect x={16} y={torsoY - 2} width={14} height={hipY - torsoY - 40} fill={C.bottoms} stroke={ink} strokeWidth={iw} />
            <path d={`M -22 ${torsoY - 3} L 0 ${torsoY + 24} L 22 ${torsoY - 3}`} fill="#fffaf4" stroke={ink} strokeWidth={iw * 1.1} />
            <path d={`M -10 ${torsoY + 12} L 0 ${torsoY + 18} L 10 ${torsoY + 12} L 6 ${torsoY + 46} L 0 ${torsoY + 36} L -6 ${torsoY + 46} Z`} fill={C.outfitAccent} stroke={ink} strokeWidth={iw} />
            {/* Thin waist cloth fold */}
            <path d={`M -24 ${hipY - 46} L 24 ${hipY - 46}`} stroke={ink} strokeWidth={iw} opacity={0.5} />
          </>
        )}
        {spec.apronColor && (
          <>
            {/* Mint-teal barista apron */}
            <path d={`M -24 ${torsoY + 32} L 24 ${torsoY + 32} L 32 ${hipY + 86} L -32 ${hipY + 86} Z`} fill={spec.apronColor} stroke={ink} strokeWidth={ow * 0.9} />
            <line x1={-18} y1={torsoY - 2} x2={-18} y2={torsoY + 32} stroke={spec.apronColor} strokeWidth={5} />
            <line x1={18} y1={torsoY - 2} x2={18} y2={torsoY + 32} stroke={spec.apronColor} strokeWidth={5} />
            <rect x={-16} y={hipY + 10} width={32} height={24} rx={3} fill="none" stroke={ink} strokeWidth={iw} opacity={0.6} />
          </>
        )}

        {/* Active arms rendered IN FRONT of torso */}
        {armsInFront && (
          <>
            {renderArm(-1, armL)}
            {renderArm(1, armR)}
          </>
        )}
        {renderHeldProp()}
      </g>

      {/* LAYER 3: Slim Tapered Neck + Soft Chin Shadow */}
      <g transform={`translate(0, ${torsoY - 4})`}>
        <path d="M -11 -26 L 11 -26 Q 12 0 18 14 L -18 14 Q -12 0 -11 -26 Z" fill={C.skin} stroke={ink} strokeWidth={ow * 0.85} />
        <path d="M -11 -24 L 11 -24 L 10 -4 Q 0 2 -10 -4 Z" fill={C.skinShadow} opacity={0.78} />
      </g>

      {/* HEAD GROUP (Layers 4..10 pivot smoothly around neck base!) */}
      <g transform={`translate(0, ${torsoY - 12}) rotate(${dynamicHeadTilt}) scale(${hScale})`}>
        {/* LAYER 4: Ears, Delicate Oval Face, Forehead Cast Shadow, Blush & Atmospheric Half-Shadow */}
        <ellipse cx={-55} cy={-50} rx={8} ry={13} fill={C.skin} stroke={ink} strokeWidth={ow * 0.8} />
        <ellipse cx={55} cy={-50} rx={8} ry={13} fill={C.skin} stroke={ink} strokeWidth={ow * 0.8} />
        <path d={facePath} fill={C.skin} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        {/* Soft cast shadow from bangs onto forehead */}
        <path d="M -53 -68 Q -54 -146 0 -150 Q 54 -146 53 -68 L 53 -88 L -53 -88 Z" fill={`url(#${foreheadGradId})`} />

        {/* Atmospheric half-face vignette for Yandere / Jealous */}
        {(expression === 'yandere' || expression === 'jealous') && (
          <path
            d="M -56 -72 Q -56 -148 0 -152 Q 56 -148 56 -72 L 56 -24 L -56 -24 Z"
            fill={`url(#${shadowGradId})`}
          />
        )}

        {/* Airbrushed radial cheek blush + delicate anime /// hatch */}
        {['embarrassed', 'deredere', 'romantic', 'happy', 'nervous', 'crying'].includes(expression) && (
          <g>
            <ellipse cx={-34} cy={-36} rx={18} ry={9.5} fill={`url(#${blushGradId})`} />
            <ellipse cx={34} cy={-36} rx={18} ry={9.5} fill={`url(#${blushGradId})`} />
            {(expression === 'embarrassed' || expression === 'romantic' || expression === 'deredere') && (
              <g stroke="#e04672" strokeWidth={1.9} strokeLinecap="round" opacity={0.68}>
                <line x1={-40} y1={-32} x2={-36} y2={-40} />
                <line x1={-32} y1={-32} x2={-28} y2={-40} />
                <line x1={28} y1={-32} x2={32} y2={-40} />
                <line x1={36} y1={-32} x2={40} y2={-40} />
              </g>
            )}
          </g>
        )}

        {/* Subtle delicate nose tick */}
        <path d="M -1 -39 L 2.2 -34 L 0 -33" stroke="#b68574" strokeWidth={iw * 1.1} fill="none" strokeLinecap="round" />

        {/* LAYER 5: Almond Anime Eyes */}
        {renderEye(-24, -1)}
        {renderEye(24, 1)}

        {/* LAYER 7: Mouth (RMS + locked) */}
        {renderMouth()}

        {/* LAYER 8: Silky Multi-Strand Bangs w/ Subtle Skin Gaps + Gloss Ribbon + Side-Locks */}
        {F.hairFront === 'tapered_bangs' && (
          <path
            d="M -66 -68 Q -72 -158 0 -164 Q 72 -158 66 -68 Q 58 -92 48 -72 Q 38 -98 26 -72 Q 14 -99 2 -70 Q -12 -99 -24 -72 Q -38 -98 -48 -72 Q -58 -92 -66 -68 Z"
            fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
          />
        )}
        {F.hairFront === 'spiky_fringe' && (
          <path
            d="M -68 -72 Q -70 -162 0 -168 Q 70 -162 68 -72 Q 56 -96 44 -70 Q 30 -100 16 -68 Q 2 -98 -12 -68 Q -28 -100 -42 -70 Q -56 -96 -68 -72 Z"
            fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
          />
        )}
        {F.hairFront === 'side_part' && (
          <path
            d="M -64 -70 Q -68 -158 0 -162 Q 68 -158 64 -70 Q 34 -116 4 -88 Q -28 -118 -64 -70 Z"
            fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
          />
        )}
        {/* Delicate face-framing side-locks curving past chin */}
        <path d={`M -62 -68 Q ${-70 + hairSway * 0.3} -10 ${-50 + hairSway * 0.4} 28 Q -46 -22 -48 -70 Z`} fill={C.hair} stroke={ink} strokeWidth={ow * 0.85} strokeLinejoin="round" />
        <path d={`M 62 -68 Q ${70 + hairSway * 0.3} -10 ${50 + hairSway * 0.4} 28 Q 46 -22 48 -70 Z`} fill={C.hair} stroke={ink} strokeWidth={ow * 0.85} strokeLinejoin="round" />
        {/* Sleek segmented anime hair gloss band */}
        <path d="M -42 -122 Q -22 -136 -6 -126 M 4 -128 Q 22 -138 42 -122" stroke={C.hairHighlight} strokeWidth={8.5} fill="none" strokeLinecap="round" opacity={0.58} />
        <path d="M -36 -120 Q -20 -130 -10 -124 M 10 -125 Q 24 -132 36 -120" stroke="#fff6fa" strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.45} />
        {/* Subtle vertical strand lines */}
        <path d="M -26 -116 L -22 -92 M 0 -122 L 1 -94 M 26 -116 L 22 -92" stroke={C.hairShadow} strokeWidth={iw} strokeLinecap="round" opacity={0.46} />

        {/* LAYER 8.5: Eyebrows softly over bangs */}
        {renderBrow(-24, -1)}
        {renderBrow(24, 1)}

        {/* LAYER 9: Original Character Accessories */}
        {spec.clipStyle === 'crescent_gold' && (
          <g transform="translate(46, -124) rotate(22)">
            <path d="M 0 -12 A 12 12 0 1 0 10 8 A 9 9 0 1 1 0 -12 Z" fill="#f6c85f" stroke={ink} strokeWidth={iw * 1.15} />
            <circle cx={-8} cy={-2} r={2.2} fill="#fff8d6" />
          </g>
        )}
        {F.accessories.includes('glasses') && (
          <g stroke={ink} strokeWidth={ow * 0.72} fill="#d8f0f626">
            <rect x={-41} y={-71} width={31} height={22} rx={6} />
            <rect x={10} y={-71} width={31} height={22} rx={6} />
            <line x1={-10} y1={-60} x2={10} y2={-60} />
          </g>
        )}

        {/* LAYER 10: Foreground Expressive FX */}
        {expression === 'crying' && (
          <g>
            {/* Twin procedural curved waterfall tear streams + sparkling droplets */}
            <path
              d={`M -30 -48 Q ${-88 + Math.sin(t * 14) * 7} -20 ${-82} ${-48 + 185 * cryLen}`}
              stroke="#79e3ff" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.86}
            />
            <path
              d={`M -30 -48 Q ${-88 + Math.sin(t * 14) * 7} -20 ${-82} ${-48 + 180 * cryLen}`}
              stroke="#eefcff" strokeWidth={3.8} fill="none" strokeLinecap="round" opacity={0.85}
            />
            <path
              d={`M 30 -48 Q ${88 - Math.sin(t * 14) * 7} -20 ${82} ${-48 + 185 * cryLen}`}
              stroke="#79e3ff" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.86}
            />
            <path
              d={`M 30 -48 Q ${88 - Math.sin(t * 14) * 7} -20 ${82} ${-48 + 180 * cryLen}`}
              stroke="#eefcff" strokeWidth={3.8} fill="none" strokeLinecap="round" opacity={0.85}
            />
            {[[-92, 16], [-74, 24], [92, 16], [74, 24]].map(([dx, dy], idx) => (
              <circle
                key={idx}
                cx={dx}
                cy={-48 + 185 * cryLen + dy * (0.4 + ((frame + idx * 5) % 10) * 0.08)}
                r={3.5 + (idx % 2) * 1.5}
                fill="#dff9ff"
                opacity={cryLen * 0.9}
              />
            ))}
          </g>
        )}
        {(expression === 'nervous' || expression === 'embarrassed') && (
          <path
            transform={`translate(56, ${-110 + ((frame * 1.8) % 20)})`}
            d="M 0 -15 Q 10 3 0 13 Q -10 3 0 -15 Z"
            fill="#84e2ff" stroke={ink} strokeWidth={iw * 1.2}
          />
        )}
        {expression === 'angry' && (
          <g transform="translate(46, -114) scale(0.75)" stroke="#ef4444" strokeWidth={6} strokeLinecap="round" fill="none">
            <path d="M -12 -3 Q -3 -3 -3 -12" /><path d="M 12 -3 Q 3 -3 3 -12" />
            <path d="M -12 3 Q -3 3 -3 12" /><path d="M 12 3 Q 3 3 3 12" />
          </g>
        )}
        {(expression === 'romantic' || expression === 'deredere') && (
          <g fill="#ff5c93" opacity={0.9}>
            <path transform={`translate(-66, ${-124 - Math.sin(t * 5) * 8}) scale(0.48)`} d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z" />
            <path transform={`translate(68, ${-140 + Math.cos(t * 5) * 8}) scale(0.38)`} d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z" />
          </g>
        )}
        {expression === 'confused' && (
          <text x={-72} y={-118 + Math.sin(t * 6) * 6} fontFamily="sans-serif" fontWeight={900} fontSize={40} fill="#8b5cf6" stroke={ink} strokeWidth={2.2}>
            ?
          </text>
        )}
        {expression === 'yandere' && (
          <g stroke="#d5a6ff" strokeWidth={3} opacity={0.72}>
            {[-48, -30, -12, 12, 30, 48].map((lx) => (
              <line key={lx} x1={lx} y1={-156} x2={lx} y2={-94} />
            ))}
          </g>
        )}
      </g>
    </g>
  );
};
