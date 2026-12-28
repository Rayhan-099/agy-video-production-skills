---
name: threejs-character-animation
description: >-
  Implements deterministic Three.js WebGL scenes inside Remotion with procedural PBR textures
  (fBM noise, Sobel normal maps, roughness maps, aoMap), soft PCF shadows, subsurface scattering,
  Fresnel rim light, planar Reflector pools, animated GLSL water caustics, and volumetric mist shafts.
---

# Three.js WebGL & Procedural PBR Pipeline

Proven architecture from Project 04 v2 (`grades-height-3d-v2/src/models/proceduralPBR.ts` + `src/components/ThreeScene.tsx`).

## Deterministic Scene Wrapper (`ThreeScene.tsx`)
- Always create `WebGLRenderer` with `preserveDrawingBuffer: true`, `ACESFilmicToneMapping`, `outputColorSpace = THREE.SRGBColorSpace`.
- Use **`THREE.PCFShadowMap`** (never removed `PCFSoftShadowMap`) with `shadow.mapSize.set(1536, 1536)`, `shadow.radius = 4.5`, `bias = -0.0005`, `normalBias = 0.03`.
- Drive **every** transform, camera position, and GLSL `uTime` uniform strictly from `frame` and `timeS = frame / fps` — never `requestAnimationFrame`, `Date.now()`, or unseeded `Math.random()`.
- Dispose geometries and materials in the cleanup hook to prevent leaks across renders.

## Procedural PBR Texture Sets (`buildPBRMaterialSet`)
- Generate tileable `256×256` cached `<canvas>` textures once per material kind (`brick`, `grass`, `walkway`, `wood`, `plaster`, `cloth`):
  - **Procedural fBM noise** (deterministic hash + periodic bilinear value noise)
  - **Normal map** (Sobel finite-difference height field → tangent-space RGB)
  - **Roughness map** (distinguish matte mortar/grass from damp reflective concrete puddles or waxed wood)
  - **Ambient occlusion (`aoMap`)** — **CRITICAL:** Three.js r151+ requires `uv1`! Always call `enableAO(geo)` (`geo.setAttribute('uv1', geo.attributes.uv.clone())`).
- Keep fabric weave subtle (`normalScale: 0.15–0.16`) so clothes look tactile, not plaid.

## Custom GLSL Shaders (`onBeforeCompile` & `ShaderMaterial`)
- **Fresnel Rim Light:** inject view-space `pow(clamp(1.0 - max(dot(fresNorm, fresView), 0.0), 0.0, 1.0), uRimPower)` for crisp character silhouette separation.
- **Subsurface Scattering (SSS):** add gentle warm wrap-diffuse backlit glow (`uSssColor = 0xff8c52`, `uSssStrength = 0.14–0.16`) on skin and foliage.
- **Planar Reflection (`Reflector`):** import `three/examples/jsm/objects/Reflector.js`, keep `textureWidth/Height = 512` (crisp on CPU SwiftShader!).
- **Water Caustics:** transparent multi-iteration interference shader layered `0.015` above the `Reflector` surface, driven by `uTime`.
- **Volumetric Fog / Mist:** combine `THREE.FogExp2` with additive soft-edged shader light shafts drifting deterministically from `uTime`.

## Scene-Appropriate Effect Rule
Apply effects **only where they serve the scene**: water scenes get `Reflector` + caustics; interiors get soft shadows + `aoMap` + wood/plaster normals; character close-ups get subtle SSS + Fresnel rim; moody/study scenes get mist shafts + rim lights + dust motes.

## Display-Space Color Grade Shader & Lighting Caps
- **Post-grade order (`GradeShader` after tone mapping + sRGB):**
  `c = c * uGain + uLift * (1.0 - c);` → `pow(max(c, 0.0), vec3(1.0 / uGamma))` → `(c - 0.5) * uContrast + 0.5` → `mix(vec3(luma), c, uSaturation)` → optional subtle vignette.
- **Day skies need haze, not sterile clear air:** pair blue skies + cumulus clouds with pale blue `FogExp2` (`#c4d2ec`, density `0.0028–0.004`) and gentle bloom (`~0.30`).
- **Night fire / lightning blowout caps:** cap `bloom.strength <= 0.35` on shots with multiple flames (size `<= 3`, add a faint steam/smoke puff above each flame) and cap lightning flash exposure at `1.1`.
- **Resolved coda grading:** shift ending daylight slightly warmer/lower exposure (late-afternoon feel) so the film keeps a pleasing tonal arc (`arc_warmth ~1.4–1.7`).

## Performance Notes (CPU SwiftShader via `--gl=swangle`)
- Cache all procedural textures in a module-level `Map`.
- **Persistent Single-World 3D Pooling (`2.35×` verified speedup):** Build one shared Three.js world (`Scene`, terrain, props, rigs, textures, shadows) and toggle lighting mood, camera poses, prop visibility, and state flags per frame instead of mounting/disposing separate worlds per `<Sequence>` (`battery-town-3d`: `1599` f in `41.7 min` vs `mood-weather-3d`: `1625` f in `~98 min`).
- Always render **1 hero still per scene first** (`remotion still --gl=swangle`) — and **batch storyboards in ~17-frame chunks** with `--timeout=180000`, zero-padding filenames before stitching! — before launching a full render.
