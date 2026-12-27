# Proven Workflows

Every workflow below has been tested end-to-end and verified on rendered MP4 deliverables.

## Workflow A — Full 3D PBR/GLSL Reel (Gold Standard)
*Used in Projects 03, 04 v1, and 04 v2.*
1. **Scaffold project** — hardlink `node_modules` (`cp -al`) from an existing working Remotion + Three.js project to save disk and install time; copy local fonts + `tsconfig.json` + `remotion.config.ts`.
2. **Script & audio-first locking** — write concise scene lines, synthesize with `edge-tts` (`en-US-AndrewNeural`), auto-pack tightly into `sceneTimings.ts` (zero silent gaps!), synthesize layered SFX bed, optionally pitch-shift (`rubberband`) for viral Roblox style, master with FFmpeg `loudnorm`, run `faster-whisper` (`small.en`) to generate `captionsData.ts` and `.srt`.
3. **Build procedural 3D models & PBR materials** — characters with hip-pivoted legs (growth/shrink scales cleanly from `y=0`), face expression state (`setMood`), contact AO discs, `proceduralPBR.ts` texture sets, SSS/Fresnel `onBeforeCompile` shaders, scene-appropriate `Reflector`/caustics/mist.
4. **Build deterministic frame-driven scenes** — every transform, camera path, and GLSL `uTime` uniform computed from `useCurrentFrame()` / `timeS` with zero side effects or CSS animations.
5. **Typecheck + hero still previews** — `npx tsc --noEmit`, then render 1 `remotion still` per scene (`--gl=swangle`), inspect visually before launching the full render!
6. **Full render + TV-range finalize** — render raw MP4 (`--concurrency=1 --gl=swangle`), then re-encode to Instagram-compatible TV-range `yuv420p` High@L4.1 `+faststart`.
7. **Full QA gate** — `ffprobe`, `blackdetect`, `freezedetect`, `ebur128`, `4×4` contact sheet, consecutive-frame motion proof strips, and visual inspection of every strip. Fix weak scenes via targeted `--frames=A-B` splice renders.

## Workflow B — 2D Articulated SVG Motion-Design Reel (Fastest)
*Used in Projects 01 v2 and 02.*
- Same audio-first + Remotion + FFmpeg + QA pipeline, substituting SVG character rigs (`FoxRig.tsx`, `WombatRig.tsx`) with hierarchical transforms and spring physics.
- Renders significantly faster than WebGL (`--concurrency=2`, no `--gl=swangle` needed). Ideal for crisp explainer comedy and vector motion graphics.

## Workflow C — Audio-Only Iteration (Lossless Remux)
*Used in Project 04 v2 audio polish.*
- When video frames are already verified and only voice pitch, SFX balance, or BGM level changes: rebuild the master WAV at exact duration, verify with `ebur128` + Whisper, and remux with `ffmpeg -c:v copy -c:a aac -b:a 192k -movflags +faststart`. Takes **seconds** instead of re-rendering 30 minutes of WebGL.

## Workflow D — HyperFrames 2.5D Composited Short
*Used in Project 01 v1 (archived fallback).*
- Best only for painterly storyboard compositions with multiplane parallax — **do not** use when the user asks for real articulated character animation or 3D.

## Workflow E — 2D Cel-Shaded Anime Comedy Reel (SVG Rigs + Lip-Sync + Original Score)
*Used in Project 06 (`cat-ears-anime-2d`).*
1. **Autonomous concept & tight 60 s structure** — lock premise around one escalating visual gag (e.g., lies sprouting growing cat ears), exact `1800` frames (`60.000 s @ 30 FPS`).
2. **Multi-voice expressive anime cast** — distinct `edge-tts` base voices + `rubberband` pitch presets (`NARR 1.28`, male lead `1.24`, tsundere `1.18`, yandere `1.14`), auto-packed into `sceneTimings.ts`.
3. **Live RMS lip-sync envelope** — compute frame-accurate normalized mouth-openness & active speaker from the packed narration WAV into `src/audio/mouthData.ts` (see `scripts/audio/build_lip_sync.py`).
4. **Original `mido` + `FluidSynth` score (when BGM is requested)** — compose dynamic multi-track MIDI (`pizz`, `lead/marimba`, `bass`, `strings/brass`, `drums`) shifting mood per scene, render with `GeneralUser-GS.sf2`, peak-normalize to `-1.0 dBFS`, and mix at **exact `volume=0.30` (`-10.46 dB`)** with gentle VO-first sidechain ducking.
5. **Articulated cel-shaded SVG rigs** — reusable `AnimeCharacterRig.tsx` (eye moods, blink, hair sway, blushing, dynamic mouth from `mouthData.ts`, reactive gag props) + animated parallax backgrounds + selective anime FX overlays.
6. **Fast CPU render & QA** — `--concurrency=2` (no WebGL needed!), TV-range finalize, full `qa_verify.sh` + contact sheet inspection.

## Workflow F — Incremental Character Rename & Audio Re-pack
*Used in Project 05b (`leo-chloe-3d` cloned from `raj-reva-3d`).*
1. **Clone project cheaply** — copy `src/`, `public/`, configs, and hardlink `node_modules` (`cp -al`) so the original project stays 100% untouched.
2. **Global code & prop rename** — rename identifiers, 3D canvas textures/noticeboards, phone UI cards, `captionsData.ts`, `package.json`, and output filenames; verify with `grep -rniE` against all old names.
3. **Incremental voice rebuild** — reuse unchanged `*_roblox.wav` lines and SFX/BGM; re-synthesize **only** name-containing lines matching the exact cumulative `rubberband` pitch of reused lines, applying gentle `atempo` fit (`min(1.22, dur_raw / (slot_dur - 0.02))`) + `6 ms` fades to fit existing `CUES` slots.
4. **Verify spoken names & know when to re-render** — decode narration to raw FFmpeg `f32le` 16 kHz PCM for Whisper name-hit check (`[]` old names). **Only use lossless audio remux** if zero pixels show old names; if shared 3D sets/textures (noticeboards, signs, phones) contain old names, run a **full WebGL re-render** after checking 3 targeted preview stills.
