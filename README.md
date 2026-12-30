# AGY Video Production Skills

A permanent, modular, **AGY-discoverable video production skill repository** distilled from real short-form animated Reels built with **Remotion 4.0, Three.js (WebGL PBR + GLSL), React, TypeScript, HyperFrames, Edge-TTS, Faster-Whisper, and FFmpeg**.

> **Core rule:** Code-rendered animation with real geometry/rigs, clear storytelling, zero glitches, continuous intentional audio, and verified QA — never slideshows of still images with camera zooms.

## Quick Installation (AGY Global Discovery)

Register `skills/` in `~/.gemini/config/skills.json` so Antigravity automatically discovers all 11 specialist skills on demand (progressive disclosure):

```json
{
  "entries": [
    { "path": "/home/YOUR_USER/.gemini/config/agy-video-production-skills/skills" }
  ]
}
```

Or drop a project-local `.agents/skills.json` inside any workspace pointing at this repo's `skills/` directory.

## How AGY Uses This Repository Automatically

When you say something like:
> *"Make me a funny 40-second Roblox Reel about [TOPIC]"*

AGY reads the lightweight `name`/`description` frontmatter injected from `skills/*/SKILL.md` and loads only the relevant specialist skills:
- **Roblox comedy Reel:** `video-director` + `short-form-storytelling` + `roblox-3d-animation` + `voiceover-direction` + `subtitles-and-sound` + `remotion-production` + `ffmpeg-rendering` + `video-quality-assurance`
- **Anime-inspired 3D Reel:** `video-director` + `short-form-storytelling` + `anime-inspired-animation` + `threejs-character-animation` + `voiceover-direction` + `remotion-production` + `ffmpeg-rendering` + `video-quality-assurance`
- **Declarative 2D anime story Reel (`.story` DSL + 10-layer rig):** `video-director` + `anime-2d-storytelling` + `short-form-storytelling` + `voiceover-direction` + `subtitles-and-sound` + `remotion-production` + `ffmpeg-rendering` + `video-quality-assurance`
- **Science / explainer 3D Reel:** `video-director` + `short-form-storytelling` + `threejs-character-animation` + `voiceover-direction` + `subtitles-and-sound` + `remotion-production` + `ffmpeg-rendering` + `video-quality-assurance`

## New in v1.3.0 — Character Studio & Story Direction DSL
- **10-Layer Parametric 2D Rig:** [`starter/src/characters/`](./starter/src/characters/) — `14` distinct expressions, `15` actions, `4` original presets (`sora`, `yuki`, `haru`, `mei`). See [`docs/character-system.md`](./docs/character-system.md).
- **Validated `.story` DSL & Runner:** [`starter/src/director/`](./starter/src/director/) + [`scripts/story/compile_storyboard.py`](./scripts/story/compile_storyboard.py) + shared `ACTION_BEATS` hit table. See [`docs/story-direction.md`](./docs/story-direction.md).
- **Word-Exact Script Aligner:** [`scripts/audio/align_script.py`](./scripts/audio/align_script.py) (`difflib.SequenceMatcher` Whisper-to-script alignment eliminating homophones).
- **Public Companion Toolkit:** [AGY Video Studio](https://github.com/Rayhan-099/agy-video-studio) (MIT).
- **Reference Analysis (text only, zero copyrighted assets):** [`docs/reference-video-analysis/`](./docs/reference-video-analysis/).

## Repository Structure

```text
agy-video-production-skills/
├── README.md
├── SKILL.md                     # Central entry overview
├── CHANGELOG.md
├── .gitignore
├── knowledge/
│   ├── production-history.md    # Verified audit of all 5 rendered projects
│   ├── proven-workflows.md      # Tested end-to-end pipelines
│   ├── lessons-learned.md       # Real bugs encountered & exact fixes
│   ├── technical-architecture.md# Hardware, software, GLSL/PBR & audio stack
│   └── quality-standards.md     # Mandatory 7-point permanent quality gate
├── skills/                      # 10 AGY-loadable SKILL.md modules
│   ├── video-director/
│   ├── short-form-storytelling/
│   ├── roblox-3d-animation/
│   ├── anime-inspired-animation/
│   ├── remotion-production/
│   ├── threejs-character-animation/
│   ├── voiceover-direction/
│   ├── subtitles-and-sound/
│   ├── ffmpeg-rendering/
│   └── video-quality-assurance/
├── templates/                   # Scene plans, checklists & story blueprints
├── scripts/                     # Verified reusable automation scripts
│   ├── project-scaffold/
│   ├── render/
│   ├── audio/
│   └── quality-check/
├── examples/                    # Real project index & metrics
└── assets/                      # Asset rules (no heavy binaries committed)
```

## Proven Track Record (Verified on Disk)

| # | Project | Style | Specs | File Size | Audio |
|---|---|---|---|---|---|
| 01 v1 | *The Last Christmas Light* | HyperFrames 2.5D composited | `1920×1080` & `1080×1920`, `74.00 s` | 110 MB / 83 MB | British VO + orchestral SF2 + SFX |
| 01 v2 | *The Last Christmas Light* | Remotion SVG character rigs | `1080×1920`, `30 FPS`, `38.02 s` | 15 MB | VO + SFX only (no BGM) |
| 02 | *The Cube-Pooping Wombat* | Remotion SVG educational comedy | `1080×1920`, `30 FPS`, `36.01 s` | 8.9 MB | AndrewNeural VO + SFX only (no BGM) |
| 03 | *Your Brain Is Editing Reality* | Full 3D Roblox (Remotion + Three.js) | `1080×1920`, `30 FPS`, `42.01 s` | 17 MB | AndrewNeural VO + SFX only (no BGM) |
| 04 v1 | *Grades Control Your Height* | Full 3D Roblox + anime FX | `1080×1920`, `30 FPS`, `46.02 s` | 22 MB | AndrewNeural VO + SFX only (no BGM) |
| 04 v2 | *Grades Control Your Height* | Full 3D PBR + GLSL + tight story | `1080×1920`, `30 FPS`, `40.30 s` | 40.2 MB | Pitched Roblox VO + 55+ SFX + BGM 22% |
| 10 | *Aiaigasa Tokyo* | 3D PBR/GLSL (no-BGM edition) | `1080×1920`, `30 FPS`, `57.90 s` | 34 MB | VO + rain + SFX only (`73.7 / 100`) |
| 11 | *GF Scoreboard* | 2D anime romance (7 rooms) | `1080×1920`, `30 FPS`, `55.81 s` | 26 MB | Multi-voice VO + SFX (`96.4 / 100`) |
| 12 | *Pocket Love* | 3D persistent world (6 color zones) | `1080×1920`, `30 FPS`, `57.05 s` | 31 MB | VO + SFX (`92.6 / 100`, `pacing: 99.2`) |
| 13 | *The Secret Jealousy Scoreboard* | Slender 10-layer 2D anime + 3-act OST | `1080×1920`, `30 FPS`, `47.77 s` | 21 MB | `MultilingualNeural` VO + OST @ `0.12` (`97.1 / 100`, **all 7/7 `>= 92.9`**) |

See [knowledge/production-history.md](./knowledge/production-history.md) for exact findings and [knowledge/lessons-learned.md](./knowledge/lessons-learned.md) for verified fixes.

## Learning Protocol

After every completed video, record what worked, what failed, and any reusable modules in `knowledge/` and `CHANGELOG.md`. Label every technique honestly as: **Tested & successful**, **Tested & unsuccessful**, **Experimental**, or **Recommended (not yet tested)**.
