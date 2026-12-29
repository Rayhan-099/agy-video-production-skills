/**
 * AGY Story Direction DSL — Typed Abstract Syntax Tree (AST)
 * Clean-room MIT schema enabling declarative scene direction compiled into Remotion compositions.
 */
import {ActionId, ExpressionId} from '../characters/characterSchema';

export type BackgroundId =
  | 'apartment_day'
  | 'hallway_pink'
  | 'cafe_mint'
  | 'park_sunny'
  | 'kitchen_indigo'
  | 'sunset_balcony'
  | 'street_dusk';

export type TimeOfDay = 'morning' | 'day' | 'dusk' | 'evening' | 'night' | 'sunset';
export type CameraMove =
  | 'static'
  | 'push_in'
  | 'pull_out'
  | 'pan_left'
  | 'pan_right'
  | 'close_up'
  | 'wide'
  | 'shake'
  | 'whip';

export type TransitionType = 'cut' | 'whip' | 'flash' | 'fade';
export type StagePosition = 'left' | 'center' | 'right' | 'far_left' | 'far_right';
export type FXId = 'speed_lines' | 'hearts' | 'sparkles' | 'sweat' | 'shadow_mood' | 'impact_flash' | 'petals';
export type SFXId = 'whoosh' | 'pop' | 'sparkle' | 'buzz' | 'sting' | 'scratch' | 'click' | 'boom' | 'gasp' | 'none';

export interface DirectedActor {
  id: string;
  position: StagePosition;
  layer: number; // higher renders in front
  expression: ExpressionId;
  action: ActionId;
  scale?: number;
  facing?: 1 | -1;
  prop?: string;
}

export interface DirectedBeat {
  id: string;
  lineNumber: number;
  background: BackgroundId;
  time: TimeOfDay;
  camera: CameraMove;
  transition: TransitionType;
  durationS?: number; // explicit hold when silent (or override)
  speaker?: string;
  voice?: string;
  dialogue?: string;
  actors: DirectedActor[];
  fx: FXId[];
  props: string[];
  sfx: SFXId[];
  hud?: string;
}

export interface CustomCharOverride {
  name: string;
  preset?: string;
  as?: string; // role replacement alias
  hair?: string;
  top?: string;
  accent?: string;
  voice?: string;
  scale?: number;
  accessories?: string[];
}

export interface StoryboardAST {
  meta: {
    title: string;
    fps: number;
    width: number;
    height: number;
    bgm?: string;
  };
  characters: CustomCharOverride[];
  beats: DirectedBeat[];
}
