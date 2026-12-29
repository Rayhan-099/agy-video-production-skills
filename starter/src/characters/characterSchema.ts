/**
 * AGY 2D Anime Character Studio — Typed Specification Schema
 * Clean-room MIT implementation inspired by parametric character rigs & layered manga construction.
 */

export type ExpressionId =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'embarrassed'
  | 'shocked'
  | 'confused'
  | 'crying'
  | 'smug'
  | 'nervous'
  | 'romantic'
  | 'jealous'
  | 'yandere'
  | 'deredere';

export const EXPRESSIONS: readonly ExpressionId[] = [
  'neutral', 'happy', 'sad', 'angry', 'embarrassed', 'shocked', 'confused',
  'crying', 'smug', 'nervous', 'romantic', 'jealous', 'yandere', 'deredere',
] as const;

export type ActionId =
  | 'idle'
  | 'wave'
  | 'point'
  | 'shrug'
  | 'step_back'
  | 'lean_in'
  | 'turn'
  | 'hold_prop'
  | 'hide_face'
  | 'panic'
  | 'bow'
  | 'nod'
  | 'shake_head'
  | 'celebrate'
  | 'flop';

export const ACTIONS: readonly ActionId[] = [
  'idle', 'wave', 'point', 'shrug', 'step_back', 'lean_in', 'turn',
  'hold_prop', 'hide_face', 'panic', 'bow', 'nod', 'shake_head', 'celebrate', 'flop',
] as const;

export type HeadShape = 'soft_round' | 'oval_sharp' | 'angular_taper';
export type EyeShape = 'almond' | 'round_bright' | 'sharp_cat' | 'droopy_gentle';
export type HairBackStyle = 'none' | 'bob' | 'long_flow' | 'ponytail' | 'twintails' | 'fluffy';
export type HairFrontStyle = 'tapered_bangs' | 'side_part' | 'spiky_fringe' | 'blunt_hime';
export type OutfitStyle = 'cardigan_skirt' | 'hoodie_jeans' | 'blazer_uniform' | 'sweater_slacks';
export type AccessoryId = 'ribbon_bow' | 'sakura_pin' | 'glasses' | 'scarf' | 'headband' | 'ear_clip' | 'cat_ears';

export interface CharacterSpec {
  id: string;
  displayName: string;
  role?: 'protagonist' | 'tsundere' | 'yandere' | 'deredere' | 'friend' | 'mentor';
  proportions: {
    /** Overall visual scale multiplier (0.72 chibi .. 1.18 tall adult) */
    scale: number;
    /** Vertical torso/leg elongation (0.85 compact .. 1.2 tall slender) */
    heightRatio: number;
    /** Head size relative to body (0.88 slender .. 1.22 chibi) */
    headScale: number;
    headShape: HeadShape;
    shoulderWidth: number; // ~64..92 in rig coords
  };
  colors: {
    skin: string;
    skinShadow: string;
    blush: string;
    hair: string;
    hairHighlight: string;
    hairShadow: string;
    irisTop: string;
    irisBottom: string;
    ink: string; // warm charcoal-brown e.g. #2f2127 (never harsh #000)
    outfitPrimary: string;
    outfitSecondary: string;
    outfitAccent: string;
    bottoms: string;
    shoes: string;
  };
  features: {
    eyeShape: EyeShape;
    eyeSize: number; // 0.85..1.25
    hairBack: HairBackStyle;
    hairFront: HairFrontStyle;
    outfit: OutfitStyle;
    accessories: AccessoryId[];
    /** Outer silhouette stroke px in rig space (interior lines auto-scaled ~0.45x) */
    outlineWidth: number;
    celShadowOpacity: number;
  };
  animation: {
    /** Seconds between blinks (e.g. 2.6..4.0) */
    blinkIntervalS: number;
    /** Phase offset to desynchronize multi-character blinks */
    seed: number;
    breathAmp: number;
    hairSwayAmp: number;
    /** Default voice label used by audio/TTS pipeline */
    voicePreset?: string;
  };
}

export function validateCharacterSpec(spec: CharacterSpec): string[] {
  const errs: string[] = [];
  if (!/^[a-z][a-z0-9_]{1,23}$/.test(spec.id)) {
    errs.push(`Character id "${spec.id}" must match /^[a-z][a-z0-9_]{1,23}$/.`);
  }
  const hex = /^#[0-9a-fA-F]{6}$/;
  for (const [k, v] of Object.entries(spec.colors)) {
    if (!hex.test(v)) errs.push(`Character "${spec.id}": color "${k}"="${v}" must be #rrggbb.`);
  }
  if (spec.proportions.scale < 0.5 || spec.proportions.scale > 1.6) {
    errs.push(`Character "${spec.id}": scale out of bounds (0.5..1.6).`);
  }
  if (spec.features.outlineWidth < 2 || spec.features.outlineWidth > 10) {
    errs.push(`Character "${spec.id}": outlineWidth out of bounds (2..10).`);
  }
  return errs;
}
