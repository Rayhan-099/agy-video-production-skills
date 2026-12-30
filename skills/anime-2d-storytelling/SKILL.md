---
name: anime-2d-storytelling
description: >-
  Produces polished, bright pastel-inked 2D anime Reels and Shorts (9:16, 1080×1920 @ 30 FPS)
  using AGY's 10-layer CharacterRig2D, 14 real expressions, 15 animation primitives, declarative
  .story Direction DSL, shared ACTION_BEATS SFX sync, RMS lip-sync, and homophone-free script alignment.
---

# 2D Anime Storytelling (Character Studio + Story Direction DSL)

Use this skill whenever building a **2D anime comedy, romance, dialogue, or slice-of-life vertical Reel**.

## Core Architecture (All Reusable in `starter/src/`)
1. **Character Studio (`starter/src/characters/`):**
   - `characterSchema.ts` — typed `CharacterSpec`, `14` expressions (`neutral`, `happy`, `sad`, `angry`, `embarrassed`, `shocked`, `confused`, `crying`, `smug`, `nervous`, `romantic`, `jealous`, `yandere`, `deredere`), `15` actions (`idle`, `wave`, `point`, `shrug`, `step_back`, `lean_in`, `turn`, `hold_prop`, `hide_face`, `panic`, `bow`, `nod`, `shake_head`, `celebrate`, `flop`).
   - `CharacterRig2D.tsx` — **10-layer occluded SVG rig** (`hairBack → body/two-segment articulated arms → neck → face/ears/blush/half-shadow → almond anime eyes → eyebrows → mouth(RMS+locked) → hairFront/tapered bangs/gloss halo → accessories → foregroundFX`).
   - `presets.ts` — 4 original designs (`SORA`, `YUKI`, `HARU`, `MEI`). Always clone/customize specs so silhouettes, head shapes, hair, and outfits remain distinct across every shot.
2. **Story Direction DSL (`starter/src/director/` + `scripts/story/compile_storyboard.py`):**
   - Write high-level `.story` scripts with `character:` declarations, `[scene= background= time= cam= transition= hud= fx= sfx= actor= expr= act= pos= layer= hold=]`, and `speaker: "dialogue"`.
   - Validate before rendering: `python3 scripts/story/compile_storyboard.py demo.story demo.storyboard.json`.
   - **Shared `ACTION_BEATS` (`starter/src/director/actionBeats.ts`)** keeps impact visuals & SFX timestamps locked identically.
3. **Art Direction Rules (Derived From Reference-Video Technique Analysis):**
   - **Warm charcoal-brown manga ink (`#2d1f24`)**, never harsh pure `#000000`.
   - **Two-tier line weight:** bold outer silhouette outline (`~4.8–5.0 px`); thinner (`~46%`) interior folds, pleats, cuffs, and hair strands.
   - **Almond anime eyes:** thick tapered upper lash arc, delicate open lower rim, subtle sclera shadow, vertical iris with lower crescent highlight, double catchlights.
   - **Foreground/background separation:** keep rooms pastel/desaturated with softer thin borders so characters pop immediately.
   - **Distinct color-coded rooms** (`apartment_day`, `hallway_pink`, `cafe_mint`, `park_sunny`, `kitchen_indigo`, `sunset_balcony`) so every cut registers immediately even on mute and sustains strong tonal arcs (`arc_warmth ~ 1.4+`).
   - **Persistent HUD + speaker-colored manga speech bubbles:** keep faces completely uncovered; never cover chins with bottom captions.
   - **Dynamic camera motion:** pair smooth `push_in` / `pan_left` / `pan_right` (`1.06 → 1.22` zoom) with breathing, blinks, and hair sway to avoid static frames.
4. **Audio, Lip-Sync & Zero-Homophone Captions:**
   - Synthesize distinct pitched voices via `edge-tts` + `rubberband` (preserve comedic contrast between calm/reveal vs excited/panic lines).
   - Emit per-frame RMS `mouthData.ts` directly from the packed narration WAV (`scripts/audio/build_lip_sync.py`) and attribute speech strictly to the active speaker so silent reactors never flap their mouths.
   - Run `python3 scripts/audio/align_script.py words_raw.json script.txt words.json` after Whisper to eliminate proper-noun & homophone typos while keeping exact spoken timestamps.
   - Default to **VO + layered SFX only**; when BGM is requested, peak-normalize to `-1.0 dBFS` and duck cleanly under speech (`-13.5` to `-14.0 LUFS`, `-1.0 dBFS` TP).

## Build Workflow
1. Write `<project>/demo.story` and run `python3 scripts/story/compile_storyboard.py`.
2. Synthesize VO + `ACTION_BEATS`-synced SFX + RMS `mouthData.ts` + `align_script.py` captions; run `scripts/audio/voice_check.py`.
3. Render with `./scripts/render/render_reel.sh <project> <CompId> <name> 2d` (`--concurrency=2`, no `--gl=swangle` needed).
4. Verify with `./scripts/quality-check/qa_verify.sh <final.mp4> <out> --safe-area` and `python3 scripts/quality-check/qa_metrics.py <final.mp4> --whisper`.
5. **Visually inspect** the contact sheet (`--safe-area` red box shows Instagram's uncovered safe zone) and expression sheet before delivery.

## Working Reference Example
See [`examples/anime-director-demo/`](https://github.com/Rayhan-099/agy-video-studio/tree/main/examples/anime-director-demo) in the companion public repository (*The Borrowed Scarf Protocol*).

## Studio-Grade Slender Upgrade (`PeakAnimeRig2D` + `PeakScenes2D` — `97.1 / 100` Recipe)
For tall slender illustrated manga/webtoon proportions (e.g., `6.5`-head characters, thin `3.2–3.4 px` warm-plum ink, silky bangs with forehead skin gaps, segmented hair gloss ribbon, gripping prop fingertips, `floor_flop` rug gag, and 10 cool → dark midnight → golden coral/amber rooms):
- Use [`starter/src/characters/PeakAnimeRig2D.tsx`](../../starter/src/characters/PeakAnimeRig2D.tsx) + [`starter/src/director/PeakScenes2D.tsx`](../../starter/src/director/PeakScenes2D.tsx).
- **Legitimate `90+` across all 7 `qa_metrics.py` categories:**
  1. Author **2 crisp visual cuts per spoken beat** (`~36–38 cuts/min`) alternating distinct room palettes (avoid back-to-back identical dark or gold rooms).
  2. Apply **2-layer parallax (`bg 0.58×`, `fg 1.0×`) with `1.24×` background overscan** so lively sweeps never expose dark frame edges (`motion_median ~ 7.5–7.9`, `static_fraction = 0.0`).
  3. Keep wall signs/chalkboards at `x >= 165` so horizontal pans never clip text along the left margin.
  4. Use **cool pastel opening → dark indigo reveal → warm coral/amber sunset finale** (`arc_warmth ~ 1.42`).
  5. Tuck forearms behind chest-held props (`armsInFront = false`) and draw gripping fingertips on top of the prop edges.
