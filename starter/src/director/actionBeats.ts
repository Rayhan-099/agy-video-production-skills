/**
 * Single-Source-of-Truth Action Beat Timing Map (seconds from start of beat).
 * Shared identically by BOTH Remotion visual animation AND Python SFX synthesis
 * so visual impacts and sound effects stay locked in sync.
 */
import {ActionId} from '../characters/characterSchema';

export interface BeatHit {
  offsetS: number;
  event: 'impact' | 'pop' | 'whoosh' | 'sparkle' | 'shake' | 'tear_start';
  intensity: number; // 0.1..1.0
}

export const ACTION_BEATS: Record<ActionId, BeatHit[]> = {
  idle:       [],
  wave:       [{offsetS: 0.12, event: 'whoosh', intensity: 0.35}],
  point:      [{offsetS: 0.10, event: 'pop', intensity: 0.45}],
  shrug:      [{offsetS: 0.14, event: 'pop', intensity: 0.4}],
  step_back:  [{offsetS: 0.08, event: 'whoosh', intensity: 0.55}, {offsetS: 0.18, event: 'shake', intensity: 0.35}],
  lean_in:    [{offsetS: 0.15, event: 'whoosh', intensity: 0.35}],
  turn:       [{offsetS: 0.12, event: 'whoosh', intensity: 0.4}],
  hold_prop:  [{offsetS: 0.10, event: 'pop', intensity: 0.3}],
  hide_face:  [{offsetS: 0.12, event: 'pop', intensity: 0.35}],
  panic:      [{offsetS: 0.04, event: 'shake', intensity: 0.85}, {offsetS: 0.06, event: 'impact', intensity: 0.7}],
  bow:        [{offsetS: 0.24, event: 'whoosh', intensity: 0.3}],
  nod:        [{offsetS: 0.16, event: 'pop', intensity: 0.3}],
  shake_head: [{offsetS: 0.12, event: 'whoosh', intensity: 0.35}],
  celebrate:  [{offsetS: 0.08, event: 'sparkle', intensity: 0.8}, {offsetS: 0.10, event: 'pop', intensity: 0.6}],
  flop:       [{offsetS: 0.06, event: 'impact', intensity: 0.9}, {offsetS: 0.08, event: 'shake', intensity: 0.75}],
};
