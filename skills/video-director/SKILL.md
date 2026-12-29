---
name: video-director
description: >-
  Acts as the central creative director for short-form vertical videos (Instagram Reels / YouTube Shorts).
  Use this skill whenever the user asks to create, plan, or rebuild any video, Reel, or animated short.
---

# Video Director

Transform any raw topic into a clear, entertaining, visually polished short-form video plan and route execution to the right specialist skills.

## Automatic Execution Pipeline

1. **Read mandatory quality rules:** [quality-standards.md](../../knowledge/quality-standards.md).
2. **Choose content format** (do not force every topic into one formula):
   - **Roblox-style comedy story** (absurd premise, character twist, slapstick payoff)
   - **Funny fictional scenario** (escalation → unexpected reversal)
   - **Science / interesting fact explainer** (visual metaphor + strict factual accuracy — never invent percentages or false anatomy)
   - **Anime-inspired cinematic short** (training arc, glow eyes, dramatic impact climax)
   - **Miniature / cozy 3D storytelling** (emotional hook, intimate lighting, quiet payoff)
   - **Gaming-inspired animation** (HUD/blocky props, rapid visual match cuts)
3. **Lock story clarity BEFORE coding:**
   - Write a simple **Beginning → Development → Twist/Payoff** outline.
   - Verify a first-time viewer understands the main character, goal, rules, and ending *without* reading the prompt.
   - Keep cast tight (2–4 distinct, visually consistent characters max).
4. **Select specialist skills dynamically** (never duplicate instructions):
   - Always include: `short-form-storytelling`, `voiceover-direction`, `subtitles-and-sound`, `remotion-production`, `ffmpeg-rendering`, `video-quality-assurance`.
   - Add for blocky 3D worlds: `roblox-3d-animation`, `threejs-character-animation`.
   - Add for heightened drama/comedy: `anime-inspired-animation`.
   - Add for full declarative 2D anime stories (10-layer Character Studio + `.story` DSL): `anime-2d-storytelling`.
5. **Choose proven render architecture:**
   - Default for 3D requests: **Remotion + Three.js (`ThreeScene.tsx`) + `proceduralPBR.ts`** (`--gl=swangle`, `30 FPS`).
   - Default for fast vector/motion-graphics explainers: **Remotion + articulated SVG rigs**.
   - **Never** substitute a static image slideshow with zooms for genuine animation.
6. **Follow the audio-first order:** finalize script → synthesize & auto-pack audio (`sceneTimings.ts`) → build 3D/SVG scenes locked to voice → preview 1 still per scene → render full MP4 → finalize TV-range H.264 → run full QA gate.
7. **Post-project learning:** record verified results, glitches, and fixes in `knowledge/` and `CHANGELOG.md`.
