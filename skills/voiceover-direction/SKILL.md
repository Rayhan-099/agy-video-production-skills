---
name: voiceover-direction
description: >-
  Directs, synthesizes, audits, and pitches expressive creator narration using edge-tts and FFmpeg rubberband,
  preventing robotic cadence and silent gaps. Use whenever generating or refining narration for a video.
---

# Voiceover Direction

Voice quality makes or breaks short-form retention.

## Available Verified Voices (Project Venv: `~/Videos/Christmas-Short/.venv/bin/python`)
From our 6-voice audition on `"THIS ANIMAL POOPS MINECRAFT BLOCKS. I'm not joking."`:
- **`en-US-AndrewNeural`** *(default winner)* — `3.38 s`, `mean_rms=0.103`, `dyn_cv=0.572` — fast, warm, punchy creator cadence.
- **`en-GB-RyanNeural`** — warm British storyteller (used for *The Last Christmas Light*).
- Alternatives audited: `en-US-AndrewMultilingualNeural` (`4.01 s`), `en-US-BrianMultilingualNeural` (`3.65 s`), `en-AU-WilliamMultilingualNeural` (`3.82 s`), `en-US-RogerNeural` (`4.61 s`), `en-US-GuyNeural` (`4.61 s`).

## 5 Reusable Voice Direction Presets
| Preset | Base Voice | Rate / Pitch | Post-FX |
|---|---|---|---|
| **Energetic Gen Z Storyteller** | `en-US-AndrewNeural` | `+12%..+14%`, `+2Hz` | `highpass=90`, compressor `-20dB 2.8:1` |
| **Funny Roblox Narrator** *(verified)* | `en-US-AndrewNeural` | `+13%..+14%`, `+2Hz` | **`rubberband=pitch=1.28:tempo=1.0:formant=shifted`**, `highpass=120`, `3.2 kHz +3 dB`, comp `3.2:1` |
| **Dramatic Anime Narrator** | `en-US-AndrewNeural` | `+8%..+10%`, `-1Hz` | Crisp EQ presence, clean punchy pauses |
| **Curious Science Storyteller** | `en-US-AndrewNeural` | `+10%`, `+1Hz` | Light comp, clear articulation |
| **Cozy / Emotional Storyteller** | `en-GB-RyanNeural` | `+0%..+4%`, `+0Hz` | Warm natural dynamics, generous breathing |

## Production Rules
- **Generate per-scene segments** with WAV caching and **6 retries** (mitigates `edge-tts` `ConnectionClosedBeforeAudio`).
- **Auto-pack timelines dynamically:** measure actual trimmed WAV durations and write `src/audio/sceneTimings.ts` directly — leave only **`0.15–0.35 s`** beats between scenes so there are **ZERO accidental silent gaps**.
- **Preserve caption sync when changing voice tone:** use FFmpeg `rubberband=pitch=X:tempo=1.0:formant=shifted` so word timestamps remain `0.000 s` exact!
- **Always verify intelligibility** with Faster-Whisper `small.en` (`lang=en, p=1.00`) after pitch-shifting or EQ.
