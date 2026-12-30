# Production History & Project Audit

Verified directly from files and `ffprobe` measurements on disk (`~/Videos/Christmas-Short/`). No invented metrics.

## Hardware & Environment (Verified)
- **OS:** Linux (CachyOS x86_64, kernel `7.3.9`)
- **CPU / RAM:** 4-core Intel i3-1005G1, `7.5 GB` RAM, integrated Intel Iris Plus G1 (no CUDA GPU)
- **Installed Core Tools:** `ffmpeg n9.1` (with `librubberband`, `libx264`, `ebur128`, `freezedetect`, `blackdetect`), `ffprobe n9.1`, `node v26.15.0`, `npm 12.2.3`, `python3 3.14.10`, project venv (`.venv`) with `edge-tts`, `faster-whisper` (`small.en` int8 CPU), `numpy`, `scipy`, `soundfile`, `mido`; `fluidsynth`; `git 2.56.1`; `gh 2.108.0`
- **Browser Engine:** `chrome-headless-shell 158.0.8127.107` (used by both HyperFrames and Remotion)
- **Unavailable:** Blender, CUDA/NVIDIA GPU, paid text-to-video APIs (Runway/Kling/Luma/Veo/Sora)

## Audited Projects

### 01 v1 — *The Last Christmas Light* (HyperFrames 2.5D)
- **Outputs:** `renders/christmas_short_16x9.mp4` (`1920×1080`, `30 FPS`, `74.00 s`, `110 MB`), `renders/christmas_short_9x16.mp4` (`1080×1920`, `30 FPS`, `74.00 s`, `83 MB`)
- **Tech:** HyperFrames `0.10.75`, HTML/CSS/Canvas/GSAP, `en-GB-RyanNeural`, `faster-whisper`, `GeneralUser-GS.sf2` orchestral score
- **Status:** *Tested & successful for painterly 2.5D*, **superseded** because static/composited plates felt closer to a slideshow than articulated code animation.

### 01 v2 — *The Last Christmas Light* (Remotion SVG Rebuild)
- **Output:** `renders/christmas_reel_final.mp4` (`1080×1920`, `30 FPS`, `38.02 s`, `15 MB`, `-14.0 LUFS`, `0` black/freeze)
- **Tech:** Remotion `4.0`, React/TypeScript, articulated SVG rigs (`FoxRig.tsx`, `ManRig.tsx`), `en-GB-RyanNeural` + SFX only (no BGM)
- **Status:** *Tested & successful*. Proved Remotion deterministic frame-based rendering + contact-sheet/motion-strip QA.

### 02 — *The Cube-Pooping Wombat* (Educational Comedy Reel)
- **Output:** `Projects/wombat-reel/renders/wombat_reel_final.mp4` (`1080×1920`, `30 FPS`, `36.01 s`, `8.9 MB`)
- **Tech:** Remotion `4.0`, SVG character rig (`WombatRig.tsx`), physics cube (`PoopCube.tsx`), `en-US-AndrewNeural` (won 6-voice audition: `3.38 s`, `mean_rms=0.103`, `dyn_cv=0.572`) + SFX only (no BGM)
- **Key Lesson:** Whisper misheard `"Minecraft"` as `"my craft"` → always inspect and correct proper nouns/terms in captions.

### 03 — *Your Brain Is Editing Reality* (Full 3D Roblox-Inspired)
- **Output:** `Projects/brain-reality-3d/renders/brain_reality_final.mp4` (`1080×1920`, `30 FPS`, `42.01 s`, `17 MB`)
- **Tech:** Remotion `4.0` + Three.js (`--gl=swangle`), procedural 3D rigs (`brainDirector3D.ts`, `robloxHuman3D.ts`), `environments3D.ts`, `en-US-AndrewNeural` + SFX only (no BGM)
- **Status:** *Tested & successful*. Established `--gl=swangle` on Chrome 158 (legacy `--gl=swiftshader` fails).

