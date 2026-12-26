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
- **Status:** *Tested & successful* — current gold-standard benchmark (`~31 min` CPU SwiftShader render for `1209` frames with `Reflector` + full PBR).
