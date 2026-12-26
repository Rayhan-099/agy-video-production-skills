---
name: agy-video-production
description: >-
  Central entry skill for autonomous short-form vertical video production (Instagram Reels / YouTube Shorts)
  using Remotion, Three.js WebGL PBR/GLSL, React/TypeScript, Edge-TTS, Faster-Whisper, and FFmpeg.
---

# AGY Video Production System

This repository is the master runbook for producing polished, code-animated `9:16` (`1080×1920`) Instagram Reels and YouTube Shorts.

## Automatic Skill Selection

1. Always read [`video-director`](./skills/video-director/SKILL.md) and [`knowledge/quality-standards.md`](./knowledge/quality-standards.md) first.
2. Select specialist skills matching the request:
   - Storytelling / hook / pacing → [`short-form-storytelling`](./skills/short-form-storytelling/SKILL.md)
   - Blocky humanoid comedy / school / game stories → [`roblox-3d-animation`](./skills/roblox-3d-animation/SKILL.md)
   - Speed lines / aura / impact frames / glowing eyes → [`anime-inspired-animation`](./skills/anime-inspired-animation/SKILL.md)
   - Procedural 3D rigs, PBR maps, GLSL shaders, reflections → [`threejs-character-animation`](./skills/threejs-character-animation/SKILL.md)
   - Voice casting, pacing, Roblox pitch-shift → [`voiceover-direction`](./skills/voiceover-direction/SKILL.md)
   - Whisper SRT, dynamic word captions, dense SFX, zero-gap audio → [`subtitles-and-sound`](./skills/subtitles-and-sound/SKILL.md)
   - Remotion project setup & frame-deterministic scenes → [`remotion-production`](./skills/remotion-production/SKILL.md)
   - TV-range H.264 encode, loudness mastering, lossless remux → [`ffmpeg-rendering`](./skills/ffmpeg-rendering/SKILL.md)
   - Contact sheets, motion proof strips, glitch/freeze/black QA → [`video-quality-assurance`](./skills/video-quality-assurance/SKILL.md)

## Non-Negotiable Production Rules

- **Real animation only** — never produce a still-image slideshow with zooms.
- **Story clarity first** — a first-time viewer must understand what is happening immediately.
- **Zero visible glitches** — inspect transitions, contacts, z-depth, clipping, and camera paths.
- **Zero silent gaps** — auto-pack narration tightly and reinforce major actions with SFX.
- **No background music by default** unless explicitly requested (when requested, measure LUFS and mix `~15–16 dB` below voice with sidechain ducking).
- **Verify before claiming done** — run `ffprobe`, `blackdetect`, `freezedetect`, `ebur128`, and visually inspect contact sheets and motion strips.