### 04 v1 — *The School Where Your Grades Control Your Height*
- **Output:** `Projects/grades-height-3d/renders/grades_height_final.mp4` (`1080×1920`, `30 FPS`, `46.02 s`, `22 MB`, `-13.4 LUFS`, `0` black/freeze after splice fix)
- **Tech:** Remotion `4.0` + Three.js (`PCFShadowMap`), Roblox blocky cast (`Nooby`, `Max`, `Teacher`, `Principal`), anime speed lines/glow eyes/aura rings, `en-US-AndrewNeural` + SFX only (no BGM)
- **Key Lessons:**
  - `freezedetect` caught a `2.13 s` static hold (`14.4–16.53 s`) in `Embarrassment3D.tsx` → fixed via continuous desk stomping, laughing Max bounce, and camera push-in, spliced cleanly without full re-render.
  - `eyeGlowL`/`eyeGlowR` z-fought with pupil at `z=0.47` → moved to `z=0.495`.
  - Whisper heard `"Nooby"` as `"Newbie"` → auto-normalized homophones in audio script.
  - Fixed script gaps (`22 s` total dead air between 6 lines!) motivated V2.

### 04 v2 — *The School Where Your Grades Control Your Height (PBR + GLSL Edition)*
- **Output:** `Projects/grades-height-3d-v2/renders/grades_height_v2_final.mp4` (`1080×1920`, `30 FPS`, `40.30 s`, `40.2 MB`, `8.10 Mbps`, `-13.0 LUFS`, `LRA 1.7 LU`, `0` black/freeze)
- **Tech:** Remotion `4.0` + Three.js + `src/models/proceduralPBR.ts`:
  - Multi-octave tileable fBM noise, Sobel normal maps, roughness maps, `aoMap` (`uv1`), contact AO discs
  - `1536×1536` `PCFShadowMap` (`shadow.radius = 4.5`)
  - Custom `onBeforeCompile` SSS warm skin wrap + Fresnel rim lighting
  - Real `Reflector` planar reflection pool (`512×512`) + animated GLSL water caustics
  - Exponential `FogExp2` + additive volumetric god-ray mist shafts + dust particles
  - Tight auto-packed narration (`src/audio/sceneTimings.ts`, zero silent gaps) + 55+ SFX
  - Requested BGM (`TEMPOREX - Numbers`), later lowered from `0.50` (`-22.4 LUFS`) to `0.22` (`-29.5 LUFS` pre-duck) with sidechain ducking after LUFS audit
  - High-pitch Roblox voice via `rubberband=pitch=1.28:tempo=1.0:formant=shifted` (Whisper verified `p=1.00`, zero caption drift)
- **Status:** *Tested & successful* — 3D PBR/GLSL benchmark (`~31 min` CPU SwiftShader render for `1209` frames with `Reflector` + full PBR).

### 05 — *Raj × Reva — The Rizzless Romance* (3D Roblox College Rom-Com)
- **Output:** `Projects/raj-reva-3d/renders/raj_reva_final.mp4` (`1080×1920`, `30 FPS`, `1818` frames / `60.667 s`, `38.8 MB`, `5.12 Mbps`, `-12.4 LUFS`, `0` black frames) + `renders/raj_reva_nobgm_backup.mp4` (original zero-BGM master)
- **Tech:** Remotion `4.0` + Three.js PBR/GLSL (`--gl=swangle`), 7 voice-locked scenes (`Hook3D`, `Queen3D`, `RizzMontage3D`, `Bench3D`, `Flashback3D`, `SecondTwist3D`, `Payoff3D`), 4-speaker `edge-tts` cast (`NARR`, `RAJ`, `REVA`, `RAJNISH`) with per-speaker `rubberband` pitch-shift, `TEMPOREX - Numbers` @ `volume=0.22` sidechain-ducked.
- **Key Lesson:** Renamed friend character `Kabir` → `Rajnish` cleanly before final render; full audio + SRT + in-world props aligned across 7 scenes.

### 05b — *Leo × Chloe — The Rizzless Romance* (Incremental Rename Edition)
- **Output:** `Projects/leo-chloe-3d/renders/leo_chloe_final.mp4` (`1080×1920`, `30 FPS`, `1822` frames / `60.736 s`, `39.8 MB`, `5.25 Mbps`, `-13.1 LUFS`, `-0.9 dBFS` true peak, `0` black frames) + `renders/leo_chloe_final.srt`
- **Tech:** Cloned from `raj-reva-3d` with hardlinked `node_modules`; renamed `Raj` → `Leo`, `Reva` → `Chloe`, `Rajnish` → `Marco`, `Bhai` → `Bro`. Reused 13 unchanged `*_roblox.wav` lines + 3D code + SFX + BGM; re-synthesized only the 11 name-containing lines into exact `CUES` frame slots with `atempo` fit.
- **Key Lessons:**
  - Shared 3D environments (corridor noticeboard `SHORT ATTENDANCE: LEO (41%)`) required a full WebGL re-render rather than partial frame splicing.
  - Whisper `small.en` via raw FFmpeg `f32le` PCM array verified `[]` zero old-name hits and bypassed PyAV `metadata_errors`.
  - Final `freezedetect` flagged only the two intentional comedic holds (`38.37 s` / `0.57 s`, `58.00 s` / `0.77 s`).

