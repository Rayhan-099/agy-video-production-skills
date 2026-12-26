---
name: subtitles-and-sound
description: >-
  Aligns Faster-Whisper word-level captions/SRT, builds dense layered procedural SFX beds with zero silent gaps,
  enforces the no-BGM-by-default rule, and balances requested background music properly using LUFS measurement.
---

# Subtitles, Sound Design & Audio Continuity

## Audio Policy
- **NO background music by default** (narration + SFX + intentional silence only).
- **Only add BGM when explicitly requested by the user.**
- When BGM *is* requested: **measure LUFS of every stem first!** Commercial MP3s are typically `-14` to `-16 LUFS` while raw `edge-tts` is `~-20.7 LUFS`. Never guess `volume=0.50` — scale BGM to **`~15–16 dB` below voice (`volume=0.20–0.22` + sidechain ducking)** so narration stays crystal clear!

## Dense Layered SFX Design (No Dead Air)
Build deterministic `48 kHz` stereo SFX in Python (`numpy` + `scipy`) matching every visual event:
- **Transitions:** filtered-noise whooshes, glitches
- **Impacts:** harmonic bass booms (`tanh`-driven pitch drop), slaps, backpack/exam crashes
- **Movement / Foley:** heavy giant footsteps, tiny scurries, water splashes, clock ticks, rapid paper flips
- **Comedy / Reactions:** slide whistles (grow/shrink), boings, pops, school bell, dings, sparkles, anime charge risers
- Use subtle stereo panning (`pan = -0.5..+0.5`) to match left/right screen action.
- Sidechain-duck SFX softly under active speech so words are never masked.

## Faster-Whisper Subtitle Pipeline
1. **Decode audio via FFmpeg first** to 16 kHz mono PCM NumPy array (avoids PyAV `metadata_errors`).
2. Run `WhisperModel("small.en", device="cpu", compute_type="int8")` with `language="en", word_timestamps=True, vad_filter=False`.
3. **Normalize proper nouns/homophones** (e.g., `"Newbie"` → `"Nooby"`, `"my craft"` → `"Minecraft"`) and manually read the final `.srt`!
4. Chunk into **short 3–5 word punchy phrases**, emit both `src/audio/captionsData.ts` (word-level highlight) and `renders/<name>.srt`.
5. Keep captions inside Instagram's safe zone (`bottom: 240–270 px`).

Reference script: [build_audio_template.py](../../scripts/audio/build_audio_template.py).
