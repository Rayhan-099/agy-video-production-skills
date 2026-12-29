import React from 'react';
import {ActionId, CharacterSpec, ExpressionId} from './characterSchema';

export interface CharacterRigProps {
  spec: CharacterSpec;
  frame: number;
  fps?: number;
  /** Elapsed frames inside the current action/shot (drives procedural FX growth!) */
  actionFrame?: number;
  expression: ExpressionId;
  action?: ActionId;
  /** Normalized RMS mouth openness (0..1) from mouthData.ts */
  mouthOpen?: number;
  /** Eye gaze offset (-1..1) */
  eyeLook?: [number, number];
  /** Head tilt in degrees */
  headTiltDeg?: number;
  /** Facing flip (1 = normal, -1 = mirrored) */
  facing?: 1 | -1;
  x?: number;
  y?: number;
  extraScale?: number;
  /** Optional prop SVG rendered pinned inside right hand or chest */
  heldProp?: React.ReactNode;
}

/**
 * 10-Layer Articulated 2D Anime SVG Rig (MIT clean-room implementation)
 * Layer Order:
 *   1. hairBack    2. body + two-segment articulated arms/legs   3. neck
 *   4. face/ears/blush/half-shadow   5. eyes/lids/iris   6. eyebrows
 *   7. mouth (RMS + locked)   8. hairFront/gloss/side-locks   9. accessories
 *  10. foregroundFX (waterfall tears, sweatdrop, hearts, sparkles, anger vein, ?)
 */
