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
- Complete every checkbox in [production-checklist.md](../../templates/production-checklist.md) and [quality-standards.md](../../knowledge/quality-standards.md).
- **Quantitative Style & Retention Score ([qa_metrics.py](../../scripts/quality-check/qa_metrics.py)):**
  - Measures Sobel edge density (`0.09–0.24` sweet spot), camera motion median (`~8.5`), static fraction (`<= 2%`), cuts/min (`~36/min` viral benchmark), tonal warmth arc, audio dead-stop hold (`~0.4–1.3 s`), and optional `--whisper` WPM/pause median (zero OpenCV required).
  - Combine with the **10-item Fresh-Eyes Visual Rubric** ([world-story-12-part.md](../../templates/world-story-12-part.md)): **`Final = 70% measured + 30% visual`** (`>= 85.0` → **`GOAL REACHED`**).
- **High-Risk Frame Checks (Hard-Earned Rules):**
  - Always inspect the **LAST frame of every close-up** (ensure push-in didn't crop head / drift onto torso, chin stays above `62%`).
  - For every shot with **travel or tracking camera**, also render stills at **`15%` and `85%`** of the shot duration.
  - **Patch-script safety:** after running any automated patch/edit script, assert/verify one changed line actually saved on disk before starting a 20–40 min render.
  - **Long storyboard batching:** render storyboard stills in `~17`-frame chunks with `--timeout=180000`, zero-pad filenames to 3 digits so sheet order never scrambles.
- **Character-Rename Zero-Leftover Audit** *(whenever renaming characters across a project)*:
  1. `grep -rniE "\b(old_name_1|old_name_2)\b" src/ renders/*.srt package.json` → must return **zero** hits.
  2. Run `faster-whisper` (`small.en` via raw FFmpeg `f32le` PCM) on the final narration WAV and verify regex hits for old names == **`[]`**.
  3. Visually confirm **in-world 3D textures/signs** (noticeboards, phone UI cards, end banners) on `contact_sheet.jpg` show **only** the new names — never trust partial frame splices when shared sets display names!
- **Never claim a visual check passed without actually inspecting the images.**
