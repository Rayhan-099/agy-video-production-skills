---
name: video-quality-assurance
description: >-
  Runs mandatory technical and visual quality assurance on rendered videos using ffprobe, blackdetect,
  freezedetect, ebur128, contact sheets, and consecutive-frame motion proof strips. Never declare a video done without it.
---

# Video Quality Assurance

A rendered MP4 existing on disk does **NOT** mean the video is complete.

## Automated Checks (Run Every Time)
Use [qa_verify.sh](../../scripts/quality-check/qa_verify.sh) to execute:
1. **`ffprobe`** — confirm `1080×1920`, `30/1 fps`, exact `nb_frames`, `yuv420p`, `color_range=tv`, `aac 48 kHz` stereo.
2. **`blackdetect=d=0.1:pix_th=0.08`** — must report `NONE`.
3. **`freezedetect=n=0.003:d=0.5`** — must report `NONE` (except intentional brief freeze-frame punchlines!).
4. **`ebur128=peak=true`** — integrated loudness `-13` to `-14 LUFS`, peak `<= 0.0 dBFS`.
5. **Visual Proof Generation:**
   - `4×4` `contact_sheet.jpg` across the full duration
   - `6×1` **motion proof strips** for hero actions (transformations, reflections/caustics, throws/slaps, and any previously flagged freeze zones)

## Mandatory Visual Inspection (`read_file` on Images!)
Open every generated JPEG and actively hunt for:
- Clipped heads, props, or text near IG UI safe zones
- Character mesh clipping, floating feet (missing contact AO), z-fighting, broken rigs
- Loud/noisy procedural textures or flat unlit areas
- Misheard caption spelling (e.g., `"Newbie"` vs `"Nooby"`)
- Static/frozen sequences or jarring scene cuts

## Mandatory Final Checklist
Complete every checkbox in [production-checklist.md](../../templates/production-checklist.md) and [quality-standards.md](../../knowledge/quality-standards.md). **Never claim a visual check passed without actually inspecting the images.**
