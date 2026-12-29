/**
 * Clean-Room Tokenizer & Validated Parser for AGY `.story` scripts.
 *
 * Example `.story` syntax:
 *   title: The Borrowed Scarf
 *   fps: 30
 *   ---
 *   character: sora preset=sora voice=en-US-AndrewNeural
 *   character: yuki preset=yuki voice=en-US-AvaNeural
 *
 *   [scene=apartment_day time=morning cam=push_in hud="SCARF 0%"]
 *   [actor=yuki expr=deredere act=wave pos=right]
 *   [actor=sora expr=embarrassed act=step_back pos=left sfx=pop]
 *   yuki: "Good morning! Did you sleep well?"
 */
import {ACTIONS, ActionId, EXPRESSIONS, ExpressionId} from '../characters/characterSchema';
import {
  BackgroundId,
  CameraMove,
  CustomCharOverride,
  DirectedActor,
  DirectedBeat,
  FXId,
  SFXId,
  StagePosition,
  StoryboardAST,
  TimeOfDay,
  TransitionType,
} from './storyboardSchema';

const BACKGROUNDS: readonly BackgroundId[] = [
  'apartment_day', 'hallway_pink', 'cafe_mint', 'park_sunny', 'kitchen_indigo', 'sunset_balcony', 'street_dusk',
];
const TIMES: readonly TimeOfDay[] = ['morning', 'day', 'dusk', 'evening', 'night', 'sunset'];
const CAMS: readonly CameraMove[] = ['static', 'push_in', 'pull_out', 'pan_left', 'pan_right', 'close_up', 'wide', 'shake', 'whip'];
const TRANS: readonly TransitionType[] = ['cut', 'whip', 'flash', 'fade'];
const POSITIONS: readonly StagePosition[] = ['left', 'center', 'right', 'far_left', 'far_right'];
const FX_LIST: readonly FXId[] = ['speed_lines', 'hearts', 'sparkles', 'sweat', 'shadow_mood', 'impact_flash', 'petals'];
const SFX_LIST: readonly SFXId[] = ['whoosh', 'pop', 'sparkle', 'buzz', 'sting', 'scratch', 'click', 'boom', 'gasp', 'none'];

export class StoryParseError extends Error {
  constructor(public lineNumber: number, message: string) {
    super(`Line ${lineNumber}: ${message}`);
    this.name = 'StoryParseError';
  }
}

/** Deterministic state-machine tokenizer respecting quoted values (no fragile regex splits). */
export function tokenizeKeyValues(raw: string, lineNumber: number): Record<string, string> {
  const out: Record<string, string> = {};
  let i = 0;
  const n = raw.length;
  while (i < n) {
    while (i < n && /\s/.test(raw[i])) i++;
    if (i >= n) break;
    const kStart = i;
    while (i < n && /[a-zA-Z0-9_]/.test(raw[i])) i++;
    const key = raw.slice(kStart, i).toLowerCase();
    if (!key || raw[i] !== '=') {
      throw new StoryParseError(lineNumber, `expected key=value near "${raw.slice(kStart, kStart + 18)}".`);
    }
    i++; // skip '='
    let val = '';
    if (raw[i] === '"') {
      i++;
      while (i < n && raw[i] !== '"') {
        if (raw[i] === '\\' && i + 1 < n) {
          i++;
          val += raw[i++];
        } else {
          val += raw[i++];
        }
      }
      if (raw[i] !== '"') throw new StoryParseError(lineNumber, `unterminated quote for "${key}".`);
      i++; // skip closing '"'
    } else {
      const vStart = i;
      while (i < n && !/\s/.test(raw[i])) i++;
      val = raw.slice(vStart, i);
    }
    out[key] = val;
  }
  return out;
}

function checkEnum<T extends string>(val: string, list: readonly T[], field: string, line: number): T {
  if (!list.includes(val as T)) {
    throw new StoryParseError(line, `unknown ${field} "${val}". Allowed: ${list.join(', ')}.`);
  }
  return val as T;
}

