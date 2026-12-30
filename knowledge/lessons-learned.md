# Lessons Learned (Real Failures & Verified Fixes)

Every item below was actually encountered and fixed during Projects 01–04.

## Rendering & WebGL
| Problem | Cause | Verified Fix | Status |
|---|---|---|---|
| `--gl=swiftshader` crashes (`Error creating WebGL context`) | Chrome headless shell 158 dropped legacy `swiftshader` flag | Use **`--gl=swangle`** in CLI and `remotion.config.ts` | Tested & successful |
| `PCFSoftShadowMap has been removed` warning | Newer Three.js deprecation | Use `THREE.PCFShadowMap` with `key.shadow.radius = 4.5` | Tested & successful |
| `aoMap` shows no darkening | Three.js r151+ reads `uv1` instead of `uv` for `aoMap` | Copy `geo.setAttribute('uv1', geo.attributes.uv.clone())` via `enableAO()` | Tested & successful |
| `eyeGlowL`/`eyeGlowR` z-fighting with pupil | Glowing plane only `0.005` ahead of pupil | Place eye glow clearly forward (`z = 0.495` vs pupil `0.465`) | Tested & successful |
| Floor clipping on spring overshoot | `spring()` can overshoot below `0` | Clamp feet/props with `Math.max(floorY, ...)` | Tested & successful |
| Loud plaid cloth texture | High-amplitude sine weave normal map (`0.45`) | Reduce weave contrast and set `normalScale` to `0.15–0.16` | Tested & successful |
| `2.13 s` frozen shot detected (`freezedetect`) | Scene held constant camera + static pose between `f90–162` | Add continuous secondary motion (stomp, laugh bounce, slow dolly push) | Tested & successful |
| Full re-render slow on CPU (`~20–31 min`) | Single-threaded SwiftShader + `Reflector` second pass | Preview 1 still per scene first; patch localized glitches with `--frames=A-B` + FFmpeg `trim`/`concat` splice | Tested & successful |
| Slow 3D multi-scene CPU WebGL renders | Rebuilding geometries/textures per scene transition | **Persistent Single-World 3D Pooling:** build one shared Three.js world and toggle mood, lights, cameras & props per frame (`battery-town-3d`: `41.7 min` / `1599 f` vs `mood-weather-3d`: `~98 min` / `1625 f` = **`2.35×` faster**) | Tested & successful |
| 2D SVG arms hidden behind torso or swing inverted | SVG painter's order + y-down rotation sign | Render arms **after** torso in SVG DOM; remember y-down rotation (`+deg` swings left arm out/up, `-deg` swings right arm out/up) | Tested & successful |
| Remotion outputs `yuvj420p` full-range | JPEG intermediate frame pipeline | Always finalize with `-vf "scale=in_range=full:out_range=tv" -pix_fmt yuv420p -colorspace bt709 ... -movflags +faststart` | Tested & successful |
| HyperFrames `media_load_failed` on symlinks | Sandboxed renderer blocked outside-root symlinks | Use hardlinks (`cp -al`) instead of symlinks | Tested & successful |
| `multiple_root_compositions` error | 16:9 and 9:16 in same HyperFrames root | Split into separate composition roots | Tested & successful |