### 06 — *My Crush's Lies Sprout Cat Ears* (2D Cel-Shaded Anime Comedy)
- **Output:** `Projects/cat-ears-anime-2d/renders/cat_ears_anime_final.mp4` (`1080×1920`, `30 FPS`, exact `1800` frames / `60.011 s`, `35.6 MB`, `4.75 Mbps`, `-14.0 LUFS`, `-0.3 dBFS` true peak, `LRA 2.2 LU`, `0` black/freeze) + `renders/cat_ears_anime_final.srt`
- **Tech:** Remotion `4.0` + articulated cel-shaded SVG rigs (`AnimeCharacterRig.tsx`, `AnimeBackgrounds.tsx`, `AnimeOverlays.tsx`), 6 scenes (`Hook2D`, `Premise2D`, `Yandere2D`, `EarWar2D`, `Reversal2D`, `Twist2D`), **live RMS lip-sync** (`src/audio/mouthData.ts`), 4-voice high-pitched anime cast (`NARR 1.28`, `REN 1.24`, `AKARI 1.18`, `MIKO 1.14`), and **original 60.000 s anime score** composed via `mido` + rendered via `fluidsynth` (`GeneralUser-GS.sf2`), peak-normalized to `-1.0 dBFS` and mixed at **exact `volume=0.30` (`-10.46 dB`)** with gentle VO-first sidechain ducking.
- **Status:** *Tested & successful* — establishes the studio's complete **2D anime comedy pipeline**.

### 07 — *Mood Weather Town* (`mood-weather-3d`, 3D Roblox Town Story)
- **Output:** `Projects/mood-weather-3d/renders/mood_weather_final.mp4` (`1080×1920`, `30 FPS`, `1625` frames / `54.17 s` video, `54 MB`)
- **Tech:** Remotion `4.0` + Three.js PBR/GLSL (`--gl=swangle`), `GradeShader` post chain, 3 Golden Staging Laws, `qa_metrics.py` (`87.8 / 100`).
- **Key Lesson:** Rebuilding scenes per `<Sequence>` on 4-core CPU SwiftShader took `~98 min` (motivated Persistent Single-World pooling below). Minor note: foreground tree leaf briefly grazed left edge on `s21_bully_bolt`.

### 08 — *Office WiFi Anime* (`office-wifi-anime-2d`, 2D Anime Office Rom-Com)
- **Output:** `Projects/office-wifi-anime-2d/renders/office_wifi_final.mp4` (`1080×1920`, `30 FPS`, exact `1800` frames / `60.00 s` video, `27 MB`)
- **Tech:** Remotion `4.0` + articulated cel-shaded SVG rigs, live RMS lip-sync, original `mido`/`FluidSynth` score @ `volume=0.30`.
- **Key Lesson:** Render SVG arms **after** torso and watch y-down rotation signs (`+` left arm out/up, `-` right arm out/up).

### 09 — *Battery Town* (`battery-town-3d`, Persistent Single-World 3D Roblox Story)
- **Output:** `Projects/battery-town-3d/renders/battery_town_final.mp4` (`1080×1920`, `30 FPS`, `1599` frames / `53.30 s` video, `43 MB`)
- **Tech:** Remotion `4.0` + Three.js **Persistent Single-World pooling** (one shared world toggled per frame by lighting mood/cameras/props), `0` lens grazes, `qa_metrics.py` (`80.9 / 100`).
- **Key Lesson:** Persistent Single-World pooling rendered `1599` frames in **`41.7 min`** vs `~98 min` for `1625` frames = **`2.35×` faster** on 4-core i3-1005G1 CPU SwiftShader.

