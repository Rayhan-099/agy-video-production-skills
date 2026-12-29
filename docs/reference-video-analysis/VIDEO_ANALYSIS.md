# Reference Video Technical & High-Level Analysis

> **Scope & copyright notice:** This analysis documents **general visual, animation, and editing techniques** observed directly in a user-provided local reference clip (`60.82 s` vertical 2D anime comedy short). No copyrighted video, extracted frames, character designs, or copied assets are stored or redistributed in Git.

## Technical Specifications (`ffprobe`)

| Parameter | Measured Value |
|---|---|
| Container | `mov,mp4,m4a,3gp,3g2,mj2` |
| Size | `8,270,734` bytes (`7.9 MB`) |
| Video codec | `h264` (`Main` profile), `yuv420p`, `color_range=tv`, `bt709` |
| Resolution / Aspect | `720×1280` (`9:16`) |
| Frame rate | `30/1` FPS (`avg_frame_rate = 30/1`) |
| Video duration | `60.733 s` |
| Video bitrate | `~957 kbps` |
| Audio codec | `aac` (`LC`), `44,100 Hz`, `2` channels (`stereo`), `~128 kbps` |
| Integrated loudness (`ebur128`) | `-13.8 LUFS`, `LRA: 2.3 LU`, `True Peak: -2.0 dBFS` |

## Quantitative Style Profile (`qa_metrics.py --whisper`)

| Metric | Value | Practical Meaning |
|---|---:|---|
| `edge_mean` | `0.1469` | High line-art readability from crisp dark outlines + rich interior props |
| `luma_mean` | `187.33` | Bright pastel daylight palette (most rooms sit near high key) |
| `warmth_mean` | `1.137` | Slightly warm overall balance |
| `arc_warmth` | `1.067` | Subtle warm shift across the runtime; moody blue kitchen provides mid-film contrast |
| `motion_median` | `3.278` | Relatively restrained camera motion (mostly locked frames with character acting) |
| `static_fraction` | `0.0294` | Very few dead frames thanks to speech-bubble reveals, blinking, and small rig motion |
| `shots` / `cuts_per_min` | `30` / `28.61` | Rapid `~2.0 s` mean (`1.3 s` median) shot rhythm |
| `words` / `wpm` | `165` / `165.1` | Concise, punchy spoken comedy lines |
| `pause_median_s` | `0.38 s` | Tight, conversational turn-taking |

## Big-Picture Takeaway for AGY
The reference succeeds through **clarity, silhouette contrast, running visual scoreboards, speaker-coded speech bubbles, and snappy 1–2 second reaction cuts** — *not* complex frame-by-frame animation or heavy post-processing. AGY can preserve those strengths while adding **stronger camera motion, full RMS lip-sync, 14 structured expressions, higher `1080×1920` resolution, and automated homophone-free captions**.
