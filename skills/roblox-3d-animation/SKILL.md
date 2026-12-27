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

## 3 Golden Staging & Face Laws (Mandatory)
1. **Faces are alive in every shot:**
   - Speaker's mouth follows the words (`talk` / RMS envelope), **everyone blinks automatically** (3 frames every `2.5–4 s`, staggered per character), expressions swap **on the word that motivates them** (never hold one face > ~1 s), pupils track targets (`look: [x, y]`), and crowds have faces with a matching `mood`.
   - **Drawn canvas face polish:** use **bolder ink strokes (`0.03 * S` instead of `0.022`)** so lines stay crisp in medium/wide shots, add **soft radial cheek blush + subtle nose curve** under flat eyes so faces never look flat, and **lock** extreme mouths (`scream`, `grit`, `teethGrid`, `zigzag`) so talking never overrides them!
2. **Movement is real:** anyone walking/running actually travels across the ground (`to` / `path`), attached props/effects `follow` them, street crowds `walk` (2–3 depth bands!), and the camera tracks with them.
3. **Never stage flat side-on with furniture between characters:** replace side-on table shots with **over-the-shoulder → close-up → front two-shot with furniture low in the frame**.

## Camera Push-In & Safe Framing Math
- **Wide / medium shots:** `15–25%` push-in keeps the frame lively (avoid static camera holds!).
- **Close-ups:** cap push-in at **`<= 8%`** (or gentle sideways drift only) so the **LAST frame** still frames the whole head instead of drifting onto the torso!
- **Caption safety:** keep every character's **chin above `62%` frame height** (caption baseline near `71%`, faces in upper `45%`).
- **Frame density:** aim for **2–3 crowd depth bands** and **≥ 2 props per shot > `1.5 s`** so shots read rich (`~12–14%` edge density), never empty sky/floor.
- **Warm-night color shift:** warm night light turns yellow outfits orange — always render a quick night-look still (and `CastSheet`/`FaceSheet`, max ~5 characters per row) before approving outfits!

## Environment Composition
- Build distinct readable landmarks (e.g., brick school exterior with `BLOX ACADEMY` canvas sign, green chalkboard classroom, dark glowing study dojo).
- Plan **6+ distinct visual beats/locations** across a `60–120 s` story; open new places with a wide/high establishing shot and save low angles for threats.
- Add layered depth: trees/props in midground, drifting sky clouds overhead, reflective courtyard pool + caustics where appropriate.
- Always check **vertical `9:16` framing** with `fov = 44–46` so tall giant characters fit cleanly beneath top kinetic headlines.

Reference working implementation: `~/Videos/Christmas-Short/Projects/grades-height-3d-v2/src/models/schoolCharacters3D.ts`.