### 10 — *Aiaigasa Tokyo* (`aiaigasa-tokyo-3d`, Japanese Umbrella Romance — 3D No-BGM Edition)
- **Output:** `Projects/aiaigasa-tokyo-3d/renders/aiaigasa_tokyo_final.mp4` (`1080×1920`, `30 FPS`, `1737` frames / `57.90 s`, `34 MB`, `-13.6 LUFS`, SFX + rain only; backup `aiaigasa_tokyo_with_bgm_backup.mp4`)
- **Tech:** Remotion `4.0` + Three.js PBR/GLSL (`--gl=swangle`), lossless audio-only remux removing BGM while preserving all SFX.
- **QA:** `qa_metrics.py` **`73.7 / 100`** (`detail: 100.0`, `sound: 100.0`, `stability: 100.0`, `pacing: 16.6` because single shared night/rain palette under-counted 29 authored shots in RGB histogram cut detection).

### 11 — *GF Scoreboard* (`gf-scoreboard-2d`, 2D Anime Romance Comedy)
- **Output:** `Projects/gf-scoreboard-2d/renders/gf_scoreboard_final.mp4` (`1080×1920`, `30 FPS`, `1674` frames / `55.81 s`, `26 MB`, `-13.7 LUFS`)
- **Tech:** Remotion `4.0` + 2D cel-shaded anime SVG rigs across 7 pastel/moody rooms, live RMS lip-sync, multi-voice TTS cast.
- **QA:** `qa_metrics.py` **`96.4 / 100`** — every single category `>= 90.8` (`camera: 90.8`, `pacing: 94.9`, `narration: 94.9`, `arc: 99.8`, `detail/sound/stability: 100.0`).

### 12 — *Pocket Love* (`pocket-love-3d`, 3D Roblox Town w/ 6 Distinct Color Zones)
- **Output:** `Projects/pocket-love-3d/renders/pocket_love_final.mp4` (`1080×1920`, `30 FPS`, `1711` frames / `57.05 s`, `31 MB`, `-13.4 LUFS`)
- **Tech:** Remotion `4.0` + Three.js persistent single-world pooling across 6 distinct color-graded zones (`27.3 min` CPU render — fastest full 1700+ frame 3D render yet!), updating `key.target.position` per zone.
- **QA:** `qa_metrics.py` **`92.6 / 100`** (`pacing: 99.2` with **`35/35` cuts detected**, `camera: 95.7`, `detail/sound/stability: 100.0`).

### 13 — *The Secret Jealousy Scoreboard* (`jealousy-scoreboard-2d`, Slender 6.5-Head 10-Layer Anime + 3-Act OST)
- **Output:** `Projects/jealousy-scoreboard-2d/renders/jealousy_scoreboard_final.mp4` (`1080×1920`, `30 FPS`, `1433` frames / `47.767 s`, `21 MB`, `-13.9 LUFS`, `LRA 1.5 LU`, `-1.0 dBFS` TP) + lossless backup `jealousy_scoreboard_loud_bgm_backup.mp4`
- **Tech:** Slender `6.5`-head 10-layer SVG rig (`PeakAnimeRig2D.tsx`), 10 cool → dark midnight → golden coral/amber rooms (`PeakScenes2D.tsx`, `1.24×` overscan parallax), `38` rapid cuts, zero-`rubberband` **`MultilingualNeural`** voices (`Andrew/Ava/BrianMultilingualNeural`) w/ native per-line SSML acting direction + warm EQ + pitch-free `atempo=1.07`, `align_script.py` (`147/147` words), and original 3-act `mido`+`FluidSynth` OST (`compose_anime_ost.py`) remixed down `0.32 → 0.12` (~`-8.5 dB` quieter, voice-first ducking).
- **QA Progression:** V1 `87.5` → V2 `95.7` → V3 `95.7` → V4 `97.7` (VO+SFX) → V5 `96.4` (OST `0.32`) → **Final Remix `97.1 / 100`** — **all 7/7 categories `>= 92.9`** (`detail: 100.0`, `sound: 100.0`, `stability: 100.0`, `narration: 99.0` @ `189.1 wpm` & exact `0.36 s` median pause, `arc: 97.0`, `pacing: 94.8` @ `37.68 cuts/min`, `camera: 92.9`), `0` black/freeze.
