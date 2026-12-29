# AGY 2D Anime Character Studio

A typed, parametric, **10-layer occluded SVG character rig** designed for crisp short-form 9:16 anime storytelling in Remotion. Inspired by layered cutout anime construction and clean-room parametric character customization — zero external artwork or copyrighted assets required.

Source modules:
- [`starter/src/characters/characterSchema.ts`](../starter/src/characters/characterSchema.ts) — typed `CharacterSpec`, `14` expressions, `15` actions, and `validateCharacterSpec()`
- [`starter/src/characters/CharacterRig2D.tsx`](../starter/src/characters/CharacterRig2D.tsx) — 10-layer articulated SVG rig with two-tier warm ink lines, cel shadows, blink/lip-sync, and expression overlays
- [`starter/src/characters/presets.ts`](../starter/src/characters/presets.ts) — 4 original ready-to-use presets (`sora`, `yuki`, `haru`, `mei`)

---

## 10-Layer Occlusion Architecture

Layers render back-to-front inside a single normalized rig coordinate system so hair, limbs, collars, and facial features occlude cleanly without clipping or detached joints:

| Layer | Content | Key Detail |
| :---: | :--- | :--- |
| 1 | Back hair (`hairBack`) | `none`, `bob`, `long_flow`, `ponytail`, `twintails`, `fluffy` with sinusoidal sway |
| 2 | Legs, shoes & torso (`outfit`) | `cardigan_skirt`, `hoodie_jeans`, `blazer_uniform`, `sweater_slacks` + hip breathing pivot |
| 3 | Rear arm (far side) | Two-segment shoulder → elbow → thumb-hand pivot |
| 4 | Neck & collar shadow | Grounded neck cylinder + warm `skinShadow` cel cast shadow |
| 5 | Head / jaw contour (`headShape`) | Multi-point SVG paths (`soft_round`, `oval_sharp`, `angular_taper`) — never plain circles |
| 6 | Eyes & iris (`eyeShape`) | Almond upper lashes with **open lower lid**, upper sclera shadow, radial/vertical iris gradient, twin speculars |
| 7 | Eyebrows | Expressive quadratic curves responding to all 14 expressions |
| 8 | Mouth & lip-sync | Discrete phoneme/RMS mouth swaps driven by per-frame narration amplitude |
| 9 | Front hair & bangs (`hairFront`) | `tapered_bangs`, `side_part`, `spiky_fringe`, `blunt_hime` + side-locks & zigzag specular sheen |
| 10 | Accessories & expression FX | `ribbon_bow`, `sakura_pin`, `glasses`, `scarf`, `headband`, `ear_clip`, `cat_ears` + sweat drops, heart sparkles, yandere half-shadow, procedural twin waterfall tear arcs |

### Two-Tier Line Weight & Warm Ink
- **Outer silhouettes** use `outlineWidth` (typically `4.8–5.0 px` in rig space) with warm charcoal-plum ink (e.g. `#2d1f24`, never harsh `#000000`).
- **Interior details** (collar seams, eyelid creases, nostril dot, blush dashes) auto-scale to `~0.46 × outlineWidth`.

---

## Expression & Action Catalogue

### 14 Distinct Expressions (`ExpressionId`)
`neutral`, `happy`, `sad`, `angry`, `embarrassed`, `shocked`, `confused`, `crying`, `smug`, `nervous`, `romantic`, `jealous`, `yandere`, `deredere`

Each expression visually transforms **eyebrow angle/height, upper/lower eyelid shape, pupil scale & sparkle, blush opacity, mouth shape, and layer-10 mood overlays** (e.g. `yandere` adds a darkened upper-face shadow band + shrunken glowing pupils; `crying` spawns animated procedural twin waterfall tear arcs; `deredere` adds glowing cheek blush + floating heart sparkles).

![AGY 2D Character Expression Showcase](./character_expressions_showcase.jpg)

### 15 Reusable Action Primitives (`ActionId`)
`idle`, `wave`, `point`, `shrug`, `step_back`, `lean_in`, `turn`, `hold_prop`, `hide_face`, `panic`, `bow`, `nod`, `shake_head`, `celebrate`, `flop`

Every action has matching visual-impact timing in [`ACTION_BEATS`](../starter/src/director/actionBeats.ts) so SFX pops, whooshes, shakes, and sparkles fire on the exact same frame offset as the body motion.

---

## 4 Original Presets (`presets.ts`)

| ID | Role | Head Shape | Eye Shape | Hair | Outfit | Default Voice |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `sora` | `protagonist` | `angular_taper` | `almond` | `spiky_fringe` | `hoodie_jeans` | `en-US-AndrewNeural` |
| `yuki` | `deredere` | `oval_sharp` | `sharp_cat` | `long_flow` + `tapered_bangs` | `cardigan_skirt` + `ribbon_bow` | `en-US-AvaNeural` |
| `haru` | `friend` | `angular_taper` | `droopy_gentle` | `side_part` | `blazer_uniform` + `glasses` | `en-US-GuyNeural` |
| `mei` | `tsundere` | `soft_round` | `round_bright` | `twintails` + `blunt_hime` | `cardigan_skirt` + `sakura_pin` | `en-GB-LibbyNeural` |

---

## Minimal Usage in Remotion

```tsx
import {CharacterRig2D} from './characters/CharacterRig2D';
import {YUKI_PRESET} from './characters/presets';

export const Shot: React.FC<{frame: number; fps: number; mouthOpen: number}> = ({
  frame,
  fps,
  mouthOpen,
}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <g transform="translate(540, 1480)">
      <CharacterRig2D
        spec={YUKI_PRESET}
        expression="deredere"
        action="wave"
        mouthOpen={mouthOpen}
        frame={frame}
        fps={fps}
        localTimeS={frame / fps}
      />
    </g>
  </svg>
);
```

Validate custom character definitions before rendering with `validateCharacterSpec(spec)` — checks lowercase ID syntax, `#rrggbb` hex colors, scale bounds (`0.5..1.6`), and stroke bounds (`2..10`).