export function parseDirectorScript(source: string): StoryboardAST {
  const lines = source.replace(/^\uFEFF/, '').replace(/\r/g, '').split('\n');
  const meta: StoryboardAST['meta'] = {title: 'Untitled AGY Story', fps: 30, width: 1080, height: 1920};
  const characters: CustomCharOverride[] = [];
  const beats: DirectedBeat[] = [];

  let inBody = !lines.some((l) => l.trim() === '---');
  let curBg: BackgroundId = 'apartment_day';
  let curTime: TimeOfDay = 'day';
  let curCam: CameraMove = 'push_in';
  let curTrans: TransitionType = 'cut';
  let curHud: string | undefined;
  let curActors: DirectedActor[] = [];
  let curFx: FXId[] = [];
  let curProps: string[] = [];
  let curSfx: SFXId[] = [];
  let curDur: number | undefined;
  let curLine = 1;

  const flushBeat = (speaker?: string, dialogue?: string, forceLine?: number) => {
    const ln = forceLine ?? curLine;
    if (!dialogue && curDur === undefined) return;
    beats.push({
      id: `b${String(beats.length + 1).padStart(2, '0')}`,
      lineNumber: ln,
      background: curBg,
      time: curTime,
      camera: curCam,
      transition: curTrans,
      durationS: curDur,
      speaker,
      dialogue,
      actors: curActors.map((a) => ({...a})),
      fx: [...curFx],
      props: [...curProps],
      sfx: [...curSfx],
      hud: curHud,
    });
    curFx = [];
    curProps = [];
    curSfx = [];
    curDur = undefined;
    curTrans = 'cut';
  };

  for (let idx = 0; idx < lines.length; idx++) {
    const ln = idx + 1;
    const raw = lines[idx].trim();
    if (!raw || raw.startsWith('#')) continue;
    if (!inBody) {
      if (raw === '---') {
        inBody = true;
        continue;
      }
      const sep = raw.indexOf(':');
      if (sep < 1) throw new StoryParseError(ln, `invalid header line "${raw}".`);
      const k = raw.slice(0, sep).trim().toLowerCase();
      const v = raw.slice(sep + 1).trim();
      if (k === 'title') meta.title = v;
      else if (k === 'fps') meta.fps = Number(v) || 30;
      else if (k === 'bgm') meta.bgm = v;
      continue;
    }

    if (raw.toLowerCase().startsWith('character:')) {
      const rest = raw.slice('character:'.length).trim();
      const sp = rest.indexOf(' ');
      const name = (sp > 0 ? rest.slice(0, sp) : rest).toLowerCase();
      const kv = sp > 0 ? tokenizeKeyValues(rest.slice(sp + 1), ln) : {};
      characters.push({
        name,
        preset: kv.preset,
        as: kv.as,
        hair: kv.hair,
        top: kv.top,
        accent: kv.accent,
        voice: kv.voice,
        scale: kv.scale ? Number(kv.scale) : undefined,
        accessories: kv.accessories ? kv.accessories.split(',').filter(Boolean) : undefined,
      });
      continue;
    }

    if (raw.startsWith('[') && raw.endsWith(']')) {
      const kv = tokenizeKeyValues(raw.slice(1, -1), ln);
      curLine = ln;
      if (kv.scene) {
        curBg = checkEnum(kv.scene, BACKGROUNDS, 'scene', ln);
        curActors = []; // fresh scene resets staging
      }
      if (kv.background) curBg = checkEnum(kv.background, BACKGROUNDS, 'background', ln);
      if (kv.time) curTime = checkEnum(kv.time, TIMES, 'time', ln);
      if (kv.cam) curCam = checkEnum(kv.cam, CAMS, 'cam', ln);
      if (kv.transition) curTrans = checkEnum(kv.transition, TRANS, 'transition', ln);
      if (kv.hud !== undefined) curHud = kv.hud;
      if (kv.fx) {
        for (const f of kv.fx.split(',').filter(Boolean)) curFx.push(checkEnum(f, FX_LIST, 'fx', ln));
      }
      if (kv.props) {
        for (const p of kv.props.split(',').filter(Boolean)) curProps.push(p);
      }
      if (kv.sfx) {
        for (const s of kv.sfx.split(',').filter(Boolean)) curSfx.push(checkEnum(s, SFX_LIST, 'sfx', ln));
      }
      if (kv.hold) {
        const d = Number(kv.hold);
        if (!(d >= 0.2 && d <= 10)) throw new StoryParseError(ln, `hold must be 0.2..10s, got "${kv.hold}".`);
        curDur = d;
        flushBeat(undefined, undefined, ln);
      }
      if (kv.actor) {
        const id = kv.actor.toLowerCase();
        const existing = curActors.find((a) => a.id === id);
        const pos = kv.pos ? checkEnum(kv.pos, POSITIONS, 'pos', ln) : existing?.position ?? 'center';
        const expr: ExpressionId = kv.expr ? checkEnum(kv.expr, EXPRESSIONS, 'expr', ln) : existing?.expression ?? 'neutral';
        const act: ActionId = kv.act ? checkEnum(kv.act, ACTIONS, 'act', ln) : existing?.action ?? 'idle';
        const layer = kv.layer !== undefined ? Number(kv.layer) : existing?.layer ?? curActors.length + 1;
        const scale = kv.scale !== undefined ? Number(kv.scale) : existing?.scale;
        const facing = kv.facing === 'left' || kv.facing === '-1' ? -1 : kv.facing === 'right' || kv.facing === '1' ? 1 : existing?.facing;
        const actorObj: DirectedActor = {id, position: pos, layer, expression: expr, action: act, scale, facing, prop: kv.prop ?? existing?.prop};
        if (existing) Object.assign(existing, actorObj);
        else curActors.push(actorObj);
      }
      continue;
    }

    // Dialogue line: speaker: "text"
    const m = raw.match(/^([a-zA-Z0-9_]+)\s*:\s*"(.*)"$/);
    if (m) {
      flushBeat(m[1].toLowerCase(), m[2], ln);
      continue;
    }
    throw new StoryParseError(ln, `unrecognized directive "${raw}".`);
  }

  if (beats.length === 0) {
    throw new StoryParseError(1, 'story produced zero beats.');
  }
  return {meta, characters, beats};
}
