# Changelog

## v1.4.0 — 2026-12-30
- Added **`scripts/audio/compose_anime_ost.py`** (3-act `mido` + `FluidSynth` scene-matched OST composer), **`starter/src/characters/PeakAnimeRig2D.tsx`**, and **`starter/src/director/PeakScenes2D.tsx`**.
- Updated `voiceover-direction` (zero-`rubberband` `MultilingualNeural` voices + native SSML acting direction + warm broadcast EQ + pitch-free `atempo=1.07`), `subtitles-and-sound` (`volume=0.12` subtle OST mix lesson — `0.32` too loud!), and `anime-2d-storytelling` (`97.1 / 100` all-7-above-90 recipe).
- Recorded **Project 13 (`jealousy-scoreboard-2d`)** verified metrics (`97.1 / 100`, all 7/7 `>= 92.9`) in `knowledge/production-history.md`, `knowledge/lessons-learned.md`, and `README.md`.

## v1.3.0 — 2026-12-29
- Added clean-room **AGY 2D Anime Character Studio** (`starter/src/characters/`), **Story Direction DSL** (`starter/src/director/`, `scripts/story/compile_storyboard.py`, `scripts/story/test_storyboard_compiler.py`), **`scripts/audio/align_script.py`**, **`--safe-area`** flag on `scripts/quality-check/qa_verify.sh`, and **11th specialist skill** `skills/anime-2d-storytelling/SKILL.md`.
- Added copyright-clean text-only reference-video analysis (`docs/reference-video-analysis/*.md`) plus `docs/character-system.md`, `docs/story-direction.md`, and `docs/character_expressions_showcase.jpg`.
- Updated `knowledge/lessons-learned.md` (Whisper `SequenceMatcher` alignment, `ACTION_BEATS` shared timing, 10-layer 2D rig/warm ink, `--safe-area`, 6-zone 3D pacing jump `16.6 → 99.2`) and `knowledge/production-history.md` (Projects 10–12: `aiaigasa-tokyo-3d`, `gf-scoreboard-2d`, `pocket-love-3d`).
- Cross-linked `video-director`, `anime-inspired-animation`, and `subtitles-and-sound` to the new modules.

## v1.2.0 — 2026-12-27
- Benchmarked and integrated the strongest engineering, storytelling, staging, and QA ideas from **`blocky-3d-story-video`** (keeping our superior PBR/GLSL, 2D anime, TTS/lip-sync/MIDI, and Chrome 158 `--gl=swangle` stack untouched).
- Added 4 tested, zero-OpenCV Python tools:
  - `scripts/quality-check/qa_metrics.py` — quantitative style & retention scorer (`detail`, `camera`, `pacing`, `arc`, `sound`, `stability`, optional `--whisper` narration) + `70% measured + 30% visual` (`>= 85` Goal) CSV logger.
  - `scripts/audio/voice_check.py` — audits pace (`~188 WPM`), pauses (`~0.36 s`), clipping, speech dBFS, and SNR.
  - `scripts/audio/tighten_pauses.py` — trims only `< -50 dBFS` silent gaps (`70 ms` margin, `8 ms` crossfades) without touching speech.
  - `scripts/story/script_check.py` — validates **12-Part Viral World Story**, **Time-Travel/POV Comedy**, and **Short Reel** pacing/structure.
- Added `templates/world-story-12-part.md` (12-part blueprint + 10-item fresh-eyes visual rubric).
- Added 10 **CC0 1.0 Public Domain** foley WAVs (`assets/sfx-cc0/` with `credits.json` in personal repo; metadata credits only in public repo). Zero proprietary sounds copied.
- Upgraded `short-form-storytelling`, `roblox-3d-animation`, `threejs-character-animation`, `voiceover-direction`, `video-quality-assurance`, and `knowledge/lessons-learned.md` with the 3 Golden Staging Laws, close-up `<= 8%` push-in math, chin `<= 62%` safety, `GradeShader` post chain, night bloom cap, day-sky haze, `0.03*S` drawn face polish, and batch storyboard rules.

## v1.1.0 — 2026-12-27
- Added verified production findings from **Project 05 (`raj-reva-3d`)**, **Project 05b (`leo-chloe-3d` rename edition)**, and **Project 06 (`cat-ears-anime-2d` 2D anime comedy Reel)**.
- Added **Workflow E** (Full 2D cel-shaded anime SVG rigs + live RMS lip-sync `mouthData.ts` + original `mido`/`FluidSynth` score) and **Workflow F** (Incremental character rename & audio re-pack with `CUES` slot-fit + full vs partial re-render rule).
- Updated `anime-inspired-animation`, `voiceover-direction`, `subtitles-and-sound`, and `video-quality-assurance` with 4-voice Roblox & anime casting presets, exact `volume=0.30` (`-10.46 dB`) normalized BGM mixing, FFmpeg `f32le` Whisper decode workaround, and the zero-leftover character-rename audit.
- Added reusable `scripts/audio/build_lip_sync.py` RMS mouth-envelope generator for 2D Remotion projects.

## v1.0.0 — 2026-12-26
- Initial repository creation distilled from verified audits of Projects 01 (v1 & v2), 02, 03, and 04 (v1 & v2).
- Added 10 AGY-discoverable specialist skills under `skills/*/SKILL.md` registered via `~/.gemini/config/skills.json`.
- Added verified knowledge base (`production-history.md`, `proven-workflows.md`, `lessons-learned.md`, `technical-architecture.md`, `quality-standards.md`).
- Added mandatory 7-point quality gate covering story clarity, zero glitches, audio continuity, richer sound design, scene-appropriate PBR/GLSL materials, and visual priority hierarchy.
- Added 5 planning templates under `templates/` and 4 verified helper scripts under `scripts/`.
- Documented V2 audio lessons (auto-packing voice-locked `sceneTimings.ts`, measuring LUFS before mixing BGM, and `rubberband` high-pitch Roblox storyteller voice preset).
