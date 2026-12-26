---
name: roblox-3d-animation
description: >-
  Builds consistent Roblox-inspired blocky 3D humanoid characters, hip-pivoted growth/shrink transforms,
  expressive cartoon faces, school/city environments, and comedic physical interactions in Three.js.
  Use when the user asks for Roblox-style 3D animations or blocky comedy stories.
---

# Roblox-Inspired 3D Animation

Proven pattern from Projects 03 (*Brain Editing Reality*) and 04 v1/v2 (*Grades Control Your Height*).

## Character Construction Rules
- **Consistent cuboid proportions:** blocky head (`0.92×0.9×0.88`), torso (`1.04×1.12×0.58`), separate arms (`0.42×0.96×0.46`) and legs (`0.46×0.92×0.48`) with shoes.
- **Hip-pivot legs (`y = 1.0`):** attach leg meshes offset down (`y = -0.46`) inside a pivot group at the hip so `root.scale.setScalar(s)` grows/shrinks characters **straight from the ground plane (`y = 0`) without sinking or floating!**
- **Shoulder-pivot arms (`y = 2.0`):** animate natural opposite walk swings (`±sin(walk)`), waving, pointing, throwing, and desk-slamming.
- **Face expression rig (`setMood`):** support `neutral`, `happy`, `shocked`, `angry`, `smug`, `blank`, and `glow` (cyan anime eyes) + deterministic blinking (`blinkScale()`).
- **Prevent z-fighting:** layer eye white (`z = 0.45`), pupil (`z = 0.465`), specular dot (`z = 0.47`), brow (`z = 0.465`), glasses (`z = 0.485–0.495`), and `eyeGlow` (`z = 0.495`, visible only in `glow` mode).
- **Grounding:** attach a soft radial contact AO shadow disc directly inside `root` at `y = 0.025`.

## Signature Comedy Animations
- **Growth / Shrink transformation:** use `popSpring()` or `lerpFrame()` on `root.scale`; clamp any prop drops with `Math.max(floorY, ...)` so spring overshoot never clips through the floor!
- **Walk / Run cycle:** legs `±0.48 rad`, opposite arms `∓0.36 rad`, vertical body bounce `Math.abs(Math.sin(walk)) * 0.14`.
- **Deadpan turn:** slowly lerp `head.rotation.y` straight toward camera in `blank` mood before throwing a prop or delivering a punchline.
- **Carryover props:** keep signature props (e.g., giant orange backpack, report cards) visually identical across consecutive scenes for story continuity.

## Environment Composition
- Build distinct readable landmarks (e.g., brick school exterior with `BLOX ACADEMY` canvas sign, green chalkboard classroom, dark glowing study dojo).
- Add layered depth: trees/props in midground, drifting sky clouds overhead, reflective courtyard pool + caustics where appropriate.
- Always check **vertical `9:16` framing** with `fov = 44–46` so tall giant characters fit cleanly beneath top kinetic headlines.

Reference working implementation: `~/Videos/Christmas-Short/Projects/grades-height-3d-v2/src/models/schoolCharacters3D.ts`.
