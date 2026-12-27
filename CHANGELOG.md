# Changelog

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
