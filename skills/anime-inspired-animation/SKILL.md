---
name: anime-inspired-animation
description: >-
  Adds anime-inspired visual energy—speed lines, glowing eyes, orbiting aura rings, dramatic close-ups,
  impact camera shakes, and training-arc montages—integrated seamlessly inside 3D Remotion + Three.js worlds.
---

# Anime-Inspired Animation & FX

Mix anime cinematic exaggeration into 3D worlds without turning the video into flat 2D anime slides.

## Proven Anime Effects (Integrated With 3D Scenes)
1. **Glowing anime eyes (`mood = 'glow'`):** swap bright cyan unlit emissive boxes (`0x56f7ff`, `z = 0.495`) with angled angry brows (`±0.35 rad`) and rapid arm tremors. Pair with dramatic push-in camera close-up and bass sting!
2. **Radial speed lines (`SpeedLines` SVG overlay):** crisp deterministic rays radiating from center during hooks, reveals, transformations, training arcs, and final impact slaps (`opacity: 0.28–0.42`).
3. **Orbiting energy aura rings:** 3 offset torus rings (`0xffe14f`, `0x3ef0ff`, `0xff7da8`) rotating in alternating directions (`±f * (0.16 + i*0.05)`) with gentle sinusoidal tilt and pulsing scale.
4. **Impact camera shake (`cameraShake()`):** exponentially damped multi-axis shake (`env = Math.exp((-dt / dur) * 3.8)`) fired on giant footsteps, report-card slams, backpack crashes, `6 FT` rulebook reveals, and face slaps.
5. **Training arc montage:** rapid stacking props (books, coffee cups), wildly spinning clock hand (`-f * 0.52`), glowing point lights (gold/cyan/pink), orbital 3D camera sweep (`-0.92 → +0.92 rad`), floating dust motes, and a flying final exam sheet slamming down!
6. **Kinetic typography (`KineticText`):** staggered spring-scaled tilted headlines placed safely at `top: 4%–12%` with thick dark outlines so every beat reads even when muted.

## Restraint Rule
Use speed lines, impact shakes, and glow eyes strictly at **emotional peaks, twists, and punchlines** so the contrast lands hard. Never leave heavy overlays obscuring educational diagrams or key facial reactions.
