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
