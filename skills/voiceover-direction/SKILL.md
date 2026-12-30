---
name: voiceover-direction
description: >-
  Directs, synthesizes, audits, and pitches expressive creator narration using edge-tts and FFmpeg rubberband,
  preventing robotic cadence and silent gaps. Use whenever generating or refining narration for a video.
---

# Voiceover Direction

Voice quality makes or breaks short-form retention.

## Available Verified Voices
From our 6-voice audition on `"THIS ANIMAL POOPS MINECRAFT BLOCKS. I'm not joking."`:
- **`en-US-AndrewNeural`** *(default winner)* — `3.38 s`, `mean_rms=0.103`, `dyn_cv=0.572` — fast, warm, punchy creator cadence.
- **`en-GB-RyanNeural`** — warm British storyteller.
- Alternatives audited: `en-US-AndrewMultilingualNeural` (`4.01 s`), `en-US-BrianMultilingualNeural` (`3.65 s`), `en-AU-WilliamMultilingualNeural` (`3.82 s`), `en-US-RogerNeural` (`4.61 s`), `en-US-GuyNeural` (`4.61 s`).

## 5 Reusable Voice Direction Presets
| Preset | Base Voice | Rate / Pitch | Post-FX |
|---|---|---|---|
| **Energetic Gen Z Storyteller** | `en-US-AndrewNeural` | `+12%..+14%`, `+2Hz` | `highpass=90`, compressor `-20dB 2.8:1` |
| **Funny Roblox Narrator** *(verified)* | `en-US-AndrewNeural` | `+13%..+14%`, `+2Hz` | **`rubberband=pitch=1.28:tempo=1.0:formant=shifted`**, `highpass=120`, `3.2 kHz +3 dB`, comp `3.2:1` |
| **Dramatic Anime Narrator** | `en-US-AndrewNeural` | `+8%..+10%`, `-1Hz` | Crisp EQ presence, clean punchy pauses |
| **Curious Science Storyteller** | `en-US-AndrewNeural` | `+10%`, `+1Hz` | Light comp, clear articulation |
| **Cozy / Emotional Storyteller** | `en-GB-RyanNeural` | `+0%..+4%`, `+0Hz` | Warm natural dynamics, generous breathing |

## Multi-Character 4-Voice Casting Presets

### 3D Comedy / Rom-Com Cast
| Role | Base Voice | Rate / Pitch | Cumulative `rubberband` | Gain |
|---|---|---|---|---|
| **Narrator** | `en-US-AndrewNeural` | `+16%`, `+2Hz` | `1.280` | `1.00` |
| **Male Lead** | `en-IN-PrabhatNeural` | `+14%`, `+3Hz` | `1.276` | `1.08` |
| **Female Lead** | `en-IN-NeerjaExpressiveNeural` | `+7%`, `+1Hz` | `1.040` | `1.02` |
| **Best Friend** | `en-US-GuyNeural` | `+14%`, `+2Hz` | `1.190` | `1.06` |

### Natural Conversational Cast (Zero `rubberband` — Eliminates Robotic Vocoder Artifacts!)
When dialogue sounds metallic or robotic, **drop `rubberband` pitch/formant shifting completely** and use Microsoft's newer **Multilingual Neural** voices with **per-line native SSML `rate`/`pitch`** acting direction:
| Role | Base Voice | Acting Direction (`rate` / `pitch`) |
|---|---|---|
| **Warm Male Lead** | `en-US-AndrewMultilingualNeural` | `+2%..+11%`, `+1Hz..+6Hz` |
| **Expressive Female Lead** | `en-US-AvaMultilingualNeural` | Sweet: `+0% / +3Hz` · Yandere/reveal: **`-7% / -6Hz`** · Shy: `+6% / +6Hz` |
| **Casual Friend / Cameo** | `en-US-BrianMultilingualNeural` | `+4%`, `+1Hz` |

- **Warm broadcast chain (no formant shift):** `highpass=f=68,equalizer=f=190:t=q:w=1.2:g=1.4,equalizer=f=3400:t=q:w=1.4:g=1.2,treble=g=1.4:f=10000,acompressor=threshold=-22dB:ratio=2.0:attack=12:release=140:knee=4,aecho=0.88:0.88:16:0.055`.
- **Transparent pace lock:** if Multilingual reads run slightly slow (`~175 WPM`), apply pitch-free WSOLA **`atempo=1.07`** (NOT `rubberband`!) + tight `0.14 s` turn gaps to hit **`~188–189 WPM`** cleanly.

### 2D Cel-Shaded Anime Comedy Cast (Optional Pitched Cartoon Style)
| Role | Base Voice | Rate / Pitch | `rubberband` | Gain |
|---|---|---|---|---|
| **Narrator** | `en-US-AndrewNeural` | `+18%`, `+2Hz` | `1.280` | `1.05` |
| **Protagonist** | `en-US-AndrewNeural` | `+16%`, `+3Hz` | `1.240` | `1.12` |
| **Tsundere** | `en-US-AvaNeural` | `+14%`, `+4Hz` | `1.180` | `1.10` |
| **Yandere** | `en-US-EmmaNeural` | `+7%`, `+2Hz` | `1.140` | `1.08` |

## Production Rules
- **Generate per-scene segments** with WAV caching and **6 retries** (mitigates `edge-tts` `ConnectionClosedBeforeAudio`).
- **Auto-pack timelines dynamically:** measure actual trimmed WAV durations and write `src/audio/sceneTimings.ts` directly — leave only **`0.15–0.35 s`** beats between scenes so there are **ZERO accidental silent gaps**.
- **Preserve caption sync when changing voice tone:** use FFmpeg `rubberband=pitch=X:tempo=1.0:formant=shifted` so word timestamps remain `0.000 s` exact!
- **Incremental Character Renames:** reuse unchanged line WAVs and re-synthesize **only** name-containing lines. Match the exact cumulative `rubberband` pitch (avoid double-shifting!) and fit slight syllable differences with gentle `atempo` (`min(1.22, dur_raw / max(0.2, slot_dur - 0.02))`) + `6 ms` edge fades so existing `CUES` remain locked.
- **Always verify intelligibility** with Faster-Whisper `small.en` (`lang=en, p=1.00`) after pitch-shifting or EQ.
- **Target Narrator Benchmarks & Automated Pacing Fix:**
  - Target pace: **`~188 WPM`** overall (`~243 WPM` while speaking), median pause **`~0.36 s`**, typical youthful male pitch **`~174 Hz`** (`130–220 Hz`, ~1 octave range).
  - Run [voice_check.py](../../scripts/audio/voice_check.py) on any narration WAV + `words.json` to audit pace, pauses, leading silence, speech level, clipping %, and SNR.
  - If pauses run too long (common in generated TTS), run [tighten_pauses.py](../../scripts/audio/tighten_pauses.py) (`--target 0.36`) — it trims **only `< -50 dBFS` silence** keeping `70 ms` safety margins and `8 ms` crossfades without touching speech cadence.