## Audio & Subtitles
| Problem | Cause | Verified Fix | Status |
|---|---|---|---|
| `22 s` of accidental silent gaps in 46 s Reel (V1) | Hardcoded scene timestamps far wider than TTS duration | Auto-pack lines dynamically in Python from actual WAV lengths, emit `sceneTimings.ts` directly | Tested & successful |
| Requested BGM at `50%` drowned narrator | Commercial MP3 (`-16.4 LUFS`) was `4.3 dB` louder than raw TTS (`-20.7 LUFS`) | Always measure LUFS of every stem first; set BGM `~15–16 dB` below voice (`volume=0.20–0.22` + sidechain duck) | Tested & successful |
| `edge-tts` transient disconnects | Occasional `ConnectionClosedBeforeAudio` | Cache per-line WAVs + 6 retries with linear backoff | Tested & successful |
| Whisper misheard names (`"Minecraft"` → `"my craft"`, `"Nooby"` → `"Newbie"`) | Homophone / proper noun ambiguity | Normalize known names in caption builder AND inspect SRT + contact sheet | Tested & successful |
| PyAV `metadata_errors` in Whisper | Decoding container via PyAV failed on some files | Decode via FFmpeg to 16 kHz mono PCM NumPy array before passing to `faster_whisper` | Tested & successful |
| `edge-tts` missing in system Python | Installed in isolated venv | Always invoke `~/Videos/Christmas-Short/.venv/bin/python` | Tested & successful |
| Need Roblox creator voice without breaking captions | Changing TTS speaker/rate shifts timestamps | Use `rubberband=pitch=1.28:tempo=1.0:formant=shifted` + `3.2 kHz +3 dB` EQ — exact `0.000 s` sync preserved | Tested & successful |
| Old character name left in background of partial splice | Shared 3D sets (e.g., corridor noticeboard) bake names into canvas textures | Run a **full WebGL re-render** when shared sets/textures display names; inspect targeted preview stills first | Tested & successful |
| Double pitch-shift when mixing reused `*_roblox.wav` lines with new lines | Applying Roblox pitch factor on top of raw vs pre-shifted WAVs inconsistently | Compute exact cumulative pitch (`base_rband * roblox_rband`) for newly synthesized lines and compare RMS/duration to reused lines | Tested & successful |
| Re-synthesized renamed line overflows original `CUES` slot | Foreign name has slightly more syllables than original | Apply gentle `atempo` fit (`min(1.22, dur_raw / max(0.2, slot_dur - 0.02))`) + `6 ms` edge fades while keeping `CUES` intact | Tested & successful |
| `faster-whisper` throws `TypeError: open() got an unexpected keyword argument 'metadata_errors'` | PyAV version incompatibility inside `decode_audio` | Decode with `ffmpeg -v error -i <file> -ar 16000 -ac 1 -f f32le -` into `np.frombuffer(raw, dtype=np.float32)` | Tested & successful |
| Requested `"30% BGM"` misread as `+30 dB` or unnormalized track | Confusing linear amplitude with dB gain or skipping normalization | Peak-normalize BGM to `-1.0 dBFS`, apply exact **`volume=0.30`** (`-10.46 dB`), then gentle voice-first sidechain ducking (`threshold=0.08:ratio=1.8`) | Tested & successful |
| 2D anime character mouths look disconnected from speech | Arbitrary sine-wave mouth flapping during silent pauses | Compute per-frame normalized RMS lip-sync envelope (`mouthData.ts`) directly from the packed narration WAV | Tested & successful |
| Neural TTS voices sound robotic / metallic | `rubberband` pitch/formant shifting adds vocoder phase artifacts | Drop `rubberband`; use **`en-US-Andrew/Ava/BrianMultilingualNeural`** with native per-line SSML `rate`/`pitch`, warm broadcast EQ (`+1.4 dB @ 190 Hz`, `+1.2 dB @ 3.4 kHz`, `+1.4 dB @ 10 kHz`), soft-knee comp, subtle `aecho=0.88:0.88:16:0.055`, and pitch-free `atempo=1.07` | Tested & successful |
| FluidSynth OST at `volume=0.30–0.32` feels too loud behind dialogue | Multi-instrument orchestral score masks spoken consonants | Lower to **`volume=0.12`** (~`8.5 dB` quieter!) with `-1.2 dB @ 3.2 kHz` vocal-pocket carve & tighter sidechain duck (`threshold=0.05:ratio=3.0:attack=15:release=340`) — raised Whisper `narration` `94.5 → 99.0` | Tested & successful |
| Wide 2D parallax pan exposes dark edges or clips wall text | Background `<g>` scaled at `1.0×` during wide `±100 px` sweeps | Overscan background at **`1.24×`** (`0.58×` parallax) and place wall signs/chalkboards inward (`x >= 165`) | Tested & successful |
| Hand-held 2D notebook/ledger shows dangling elbows below bottom edge | `armsInFront = true` renders forearms across paper | Render `hold_notebook`/`hold_ledger` sleeves **behind** torso (`armsInFront = false`) and draw gripping fingertips on prop left/right edges | Tested & successful |
| 2D `qa_metrics.py` `pacing` misses dark-to-dark cuts | Adjacent rooms share very similar indigo/violet palettes | Alternate bright/cool reaction cuts between dark reveal shots and split warm finale rooms (`cafe_warm` vs `sunset_gold`) → `37.68 cuts/min` (`pacing: 94.8`) | Tested & successful |

