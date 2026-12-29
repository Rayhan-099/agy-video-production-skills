# Animation Technique Analysis (Observed Frame-by-Frame)

Determined by inspecting **12-frame consecutive motion strips** at `30 FPS` across three key moments: a crying/speaking reaction (`t=3.7 s`), a two-character dialogue beat (`t=13.8 s`), and a confrontation-to-flashback transition (`t=55.0 s`).

## Confirmed Animation Method
**Primary technique: Hierarchical 2D vector / cutout rig with procedural overlays and tweened transforms** *(not traditional frame-by-frame redrawing)*.

### Observable Evidence
1. **Zero line boil:** Across 12 consecutive frames of speaking and gesturing, outer hair silhouettes, hoodie seams, collar lines, and background window frames remain mathematically pixel-identical in stroke geometry.
2. **Smooth hierarchical pivot rotation:** Elbows and shoulders rotate smoothly around fixed joint anchors while forearm/hand segments maintain rigid length and keep props (e.g., spiral notebooks) pinned stably.
3. **Procedural animated FX layered on top:**
   - During crying (`t=3.7 s`, frames 5–12), **twin parabolic waterfall tear streams** grow outward smoothly from both lower eye corners frame-by-frame with small droplet particles flaking off — classic vector path-trim / dash-offset procedural animation.
   - **Speech bubbles** pop in from scaled-down width via spring/ease-out curve over ~2–4 frames, then reveal text progressively inside the expanding container.
4. **Discrete swap-based acting (blinks & mouths):** Eye blinks and mouth shapes swap cleanly on single frames synchronized to speech beats rather than morphing continuously.
5. **Hard 1-frame scene cuts:** At `t=55.0 s` (strip frame 6 → 7), the confrontation cuts instantly on 1 frame into the flashback shot with zero crossfade blur.

## Timing, Spacing & Motion Characteristics
- **Idle / speaking life:** Subtle ~2–4 px vertical head/body breathing bob prevents cardboard stillness even on locked cameras.
- **Holds & pauses:** Short reaction holds (e.g., deadpan stare, half-shadow smile) rely on **audio timing + expression contrast** rather than exaggerated camera motion.
- **Camera movement:** Mostly **static / gently drifting** (`motion_median: 3.278` measured by `qa_metrics.py`), relying on fast cut frequency (`~2.0 s` mean shot) to maintain momentum.
- **Comedic poses:** Occasional full-body pose swaps (e.g., flat floor-flop knockdown) punctuate punchlines immediately.

## Uncertain / Not Directly Provable
- Exact authoring tool used by the original creator (could be After Effects, Moho/Spine, Live2D, Remotion/SVG, or Canvas code) cannot be determined from compressed H.264 output alone.
- Exact easing curve parameters are inferred visually as standard ease-out / subtle overshoot spring curves.

## How AGY Upgrades These Techniques
- **Adopt:** 10-layer cutout rig, two-tier warm ink, procedural waterfall tear arcs, expanding manga speech bubbles, persistent HUD counters, hard comedic cuts.
- **Upgrade beyond reference:** Smooth **RMS audio-driven mouth sync**, dynamic **push-in/pan camera motion** (doubling `motion_median` from `~3.3` → `~7+`), `1080×1920` crisp SVG output, and a **typed Story Direction DSL + `ACTION_BEATS` table** so any scene generates reproducibly.