export const CharacterRig2D: React.FC<CharacterRigProps> = ({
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
  y = 1120,
  extraScale = 1,
  heldProp,
}) => {
  const {colors: C, proportions: P, features: F, animation: A} = spec;
  const ink = C.ink;
  const ow = F.outlineWidth;
  const iw = Math.max(1.6, ow * 0.46); // two-tier line weight: interior folds ~46% outer
  const t = frame / fps;
  const at = actionFrame / fps;

  // Motion primitives
  const breath = Math.sin(t * 2.2 + A.seed) * A.breathAmp;
  const hairSway = Math.sin(t * 1.9 + A.seed * 0.7) * A.hairSwayAmp;
  const blinkMod = (t + A.seed * 1.31) % A.blinkIntervalS;
  const isBlink = blinkMod < 0.11 && !['shocked', 'yandere', 'crying', 'confused'].includes(expression);

  const trembleX =
    expression === 'nervous' || expression === 'jealous' || expression === 'yandere' || action === 'panic'
      ? Math.sin(frame * 1.85 + A.seed) * (action === 'panic' ? 4.5 : 2.0)
      : 0;

  let bodyBounce = breath;
  let bodyTilt = 0;
  let shiftX = 0;
  // Two-segment arm angles [shoulderDeg, elbowDeg] in SVG y-down space (+left out/up, -right out/up)
  let armL: [number, number] = [14 + Math.sin(t * 1.8 + A.seed) * 3, -12];
  let armR: [number, number] = [-14 - Math.sin(t * 1.8 + A.seed) * 3, 12];
  let dynamicHeadTilt = headTiltDeg;

  if (action === 'wave') {
    armR = [-132 + Math.sin(t * 11) * 16, -24 + Math.cos(t * 11) * 10];
    dynamicHeadTilt += 4;
  } else if (action === 'point') {
    armL = [86, -10];
    bodyTilt = -2.5;
  } else if (action === 'shrug') {
    armL = [48, -76];
    armR = [-48, 76];
    bodyBounce -= 8;
    dynamicHeadTilt += 5;
  } else if (action === 'step_back') {
    shiftX = -Math.min(1, at * 3.5) * 44;
    bodyTilt = -4;
    armL = [34, -46];
    armR = [-34, 46];
  } else if (action === 'lean_in') {
    shiftX = Math.min(1, at * 3.2) * 30;
    bodyTilt = 4.5;
    dynamicHeadTilt -= 6;
  } else if (action === 'turn') {
    dynamicHeadTilt += Math.sin(Math.min(1, at * 3) * Math.PI * 0.5) * 7;
  } else if (action === 'hold_prop') {
    armL = [-18, -62];
    armR = [18, 62];
  } else if (action === 'hide_face') {
    armL = [-28, -112];
    armR = [28, 112];
    bodyBounce += 6;
  } else if (action === 'panic') {
    armL = [138 + Math.sin(t * 16) * 14, -18];
    armR = [-138 - Math.sin(t * 16) * 14, 18];
    bodyBounce += Math.abs(Math.sin(t * 12)) * -10;
  } else if (action === 'bow') {
    bodyTilt = Math.sin(Math.min(1, at * 2.2) * Math.PI) * 16;
    dynamicHeadTilt += Math.sin(Math.min(1, at * 2.2) * Math.PI) * 12;
  } else if (action === 'nod') {
    dynamicHeadTilt += Math.sin(at * 14) * 7 * Math.exp(-at * 1.4);
    bodyBounce += Math.abs(Math.sin(at * 7)) * 5 * Math.exp(-at * 1.4);
  } else if (action === 'shake_head') {
    shiftX += Math.sin(at * 22) * 10 * Math.exp(-at * 1.8);
  } else if (action === 'celebrate') {
    armL = [148 + Math.sin(t * 10) * 10, -10];
    armR = [-148 - Math.sin(t * 10) * 10, 10];
    bodyBounce -= Math.abs(Math.sin(t * 8.5)) * 18;
  } else if (action === 'flop') {
    return (
      <g transform={`translate(${x}, ${y + 205 * P.scale * extraScale}) rotate(-86) scale(${P.scale * extraScale * 0.92})`}>
        <rect x={-44} y={135} width={34} height={155} rx={12} fill={C.bottoms} stroke={ink} strokeWidth={ow} />
        <rect x={10} y={135} width={34} height={155} rx={12} fill={C.bottoms} stroke={ink} strokeWidth={ow} />
        <path d="M -72 22 L 72 22 L 78 148 L -78 148 Z" fill={C.outfitPrimary} stroke={ink} strokeWidth={ow} />
        <circle cx={0} cy={-74} r={74} fill={C.skin} stroke={ink} strokeWidth={ow} />
        <path d="M -28 -80 L -14 -66 M -14 -80 L -28 -66 M 14 -80 L 28 -66 M 28 -80 L 14 -66" stroke={ink} strokeWidth={ow} strokeLinecap="round" />
        <path d="M -16 -36 Q 0 -24 16 -36" stroke={ink} strokeWidth={ow * 0.9} fill="none" strokeLinecap="round" />
        <path d="M -82 -82 Q -78 -174 0 -174 Q 78 -174 82 -82 L 50 -114 L 18 -82 L -14 -116 L -48 -82 Z" fill={C.hair} stroke={ink} strokeWidth={ow} />
      </g>
    );
  }

  const S = P.scale * extraScale;
  const hScale = P.headScale;
  const legLen = Math.round(168 * P.heightRatio);
  const torsoH = Math.round(166 * P.heightRatio);
  const torsoY = 30;
  const hipY = torsoY + torsoH;
  const sw = P.shoulderWidth;

  // Jaw shape path (smooth curved quadratic anime contours — no boxy pentagon!)
  const facePath =
    P.headShape === 'oval_sharp'
      ? 'M -74 -86 Q -78 -178 0 -184 Q 78 -178 74 -86 Q 71 -22 30 -2 Q 0 12 -30 -2 Q -71 -22 -74 -86 Z'
      : P.headShape === 'angular_taper'
        ? 'M -76 -88 Q -80 -180 0 -185 Q 80 -180 76 -88 Q 74 -30 34 -4 Q 0 11 -34 -4 Q -74 -30 -76 -88 Z'
        : 'M -82 -84 Q -86 -180 0 -185 Q 86 -180 82 -84 Q 80 -16 32 2 Q 0 12 -32 2 Q -80 -16 -82 -84 Z';

  // Two-segment articulated arm helper (tucked seamlessly into rounded shoulders)
  const renderArm = (side: -1 | 1, [shDeg, elDeg]: [number, number]) => {
    const sx = side * (sw - 12);
    const upperL = 74 * P.heightRatio;
    const foreL = 68 * P.heightRatio;
    const slvCol = F.outfit === 'cardigan_skirt' ? C.outfitSecondary : C.outfitPrimary;
    return (
      <g transform={`translate(${sx}, ${torsoY + 22}) rotate(${shDeg})`}>
        <rect x={-17} y={-10} width={34} height={upperL + 16} rx={16} fill={slvCol} stroke={ink} strokeWidth={ow * 0.88} />
        <g transform={`translate(0, ${upperL}) rotate(${elDeg})`}>
          <rect x={-14.5} y={-6} width={29} height={foreL + 10} rx={14} fill={slvCol} stroke={ink} strokeWidth={ow * 0.88} />
          {/* Cuff detail (thin interior line) */}
          <line x1={-13} y1={foreL - 10} x2={13} y2={foreL - 10} stroke={C.outfitAccent} strokeWidth={iw * 1.4} />
          {/* Palm + thumb mitten hand */}
          <g transform={`translate(0, ${foreL + 10})`}>
            <ellipse cx={0} cy={4} rx={14} ry={16} fill={C.skin} stroke={ink} strokeWidth={ow * 0.82} />
            <ellipse cx={-side * 11} cy={0} rx={5.5} ry={9} fill={C.skin} stroke={ink} strokeWidth={ow * 0.7} transform={`rotate(${side * 22})`} />
          </g>
        </g>
      </g>
    );
  };

  // Layer 5: Almond Anime Eyes (14 expressions genuinely distinct!)
  const renderEye = (cx: number, side: -1 | 1) => {
    const cy = -70;
    const es = F.eyeSize;
    const gx = eyeLook[0] * 6;
    const gy = eyeLook[1] * 4;
    const isHappyArc = expression === 'deredere' || (expression === 'happy' && mouthOpen < 0.35 && frame % 95 > 70);

    if (isBlink || isHappyArc || expression === 'crying') {
      if (expression === 'crying') {
        return (
          <g>
            <path d={`M ${cx - 22 * es} ${cy + 6} Q ${cx} ${cy - 12} ${cx + 22 * es} ${cy + 6}`} stroke={ink} strokeWidth={ow * 1.1} fill="none" strokeLinecap="round" />
            <path d={`M ${cx - 18 * es} ${cy + 14} Q ${cx} ${cy + 6} ${cx + 18 * es} ${cy + 14}`} stroke={ink} strokeWidth={iw} fill="none" strokeLinecap="round" />
          </g>
        );
      }
      return (
        <path
          d={isHappyArc ? `M ${cx - 22 * es} ${cy + 8} Q ${cx} ${cy - 18 * es} ${cx + 22 * es} ${cy + 8}` : `M ${cx - 21 * es} ${cy + 2} Q ${cx} ${cy + 9} ${cx + 21 * es} ${cy + 2}`}
          stroke={ink} strokeWidth={ow * 1.05} fill="none" strokeLinecap="round"
        />
      );
    }

    const isYan = expression === 'yandere';
    const isShock = expression === 'shocked';
    const isEmbarrassed = expression === 'embarrassed' || expression === 'nervous';
    const isJealous = expression === 'jealous' || expression === 'smug';
    const isRomantic = expression === 'romantic';

    const lookShiftX = isEmbarrassed ? 6 : isJealous ? -5 : gx;
    const lookShiftY = isJealous ? -2 : gy;
    const rx = 21 * es;
    const ry = (isShock ? 25 : isJealous ? 18 : 22) * es;
    const irisRx = (isYan ? 8.5 : isShock ? 9.5 : 13.5) * es;
    const irisRy = (isYan ? 10 : isShock ? 10.5 : 16.5) * es;

    return (
      <g>
        {/* Sclera (open lower rim — almond construction!) */}
        <path
          d={`M ${cx - rx} ${cy + 4} Q ${cx} ${cy - ry - 6} ${cx + rx} ${cy + 2} Q ${cx + rx * 0.72} ${cy + ry * 0.85} ${cx} ${cy + ry * 0.82} Q ${cx - rx * 0.72} ${cy + ry * 0.85} ${cx - rx} ${cy + 4} Z`}
          fill="#ffffff"
        />
        {/* Subtle upper sclera shadow under lash */}
        <path d={`M ${cx - rx + 2} ${cy - 2} Q ${cx} ${cy - ry - 2} ${cx + rx - 2} ${cy - 2} Q ${cx} ${cy - 8} ${cx - rx + 2} ${cy - 2} Z`} fill="#d8ccd4" opacity={0.65} />
        {/* Iris */}
        <ellipse cx={cx + lookShiftX} cy={cy + 3 + lookShiftY} rx={irisRx} ry={irisRy} fill={isYan ? '#4c1638' : C.irisTop} />
        {!isYan && !isShock && (
          <ellipse cx={cx + lookShiftX} cy={cy + 9 + lookShiftY} rx={irisRx * 0.72} ry={irisRy * 0.48} fill={C.irisBottom} opacity={0.9} />
        )}
        {/* Pupil / Heart Pupil for Romantic */}
        {isRomantic ? (
          <path
            transform={`translate(${cx + lookShiftX}, ${cy + 4 + lookShiftY}) scale(${0.42 * es})`}
            d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z"
            fill="#ff4d88"
          />
        ) : (
          <ellipse cx={cx + lookShiftX} cy={cy + 3 + lookShiftY} rx={isYan ? 3.8 : 6.2 * es} ry={isYan ? 4.4 : 7.8 * es} fill={isYan ? '#ff5c93' : ink} />
        )}
        {/* Specular catchlights */}
        {!isYan ? (
          <>
            <circle cx={cx + lookShiftX - 4.5 * es} cy={cy + lookShiftY - 6 * es} r={4.8 * es} fill="#ffffff" />
            <circle cx={cx + lookShiftX + 4.5 * es} cy={cy + lookShiftY + 8 * es} r={2.3 * es} fill="#ffffff" opacity={0.92} />
          </>
        ) : (
          <circle cx={cx + lookShiftX - 1.5} cy={cy + lookShiftY - 1.5} r={2.1} fill="#ffffff" opacity={0.85} />
        )}
        {/* Delicate open lower lid rim (thin!) */}
        <path d={`M ${cx - rx * 0.65} ${cy + ry * 0.76} Q ${cx} ${cy + ry * 0.88} ${cx + rx * 0.65} ${cy + ry * 0.76}`} stroke={ink} strokeWidth={iw * 0.9} fill="none" strokeLinecap="round" opacity={0.75} />
        {/* Thick tapered upper eyelash arc */}
        <path
          d={`M ${cx - rx - 3} ${cy + 2} Q ${cx} ${cy - ry - 10} ${cx + rx + (F.eyeShape === 'sharp_cat' ? 6 : 3)} ${cy + (F.eyeShape === 'droopy_gentle' ? 6 : 0)}`}
          stroke={ink} strokeWidth={ow * 1.4} fill="none" strokeLinecap="round"
        />
      </g>
    );
  };

  // Layer 6: Eyebrows (rendered above bangs at subtle opacity so every emotion reads clearly!)
  const renderBrow = (cx: number, side: -1 | 1) => {
    const by = -103;
    let d = `M ${cx - 18} ${by} Q ${cx} ${by - 6} ${cx + 18} ${by}`;
    if (expression === 'angry' || expression === 'jealous') {
      // Inner ends angled DOWN toward nose, outer ends angled UP
      d = `M ${cx - side * 20} ${by + 8} L ${cx + side * 19} ${by - 8}`;
    } else if (expression === 'sad' || expression === 'crying' || expression === 'nervous' || expression === 'embarrassed') {
      // Inner ends angled UP (worried), outer ends angled DOWN
      d = `M ${cx - side * 20} ${by - 8} L ${cx + side * 19} ${by + 7}`;
    } else if (expression === 'shocked') {
      d = `M ${cx - 18} ${by - 14} Q ${cx} ${by - 23} ${cx + 18} ${by - 14}`;
    } else if (expression === 'confused') {
      d = side === -1 ? `M ${cx - 18} ${by - 13} Q ${cx} ${by - 22} ${cx + 18} ${by - 10}` : `M ${cx - 18} ${by + 3} Q ${cx} ${by + 5} ${cx + 18} ${by + 1}`;
    } else if (expression === 'smug') {
      d = side === 1 ? `M ${cx - 18} ${by - 10} Q ${cx} ${by - 16} ${cx + 18} ${by - 6}` : `M ${cx - 18} ${by + 1} Q ${cx} ${by - 2} ${cx + 18} ${by + 3}`;
    } else if (expression === 'yandere') {
      d = `M ${cx - 18} ${by + 3} Q ${cx} ${by - 1} ${cx + 18} ${by + 3}`;
    }
    return (
      <g opacity={0.92}>
        {/* Soft hairline halo so dark brows stay legible across dark hair bangs */}
        <path d={d} stroke={C.skin} strokeWidth={iw * 3.1} fill="none" strokeLinecap="round" opacity={0.45} />
        <path d={d} stroke={ink} strokeWidth={iw * 2.1} fill="none" strokeLinecap="round" />
      </g>
    );
  };

  // Layer 7: Mouth (RMS speech + locked expressive mouths!)
  const renderMouth = () => {
    const my = -22;
    if (expression === 'shocked' || expression === 'crying') {
      return <ellipse cx={0} cy={my + 2} rx={13} ry={14 + mouthOpen * 8} fill="#7a243b" stroke={ink} strokeWidth={iw * 1.7} />;
    }
    if (expression === 'embarrassed') {
      return <path d={`M -16 ${my} Q -8 ${my - 7} 0 ${my} Q 8 ${my + 7} 16 ${my - 2}`} stroke={ink} strokeWidth={iw * 1.7} fill="none" strokeLinecap="round" />;
    }
    if (expression === 'yandere') {
      return <path d={`M -20 ${my - 2} Q 0 ${my + 12} 20 ${my - 2}`} stroke={ink} strokeWidth={iw * 1.7} fill="#ffffff" strokeLinecap="round" />;
    }
    if (expression === 'jealous' || expression === 'angry') {
      return <path d={`M -16 ${my + 5} Q 0 ${my - 5} 16 ${my + 5}`} stroke={ink} strokeWidth={iw * 1.7} fill="none" strokeLinecap="round" />;
    }
    if (mouthOpen > 0.16) {
      return <ellipse cx={0} cy={my} rx={11 + mouthOpen * 7} ry={5 + mouthOpen * 13} fill="#8a2b46" stroke={ink} strokeWidth={iw * 1.65} />;
    }
    if (expression === 'deredere' || expression === 'happy' || expression === 'romantic') {
      return <path d={`M -18 ${my - 4} Q 0 ${my + 14} 18 ${my - 4}`} stroke={ink} strokeWidth={iw * 1.7} fill="#f79bb2" strokeLinecap="round" />;
    }
    if (expression === 'smug') {
      return <path d={`M -14 ${my + 1} Q 6 ${my + 5} 20 ${my - 7}`} stroke={ink} strokeWidth={iw * 1.7} fill="none" strokeLinecap="round" />;
    }
    if (expression === 'sad' || expression === 'nervous') {
      return <path d={`M -14 ${my + 4} Q 0 ${my - 4} 14 ${my + 4}`} stroke={ink} strokeWidth={iw * 1.6} fill="none" strokeLinecap="round" />;
    }
    if (expression === 'confused') {
      return <circle cx={4} cy={my + 2} r={7} fill="#8a2b46" stroke={ink} strokeWidth={iw * 1.6} />;
    }
    return <path d={`M -12 ${my} Q 0 ${my + 4} 12 ${my}`} stroke={ink} strokeWidth={iw * 1.6} fill="none" strokeLinecap="round" />;
  };

  // Waterfall cry progress (smooth procedural path trim!)
  const cryLen = expression === 'crying' ? Math.min(1, Math.max(0.08, actionFrame / 10)) : 0;

  return (
    <g transform={`translate(${x + shiftX + trembleX}, ${y + bodyBounce}) scale(${facing * S}, ${S}) rotate(${bodyTilt})`}>
      {/* LAYER 1: Hair Back */}
      <g transform={`translate(0, 0) scale(${hScale})`}>
        {F.hairBack === 'long_flow' && (
          <path d={`M -88 -120 Q ${-108 + hairSway} 60 ${-92 + hairSway * 1.4} 245 Q 0 268 ${92 + hairSway * 1.4} 245 Q ${108 + hairSway} 60 88 -120 Z`} fill={C.hair} stroke={ink} strokeWidth={ow} />
        )}
        {F.hairBack === 'bob' && (
          <path d={`M -92 -120 Q ${-106 + hairSway * 0.6} -10 ${-96 + hairSway} 52 Q 0 66 ${96 + hairSway} 52 Q ${106 + hairSway * 0.6} -10 92 -120 Z`} fill={C.hair} stroke={ink} strokeWidth={ow} />
        )}
        {F.hairBack === 'twintails' && (
          <>
            <path d={`M -72 -136 Q ${-134 + hairSway} -10 ${-114 + hairSway * 1.3} 145 Q -90 120 -68 -60 Z`} fill={C.hair} stroke={ink} strokeWidth={ow} />
            <path d={`M 72 -136 Q ${134 + hairSway} -10 ${114 + hairSway * 1.3} 145 Q 90 120 68 -60 Z`} fill={C.hair} stroke={ink} strokeWidth={ow} />
          </>
        )}
        {F.hairBack === 'ponytail' && (
          <path d={`M 48 -150 Q ${128 + hairSway} -80 ${110 + hairSway * 1.5} 120 Q 72 80 56 -90 Z`} fill={C.hair} stroke={ink} strokeWidth={ow} />
        )}
      </g>

      {/* LAYER 2: Body, Legs, Outfit & Two-Segment Articulated Arms */}
      <g>
        {/* Legs & shoes */}
        <rect x={-44} y={hipY - 12} width={34} height={legLen} rx={12} fill={F.outfit === 'cardigan_skirt' ? C.skin : C.bottoms} stroke={ink} strokeWidth={ow} />
        <rect x={10} y={hipY - 12} width={34} height={legLen} rx={12} fill={F.outfit === 'cardigan_skirt' ? C.skin : C.bottoms} stroke={ink} strokeWidth={ow} />
        {F.outfit === 'cardigan_skirt' && (
          <>
            <rect x={-44} y={hipY + legLen - 78} width={34} height={68} rx={6} fill="#ffffff" stroke={ink} strokeWidth={ow * 0.85} />
            <rect x={10} y={hipY + legLen - 78} width={34} height={68} rx={6} fill="#ffffff" stroke={ink} strokeWidth={ow * 0.85} />
          </>
        )}
        <ellipse cx={-27} cy={hipY + legLen - 6} rx={22} ry={13} fill={C.shoes} stroke={ink} strokeWidth={ow * 0.9} />
        <ellipse cx={27} cy={hipY + legLen - 6} rx={22} ry={13} fill={C.shoes} stroke={ink} strokeWidth={ow * 0.9} />

        {/* Skirt or Hoodie/Uniform Torso */}
        {F.outfit === 'cardigan_skirt' && (
          <>
            <path d={`M ${-sw * 0.72} ${hipY - 36} L ${sw * 0.72} ${hipY - 36} L ${sw * 1.02} ${hipY + 86} L ${-sw * 1.02} ${hipY + 86} Z`} fill={C.bottoms} stroke={ink} strokeWidth={ow} />
            {[-28, 0, 28].map((px) => (
              <line key={px} x1={px} y1={hipY - 26} x2={px * 1.35} y2={hipY + 82} stroke={ink} strokeWidth={iw} opacity={0.55} />
            ))}
          </>
        )}

        {/* Continuous rounded shoulders & torso (no floating doll-joint seam!) */}
        {!['hide_face', 'hold_prop', 'shrug', 'celebrate', 'panic', 'wave', 'point'].includes(action) && (
          <>
            {renderArm(-1, armL)}
            {renderArm(1, armR)}
          </>
        )}

        <path d={`M ${-sw + 10} ${torsoY + 2} Q ${-sw + 16} ${torsoY - 12} 0 ${torsoY - 12} Q ${sw - 16} ${torsoY - 12} ${sw - 10} ${torsoY + 2} L ${sw - 2} ${hipY - 8} L ${-sw + 2} ${hipY - 8} Z`} fill={C.outfitPrimary} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        {/* Cel shadow right strip */}
        <path d={`M ${sw * 0.34} ${torsoY - 1} L ${sw - 10} ${torsoY + 4} L ${sw - 2} ${hipY - 10} L ${sw * 0.42} ${hipY - 10} Z`} fill={ink} opacity={F.celShadowOpacity} />

        {/* Outfit details (thin interior lines!) */}
        {F.outfit === 'hoodie_jeans' && (
          <>
            <path d={`M -44 ${hipY - 68} L 44 ${hipY - 68} L 38 ${hipY - 22} L -38 ${hipY - 22} Z`} fill={C.outfitSecondary} stroke={ink} strokeWidth={iw} />
            <line x1={-14} y1={torsoY + 8} x2={-16} y2={torsoY + 72} stroke="#ffffff" strokeWidth={ow * 0.8} strokeLinecap="round" />
            <line x1={14} y1={torsoY + 8} x2={16} y2={torsoY + 72} stroke="#ffffff" strokeWidth={ow * 0.8} strokeLinecap="round" />
          </>
        )}
        {F.outfit === 'cardigan_skirt' && (
          <>
            <path d={`M -28 ${torsoY - 4} L 0 ${torsoY + 38} L 28 ${torsoY - 4} Z`} fill="#ffffff" stroke={ink} strokeWidth={iw} />
            <path d={`M -16 ${torsoY + 12} L 0 ${torsoY + 24} L 16 ${torsoY + 12} L 10 ${torsoY + 42} L 0 ${torsoY + 34} L -10 ${torsoY + 42} Z`} fill={C.outfitAccent} stroke={ink} strokeWidth={iw * 1.1} />
          </>
        )}
        {F.outfit === 'blazer_uniform' && (
          <>
            <path d={`M -34 ${torsoY - 2} L 0 ${torsoY + 70} L 34 ${torsoY - 2} Z`} fill="#ffffff" stroke={ink} strokeWidth={iw} />
            <path d={`M -8 ${torsoY + 10} L 8 ${torsoY + 10} L 6 ${torsoY + 62} L 0 ${torsoY + 72} L -6 ${torsoY + 62} Z`} fill={C.outfitAccent} stroke={ink} strokeWidth={iw} />
            {[84, 114].map((by) => <circle key={by} cx={0} cy={torsoY + by} r={5} fill="#facc15" stroke={ink} strokeWidth={iw} />)}
          </>
        )}

        {/* Active gesture arms rendered IN FRONT of torso */}
        {['hide_face', 'hold_prop', 'shrug', 'celebrate', 'panic', 'wave', 'point'].includes(action) && (
          <>
            {renderArm(-1, armL)}
            {renderArm(1, armR)}
          </>
        )}

        {heldProp && <g transform={`translate(0, ${torsoY + 95})`}>{heldProp}</g>}
      </g>

      {/* LAYER 3: Smooth tapered Neck */}
      <g transform={`translate(0, ${torsoY - 4})`}>
        <path d="M -16 -24 L 16 -24 Q 18 4 28 22 L -28 22 Q -18 4 -16 -24 Z" fill={C.skin} stroke={ink} strokeWidth={ow * 0.88} strokeLinejoin="round" />
        <path d="M -16 -20 L 16 -20 Q 15 -2 0 4 Q -15 -2 -16 -20 Z" fill={C.skinShadow} opacity={0.85} />
      </g>

      {/* HEAD GROUP (Layers 4..10 pivot smoothly around neck base!) */}
      <g transform={`translate(0, -10) rotate(${dynamicHeadTilt}) scale(${hScale})`}>
        {/* LAYER 4: Face, Ear Lobes, Soft Blush & Yandere Half-Shadow */}
        <ellipse cx={-78} cy={-60} rx={12} ry={18} fill={C.skin} stroke={ink} strokeWidth={ow * 0.85} />
        <ellipse cx={78} cy={-60} rx={12} ry={18} fill={C.skin} stroke={ink} strokeWidth={ow * 0.85} />
        <path d={facePath} fill={C.skin} stroke={ink} strokeWidth={ow} />

        {/* Subtle cel shadow along jaw/forehead */}
        <path d="M -78 -86 Q -78 -178 0 -182 Q 78 -178 78 -86 L 78 -116 L -78 -116 Z" fill={C.skinShadow} opacity={0.42} />

        {/* Yandere / Jealous Half-Face Shadow Gradient */}
        {(expression === 'yandere' || expression === 'jealous') && (
          <path d="M -82 -82 Q -82 -182 0 -186 Q 82 -182 82 -82 L 82 -52 L -82 -52 Z" fill="#3a2142" opacity={expression === 'yandere' ? 0.56 : 0.32} />
        )}

        {/* Blush + anime hatch lines */}
        {['embarrassed', 'deredere', 'romantic', 'happy', 'nervous', 'crying'].includes(expression) && (
          <g>
            <ellipse cx={-48} cy={-40} rx={22} ry={11} fill={C.blush} opacity={expression === 'embarrassed' || expression === 'romantic' ? 0.56 : 0.28} />
            <ellipse cx={48} cy={-40} rx={22} ry={11} fill={C.blush} opacity={expression === 'embarrassed' || expression === 'romantic' ? 0.56 : 0.28} />
            {(expression === 'embarrassed' || expression === 'romantic' || expression === 'deredere') && (
              <g stroke="#e03a62" strokeWidth={2.5} strokeLinecap="round" opacity={0.72}>
                <line x1={-56} y1={-34} x2={-50} y2={-46} /><line x1={-46} y1={-34} x2={-40} y2={-46} />
                <line x1={40} y1={-34} x2={46} y2={-46} /><line x1={50} y1={-34} x2={56} y2={-46} />
              </g>
            )}
          </g>
        )}

        {/* Minimal nose curve */}
        <path d="M -2 -44 L 3.5 -38 L 0 -36" stroke="#b07c6a" strokeWidth={iw} fill="none" strokeLinecap="round" />

        {/* LAYER 5: Almond Anime Eyes */}
        {renderEye(-34, -1)}
        {renderEye(34, 1)}

        {/* LAYER 7: Mouth (RMS + locked) */}
        {renderMouth()}

        {/* LAYER 8: Hair Front (Feathery Curved Bangs, Side-Locks & Ribbon Sheen!) */}
        {F.hairFront === 'tapered_bangs' && (
          <path
            d="M -92 -82 Q -98 -192 0 -196 Q 98 -192 92 -82 Q 78 -108 66 -88 Q 52 -128 32 -90 Q 16 -132 -2 -86 Q -20 -132 -40 -90 Q -58 -126 -72 -88 Q -84 -108 -92 -82 Z"
            fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
          />
        )}
        {F.hairFront === 'spiky_fringe' && (
          <path
            d="M -92 -86 Q -96 -196 0 -202 Q 96 -196 92 -86 Q 74 -116 58 -86 Q 40 -126 20 -86 Q 4 -130 -16 -84 Q -36 -124 -54 -88 Q -74 -118 -92 -86 Z"
            fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
          />
        )}
        {F.hairFront === 'side_part' && (
          <path
            d="M -92 -82 Q -96 -192 0 -196 Q 96 -192 92 -82 Q 52 -136 8 -108 Q -42 -138 -92 -82 Z"
            fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
          />
        )}
        {F.hairFront === 'blunt_hime' && (
          <path
            d="M -92 -80 Q -96 -192 0 -196 Q 96 -192 92 -80 L 82 -112 Q 0 -106 -82 -112 Z"
            fill={C.hair} stroke={ink} strokeWidth={ow} strokeLinejoin="round"
          />
        )}
        {/* Curved cheek-framing side-locks */}
        <path d={`M -88 -86 Q ${-98 + hairSway * 0.4} -12 ${-72 + hairSway * 0.5} 24 Q -68 -24 -70 -84 Z`} fill={C.hair} stroke={ink} strokeWidth={ow * 0.8} strokeLinejoin="round" />
        <path d={`M 88 -86 Q ${98 + hairSway * 0.4} -12 ${72 + hairSway * 0.5} 24 Q 68 -24 70 -84 Z`} fill={C.hair} stroke={ink} strokeWidth={ow * 0.8} strokeLinejoin="round" />
        {/* Anime ribbon specular highlight arc (soft curved sheen!) */}
        <path d="M -60 -144 Q -24 -168 18 -164 Q 44 -160 62 -144" stroke={C.hairHighlight} strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.48} />
        <path d="M -52 -140 Q -20 -158 14 -155" stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.35} />
        <path d="M -32 -142 Q -30 -126 -28 -114 M 2 -148 Q 3 -130 4 -116 M 34 -142 Q 32 -126 30 -114" stroke={C.hairShadow} strokeWidth={iw} strokeLinecap="round" opacity={0.5} />

        {/* LAYER 8.5: Eyebrows drawn gently OVER bangs so every expression pops! */}
        {renderBrow(-34, -1)}
        {renderBrow(34, 1)}

        {/* LAYER 9: Accessories */}
        {F.accessories.includes('ribbon_bow') && (
          <g transform="translate(64, -158) rotate(24)">
            <path d="M 0 0 L -24 -16 L -18 14 Z" fill={C.outfitAccent} stroke={ink} strokeWidth={ow * 0.8} />
            <path d="M 0 0 L 24 -16 L 18 14 Z" fill={C.outfitAccent} stroke={ink} strokeWidth={ow * 0.8} />
            <circle cx={0} cy={0} r={7.5} fill="#ffffff" stroke={ink} strokeWidth={ow * 0.7} />
          </g>
        )}
        {F.accessories.includes('sakura_pin') && (
          <g transform="translate(-58, -142) rotate(-18)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse key={deg} cx={0} cy={-10} rx={6} ry={10} fill="#ffa6c9" stroke={ink} strokeWidth={iw} transform={`rotate(${deg})`} />
            ))}
            <circle cx={0} cy={0} r={5} fill="#ffe14f" />
          </g>
        )}
        {F.accessories.includes('glasses') && (
          <g stroke={ink} strokeWidth={ow * 0.72} fill="#e0f2fe33">
            <rect x={-58} y={-88} width={44} height={32} rx={8} />
            <rect x={14} y={-88} width={44} height={32} rx={8} />
            <line x1={-14} y1={-72} x2={14} y2={-72} />
          </g>
        )}
        {F.accessories.includes('cat_ears') && (
          <g fill={C.hair} stroke={ink} strokeWidth={ow * 0.9}>
            <path d="M -68 -164 L -86 -222 L -30 -184 Z" />
            <path d="M 68 -164 L 86 -222 L 30 -184 Z" />
            <path d="M -62 -174 L -74 -208 L -40 -186 Z" fill="#ffb3c6" stroke="none" />
            <path d="M 62 -174 L 74 -208 L 40 -186 Z" fill="#ffb3c6" stroke="none" />
          </g>
        )}

        {/* LAYER 10: Foreground Expressive FX */}
        {/* Procedural twin waterfall tears (grow smoothly over ~10 frames!) */}
        {expression === 'crying' && (
          <g>
            <path
              d={`M -44 -56 Q ${-108 + Math.sin(t * 14) * 8} -18 ${-100} ${-56 + 210 * cryLen}`}
              stroke="#7be8ff" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.86}
            />
            <path
              d={`M -44 -56 Q ${-108 + Math.sin(t * 14) * 8} -18 ${-100} ${-56 + 204 * cryLen}`}
              stroke="#e8fcff" strokeWidth={5.5} fill="none" strokeLinecap="round" opacity={0.8}
            />
            <path
              d={`M 44 -56 Q ${108 - Math.sin(t * 14) * 8} -18 ${100} ${-56 + 210 * cryLen}`}
              stroke="#7be8ff" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.86}
            />
            <path
              d={`M 44 -56 Q ${108 - Math.sin(t * 14) * 8} -18 ${100} ${-56 + 204 * cryLen}`}
              stroke="#e8fcff" strokeWidth={5.5} fill="none" strokeLinecap="round" opacity={0.8}
            />
            <circle cx={-100} cy={-56 + 210 * cryLen} r={9} fill="#e0f7ff" />
            <circle cx={100} cy={-56 + 210 * cryLen} r={9} fill="#e0f7ff" />
          </g>
        )}
        {(expression === 'nervous' || expression === 'embarrassed') && (
          <path transform={`translate(76, ${-134 + ((frame * 2.0) % 24)})`} d="M 0 -20 Q 14 4 0 18 Q -14 4 0 -20 Z" fill="#7be8ff" stroke={ink} strokeWidth={iw * 1.4} />
        )}
        {expression === 'angry' && (
          <g transform="translate(62, -138) scale(0.95)" stroke="#ef4444" strokeWidth={7} strokeLinecap="round" fill="none">
            <path d="M -14 -4 Q -4 -4 -4 -14" /><path d="M 14 -4 Q 4 -4 4 -14" />
            <path d="M -14 4 Q -4 4 -4 14" /><path d="M 14 4 Q 4 4 4 14" />
          </g>
        )}
        {(expression === 'romantic' || expression === 'deredere') && (
          <g fill="#ff5c93" opacity={0.9}>
            <path transform={`translate(-84, ${-150 - Math.sin(t * 5) * 10}) scale(0.65)`} d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z" />
            <path transform={`translate(88, ${-170 + Math.cos(t * 5) * 10}) scale(0.5)`} d="M 0 18 C -24 2 -28 -22 -10 -24 C -2 -25 0 -14 0 -10 C 0 -14 2 -25 10 -24 C 28 -22 24 2 0 18 Z" />
          </g>
        )}
        {expression === 'confused' && (
          <text x={-96} y={-148 + Math.sin(t * 6) * 8} fontFamily="sans-serif" fontWeight={900} fontSize={54} fill="#8b5cf6" stroke={ink} strokeWidth={3}>
            ?
          </text>
        )}
        {expression === 'yandere' && (
          <g stroke="#d8b4fe" strokeWidth={4} opacity={0.75}>
            {[-72, -46, -20, 20, 46, 72].map((lx) => (
              <line key={lx} x1={lx} y1={-196} x2={lx} y2={-110} />
            ))}
          </g>
        )}
      </g>
    </g>
  );
};
