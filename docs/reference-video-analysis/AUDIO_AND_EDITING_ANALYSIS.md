# Audio & Editing Analysis (Observed Characteristics)

Measured directly from the extracted `16 kHz` mono PCM audio stream (`ffmpeg` → `numpy` RMS & autocorrelation F0 analysis) plus Whisper `small.en` word timestamps.

## Acoustic Measurements

| Metric | Value | Notes |
|---|---|---|
| Total duration | `60.79 s` | Tight 1-minute vertical runtime |
| Active energy fraction (`> -36 dB`) | `93.6%` | Near-continuous audio momentum; almost zero dead air |
| RMS percentiles (`10 ms` windows) | `p10: -33.6 dB`, `p50: -21.0 dB`, `p90: -10.0 dB`, `max: -2.5 dB` | Well-controlled dynamic range |
| Noise floor (`p5`) | `-37.1 dB` | Indicates a **subtle continuous ambient/music bed ~16 dB below median speech** |
| Pauses `>= 0.15 s` | `4` (longest: `0.22 s`) | Ultra-tight pacing; zero accidental silence |
| Loudness (`ebur128`) | `-13.8 LUFS`, `LRA: 2.3 LU`, `Peak: -2.0 dBFS` | Platform-ready social audio loudness |
| Word count / Pace | `165` words / `165.1 wpm` | Crisp, easy to follow on first watch |

## Pitch Profile (3-Second Windows — Character Contrast)
| Time | Median F0 (`Hz`) | Observed Role / Energy |
|---|---:|---|
| `0–3 s` | `188.2` | Grounded narrator hook |
| `3–6 s` | **`381.0`** | High comic falsetto panic cry! |
| `6–9 s` | `288.3` | Bright youthful daughter voice |
| `9–15 s` | `222–242` | Crisp conversational dialogue |
| `15–18 s` | `326.5` | Energetic daughter reaction |
| `18–27 s` | `222.2` | Composed calm delivery |
| `33–36 s` | **`129.0`** | Low deadpan reveal voice for dark twist! |
| `39–60 s` | `216–286` | Rapid playful back-and-forth resolution |

## Editing & Subtitle Observations
- **Wide F0 range (`129–381 Hz`)** separates characters and amplifies comedy *without* needing heavy screaming or clipping.
- **Speaker-colored speech bubbles** (amber, pink, lavender borders) eliminate ambiguity on rapid cuts while keeping faces completely uncovered.
- **Word-by-word bubble fill** keeps eyes moving inside the top third of the safe area, matching spoken cadence.
- **Actionable takeaway for AGY:** Pair **distinct multi-voice pitch separation**, **script-aligned zero-homophone captions (`align_script.py`)**, **`ACTION_BEATS`-locked SFX**, and clean loudness targeting (`-13.5` to `-14.0 LUFS`, `-1.0 dBFS` TP). Keep music **off by default** unless requested, or gently ducked `~15–16 dB` below narration when used.
