# Mandatory Quality Standards & Final Quality Gate

Permanent standards for **every** future video unless explicitly overridden by the user.

## Priority Stack
1. **Clear storytelling**
2. **Consistent character animation**
3. **Smooth motion**
4. **Excellent lighting**
5. **Detailed materials**
6. **Rich sound design**
7. **Cinematic composition**
8. **Stable rendering**
9. **Consistent pacing**

Never sacrifice story clarity or animation stability just to add extra visual effects.

## 1. Story Clarity — Zero Confusing Storylines
- Establish the main character, situation, and objective immediately.
- Every scene must connect logically to the previous scene (clear cause → effect).
- Maintain consistent character motivations, proportions, colors, and props.
- Never introduce random events without visual/verbal explanation.
- Keep narration synchronized with what viewers see.
- Avoid unnecessary subplots or bloated casts.
- **Litmus test:** Someone watching for the first time *without* reading the prompt must fully understand the story and twist.

## 2. Animation Stability — Zero Visible Glitches
Prevent and inspect for:
- Character mesh clipping, intersecting limbs, floating/disconnected objects
- Broken joints/rigs, sudden position jumps, flickering geometry, z-fighting
- Texture glitches, missing assets, camera clipping through geometry
- Unintended black frames, frozen holds (`>0.5 s`), inconsistent character appearance
- Always inspect **transitions between scenes**, not just middle frames.

## 3. Audio Continuity — Zero Silent Gaps
- Auto-pack narration tightly with purposeful `0.15–0.35 s` breathing beats (NO accidental multi-second dead air!).
- Fill transitions with appropriate foley, whooshes, ambience, or subtle impacts.
- Use silence **only** when deliberately designed as a comedic punchline.
- Measure stem LUFS before mixing; prevent narration clipping or masking.

## 4. Richer Sound Design
- Layer purposeful foley, footsteps, cloth/object movement, impacts, whooshes, mechanical/UI cues, character reactions, comedic stingers, and environmental cues.
- Use stereo panning and gain variation where appropriate.
- **Background music stays DISABLED unless explicitly requested.** When requested, measure LUFS first and mix `~15–16 dB` below narration with sidechain ducking.

## 5. Scene-Appropriate 3D Materials & Lighting
Apply PBR and advanced shaders **where they belong** — never indiscriminately:
- **Water scenes:** planar reflection (`Reflector`), caustics shader, damp surrounding roughness.
- **Character close-ups:** subtle warm SSS wrap + Fresnel rim light + crisp eye specular/glow.
- **Night / moody scenes:** exponential fog/mist, volumetric light shafts, strong rim lights.
- **Indoor scenes:** soft `PCFShadowMap` shadows, `aoMap` (`uv1`), contact AO shadow discs, wood/plaster normal maps.
- **Metallic / polished props:** tuned low roughness + metallic contrast + rim highlights.

## 6. Final Delivery Quality Gate (All Must Pass)
- [ ] Story is understandable on first watch without extra explanation.
- [ ] Every scene connects logically with clear cause and effect.
- [ ] No unexplained character or prop changes.
- [ ] Zero visible animation, clipping, z-fighting, or rendering glitches.
- [ ] Zero black frames (`blackdetect`) and zero unintended freezes (`freezedetect`).
- [ ] Zero accidental silent gaps (tight voice-locked timeline).
- [ ] Narration is complete, intelligible (Whisper verified), and caption-synced.
- [ ] Sound effects are appropriately layered and reinforce visual events.
- [ ] BGM is absent unless explicitly requested (if requested, properly ducked below voice).
- [ ] Materials have appropriate surface detail, lighting, shadows, and atmosphere.
- [ ] `1080×1920`, TV-range `yuv420p`, `+faststart`, verified with `ffprobe` & `ebur128`.
- [ ] Contact sheet AND consecutive-frame motion proof strips visually inspected.
