# Technical Architecture

## Standard Stack (Verified)
- **Composition & Timing:** Remotion `4.0` + React `18.3` + TypeScript `5.7` (`useCurrentFrame()`, `useVideoConfig()`, `Sequence`, `AbsoluteFill`, `interpolate()`, `spring()`)
- **3D Rendering:** Three.js (`^0.188.0`) inside deterministic `ThreeScene.tsx` (custom WebGLRenderer with `preserveDrawingBuffer: true`, `ACESFilmicToneMapping`, `THREE.PCFShadowMap`, `FogExp2`)
- **Advanced Materials & Shaders:** `src/models/proceduralPBR.ts`:
  - Tileable multi-octave value-noise / fBM generators (`256×256` cached `CanvasTexture`)
  - Sobel height-to-normal tangent-space maps
  - Per-material roughness maps & `aoMap` (`uv1`)
  - Custom `onBeforeCompile` Fresnel rim light & warm SSS wrap scatter
  - `three/examples/jsm/objects/Reflector.js` planar mirror pool (`512×512`)
  - Animated GLSL `ShaderMaterial` water caustics & additive volumetric god-ray shafts
- **2D Motion Graphics & Captions:** React/SVG overlays (`KineticText`, `SpeedLines`, `AnimatedCaptions`) with local Noto fonts
- **Audio Pipeline:** Python venv (`edge-tts` `en-US-AndrewNeural` / `en-GB-RyanNeural`, `numpy` + `scipy` procedural SFX synthesis, `faster-whisper` `small.en` int8 CPU alignment, FFmpeg `rubberband` + `sidechaincompress` + `loudnorm` + `alimiter`)
- **Encoding & QA:** FFmpeg `n9.1` (`libx264 -preset slow -crf 18 -profile:v high -level 4.1 -pix_fmt yuv420p -color_range tv -movflags +faststart`), `ffprobe`, `blackdetect`, `freezedetect`, `ebur128`

## Standard Render Target (Instagram Reels / YouTube Shorts)
| Property | Target |
|---|---|
| Aspect Ratio | `9:16` vertical |
| Resolution | `1080 × 1920` |
| FPS | `30` (verified on CPU SwiftShader) |
| Duration | `35–46 s` (`1050–1380` frames) |
| Video Codec | H.264 High@L4.1, `yuv420p`, TV-range BT.709, `+faststart` |
| Audio | AAC-LC, `48 kHz`, stereo, `192 kbps`, `-13` to `-14 LUFS` integrated |
| WebGL Flag | `--gl=swangle --concurrency=1` |

## Safe Zones (1080 × 1920 Mobile UI)
- Top kinetic headline: `top: 4%–10%` (clear of status bar/header while staying above character eyes)
- Captions bar: `bottom: 240–270 px` (above IG caption/audio UI)
- Side margin: keep critical faces/text inside central `~88%` width
