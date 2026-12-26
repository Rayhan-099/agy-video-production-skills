---
name: remotion-production
description: >-
  Scaffolds and builds deterministic React + TypeScript Remotion 4.0 vertical video compositions
  with hardlinked node_modules, Chrome 158 swangle config, voice-locked Sequences, and targeted scene splicing.
---

# Remotion Production Pipeline

## Project Scaffolding (Zero-Bloat)
- Reuse existing `node_modules` via hardlinks (`cp -al`) instead of slow full `npm install` when cloning from a verified project on the same filesystem.
- Copy local Noto fonts into `public/assets/fonts/` (no unreliable CDN fetches during headless render).
- Configure `remotion.config.ts`:
  ```ts
  Config.setVideoImageFormat('jpeg');
  Config.setJpegQuality(92);
  Config.setOverwriteOutput(true);
  Config.setCodec('h264');
  Config.setPixelFormat('yuv420p');
  Config.setBrowserExecutable('/home/rayhan/.cache/hyperframes/chrome/chrome-headless-shell/linux-158.0.8127.107/chrome-headless-shell-linux64/chrome-headless-shell');
  Config.setConcurrency(1); // WebGL stability on CPU SwiftShader
  Config.setChromiumOpenGlRenderer('swangle');
  ```
- **Never** use `--gl=swiftshader` on Chrome 158 — always `--gl=swangle`.

## Deterministic Frame Animation Rules
- Compute **every** animated property from `useCurrentFrame()`, `useVideoConfig()`, `interpolate()`, and `spring()`.
- Avoid CSS `@keyframes`, `setTimeout`, `requestAnimationFrame`, or unseeded `Math.random()`.
- Drive scene `<Sequence from={SCENES.x.start} durationInFrames={SCENES.x.dur}>` straight from Whisper/TTS-generated `src/audio/sceneTimings.ts`.
- Always pass `frame` explicitly into `<AnimatedCaptions frame={frame} />` and run `npx tsc --noEmit` before rendering.

## Pre-Render Preview & Fast Iteration
1. Render 1 hero still per scene first (`npx remotion still src/index.ts <Comp> qa/previews/s1.jpg --frame=72 --gl=swangle --image-format=jpeg`).
2. Visually inspect all stills with `read_file` to catch cropping, z-fighting, or overlapping headlines.
3. For localized fixes **after** a full render, re-render only `--frames=A-B --muted` and splice frame-accurately with FFmpeg `trim`/`concat` instead of re-rendering the entire film.

See [render_reel.sh](../../scripts/render/render_reel.sh) and [scaffold_project.sh](../../scripts/project-scaffold/scaffold_project.sh).
