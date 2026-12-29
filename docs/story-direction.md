# AGY Story Direction DSL

A compact, **validated declarative `.story` script format** that compiles into a typed `StoryboardAST` JSON executed directly by Remotion (`DirectorComposition.tsx`).

Source modules:
- [`starter/src/director/storyboardSchema.ts`](../starter/src/director/storyboardSchema.ts) — typed AST definitions
- [`starter/src/director/parseDirectorScript.ts`](../starter/src/director/parseDirectorScript.ts) — state-machine tokenizer & validator (line-numbered `StoryParseError`, zero fragile regex chains)
- [`starter/src/director/actionBeats.ts`](../starter/src/director/actionBeats.ts) — single-source-of-truth visual + SFX hit offsets (`ACTION_BEATS`)
- [`starter/src/director/PastelScenes2D.tsx`](../starter/src/director/PastelScenes2D.tsx) — 7 pastel/moody backgrounds with softer `#6e5c63` background ink, `DirectorHUD`, `MangaSpeechBubble`, and `DirectorFXLayer`
- [`starter/src/director/DirectorComposition.tsx`](../starter/src/director/DirectorComposition.tsx) — Remotion runner executing any compiled AST with camera moves, layer sorting, RMS lip-sync, and flash/whip transitions
- [`scripts/story/compile_storyboard.py`](../scripts/story/compile_storyboard.py) — pure-stdlib Python CLI validator & JSON compiler
- [`scripts/story/test_storyboard_compiler.py`](../scripts/story/test_storyboard_compiler.py) — unit tests verifying valid scripts, syntax errors, invalid enums, and custom role overrides

---

## Syntax Overview

A `.story` file has an optional header block (`key: value` separated by `---`), character declarations, bracketed scene/actor directives, and quoted dialogue lines:

```text
title: The Borrowed Scarf Protocol
fps: 30
---
character: sora preset=sora voice=en-US-AndrewNeural
character: yuki preset=yuki voice=en-US-AvaNeural

[scene=hallway_pink time=morning cam=push_in hud="08:15 AM" fx=sparkles sfx=sparkle]
[actor=sora expr=neutral act=idle pos=left layer=1]
[actor=yuki expr=smug act=lean_in pos=right layer=2]
yuki: "Good morning, Sora. Ready for our coffee walk?"

[scene=kitchen_indigo time=night cam=shake hud="ABORT!!" fx=shadow_mood,speed_lines sfx=sting transition=flash]
[actor=yuki expr=yandere act=lean_in pos=center layer=1]
yuki: "Like the scarf I knitted for three winters?"
```

### Supported Directives

| Directive | Key Attributes | Values |
| :--- | :--- | :--- |
| Header (before `---`) | `title:`, `fps:`, `bgm:` | Default `30 fps`, `1080×1920`; omit `bgm:` for SFX-only |
| `character: <id> ...` | `preset`, `as`, `hair`, `top`, `accent`, `voice`, `scale`, `accessories` | Clones a preset (`sora`/`yuki`/`haru`/`mei`) with custom palette/role alias |
| `[scene=...]` | `scene`, `background`, `time`, `cam`, `transition`, `hud`, `fx`, `props`, `sfx`, `hold` | Scenes: `apartment_day`, `hallway_pink`, `cafe_mint`, `park_sunny`, `kitchen_indigo`, `sunset_balcony`, `street_dusk` |
| `[actor=...]` | `actor`, `pos`, `layer`, `expr`, `act`, `scale`, `facing`, `prop` | Positions: `far_left`, `left`, `center`, `right`, `far_right`; `14` expressions; `15` actions |
| `fx=...` (comma-list) | inside `[scene=...]` or standalone `[fx=...]` | `speed_lines`, `hearts`, `sparkles`, `sweat`, `shadow_mood`, `impact_flash`, `petals` |
| `sfx=...` (comma-list) | inside `[scene=...]` or standalone `[sfx=...]` | `whoosh`, `pop`, `sparkle`, `buzz`, `sting`, `scratch`, `click`, `boom`, `gasp`, `none` |
| `speaker: "..."` | quoted dialogue | Spoken line locked to TTS audio duration & RMS lip-sync |
| `[hold=seconds]` | `0.2..10.0` | Explicit silent beat hold without dialogue |

### Camera, Time & Transition Enums
- **Cameras (`cam=`):** `static`, `push_in`, `pull_out`, `pan_left`, `pan_right`, `close_up`, `wide`, `shake`, `whip`
- **Transitions (`transition=`):** `cut`, `whip`, `flash`, `fade`
- **Times (`time=`):** `morning`, `day`, `dusk`, `evening`, `night`, `sunset`

---

## Compiling & Testing

```bash
# Validate and compile a .story script into a typed AST JSON
python3 scripts/story/compile_storyboard.py examples/anime-director-demo/demo.story examples/anime-director-demo/src/demo.storyboard.json

# Run unit tests for the compiler
python3 scripts/story/test_storyboard_compiler.py -v
```

> **TypeScript mirror:** For in-browser or Node tooling, `parseDirectorScript(source)` in [`starter/src/director/parseDirectorScript.ts`](../starter/src/director/parseDirectorScript.ts) parses the exact same grammar and throws line-numbered `StoryParseError` exceptions.

---

## Word-Exact Script Alignment (`align_script.py`)

When Faster-Whisper transcribes generated dialogue, occasional homophones slip through (e.g., `"All tests green"` → `"I'll test green"`). Run [`scripts/audio/align_script.py`](../scripts/audio/align_script.py) (clean-room `difflib.SequenceMatcher` alignment inspired by `claude-animation-skills`, MIT) to keep Whisper's exact word timestamps while restoring your ground-truth spelling:

```bash
python3 scripts/audio/align_script.py heard_words.json script.txt aligned_words.json
```