## Adopted From `blocky-3d-story-video` Production Benchmark
| Problem | Cause | Verified Fix | Status |
|---|---|---|---|
| Close-up push-in ends cropped on torso | Strong `15–25%` push-in applied blindly to close-ups | Cap close-up push-in at **`<= 8%`** (or sideways drift); inspect the **LAST** frame of every close-up | Adopted |
| Flat side-on shot blocked by table/props | Camera perpendicular to desk between two actors | Replace with **OTS → close-up → front two-shot w/ furniture low** | Adopted |
| Thin cartoon face lines vanish in wide shots | Canvas face stroke `0.022 * S` too faint at distance | Use **`0.03 * S` ink width** + soft radial cheek blush + subtle nose curve | Adopted |
| Captions overlap character chin | Face sits too low in vertical frame | Keep **chin above `62%` frame height** (caption baseline near `71%`, faces upper `45%`) | Adopted |
| Night flames blow out to white discs | High bloom + bright emissive flames | Cap `bloom.strength <= 0.35`, lightning exposure `<= 1.1`, add faint steam/smoke puff above flame | Adopted |
| Yellow hero outfit turns orange at night | Warm key light shifts hue | Test hero palette under night look; lower saturation slightly or cool the key tint | Adopted |
| Day skies look sterile/flat grey | Missing atmospheric haze | Pair blue sky + cumulus clouds with pale blue fog (`#c4d2ec`, density `0.0028–0.004`) | Adopted |
| Patch script aborts silently before render | Assert fired before file write | Verify one changed line on disk before launching any 20–40 min render | Adopted |
| Storyboard frame order scrambled | Unpadded 2-digit vs 3-digit filenames across `--frames` batches | Render `~17`-frame batches w/ `--timeout=180000` and zero-pad filenames to 3 digits | Adopted |
| Generated voice drags between sentences | Median pauses `> 0.5 s` | Run `scripts/audio/tighten_pauses.py --target 0.36` (removes `< -50 dBFS` silence only) | Adopted |

## Competitive Teardown & Reference Video Upgrades (Clean-Room MIT)
| Problem | Cause | Verified Fix | Status |
|---|---|---|---|
| Whisper homophones sneak into final captions (`"All tests green"` → `"I'll test green"`) | ASR guesses phonetically without seeing ground-truth script | Run `scripts/audio/align_script.py` (`difflib.SequenceMatcher` keeping Whisper timestamps while restoring exact script words) | Tested & successful |
| Visual impacts drift away from SFX pops/whooshes | Timing hardcoded separately in Remotion TSX and Python SFX builder | Share one single-source-of-truth hit table (`starter/src/director/actionBeats.ts` — `ACTION_BEATS`) across animation & SFX | Tested & successful |
| Flat 2D anime characters read like circles with stickers | Uniform black `#000` strokes, closed eye ovals, circular heads | Build 10-layer occluded SVG rig (`CharacterRig2D.tsx`): warm charcoal-plum ink (`#2d1f24`), two-tier stroke weight (`ow` / `0.46×ow`), multi-point jaws, almond eyes w/ open lower lid & upper sclera shadow, tapered bangs + zigzag sheen, softer `#6e5c63` background ink | Tested & successful |
| Story changes require tedious React rewiring per reel | Scenes hardcoded directly inside JSX components | Author declarative `.story` scripts validated & compiled by `scripts/story/compile_storyboard.py` / `parseDirectorScript.ts` into typed `StoryboardAST` executed by `DirectorComposition.tsx` | Tested & successful |
| Captions/HUD collide with Instagram Reels UI buttons | No visual safe-area guide during QA | Pass `--safe-area` to `scripts/quality-check/qa_verify.sh` to overlay red Instagram margin guides (`drawbox`) | Tested & successful |
| Single-palette 3D Reel scores `pacing: 16.6` despite 29 authored shots | RGB histogram Bhattacharyya cut detector misses hard cuts inside one shared color palette | Author distinct lighting/color zones (e.g., 6 distinct 3D zones in `pocket-love-3d` jumped `pacing` to **`99.2`** with `35/35` cuts detected; 7 pastel/moody rooms in `gf-scoreboard-2d` hit **`96.4 / 100` overall**), AND update `key.target.position` per zone | Tested & successful |

## Not Yet Tested / Experimental
- **React Three Fiber (`@react-three/fiber`)** — listed as an option in project briefs, but all completed 3D Reels used direct vanilla **Three.js** inside a deterministic `ThreeScene.tsx` wrapper (fewer React reconciliation pitfalls inside Remotion). *Recommended for exploration only — do not replace working `ThreeScene.tsx` without testing.*
- **60 FPS WebGL rendering** — all verified renders are `30 FPS` due to CPU SwiftShader speed (`~1.0–1.5 s/frame` for PBR + `Reflector`). *60 FPS on CPU would double render time to ~40–60 min.*
- **Blender-exported GLB assets** — Blender is not installed on this machine; all 3D models are procedural Three.js geometry.
