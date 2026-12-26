# Production & Final QA Checklist

Copy into each new video project's `qa/` folder and check off **every** item before delivery.

## Pre-Production
- [ ] Beginning → Development → Twist/Payoff outline approved (clear on first watch)
- [ ] Scientific/factual claims checked (if explainer)
- [ ] Cast limited to 2–4 consistent characters with locked colors/proportions
- [ ] Script tight, natural, zero filler; no accidental silent gaps

## Audio
- [ ] Voice synthesized & cached per line (`edge-tts` with retries)
- [ ] Exact `src/audio/sceneTimings.ts` auto-packed from trimmed WAV durations
- [ ] Rich purposeful SFX layered across every major visual event
- [ ] BGM **absent** (unless explicitly requested)
- [ ] If BGM requested: stem LUFS measured, BGM mixed `~15–16 dB` below voice + sidechain ducked
- [ ] Faster-Whisper (`small.en`) run; proper nouns verified in `.srt` & `captionsData.ts`
- [ ] Master loudness `-13` to `-14 LUFS`, peak `<= 0.0 dBFS`

## Visual & Technical
- [ ] Genuine code-rendered animation (no still-image slideshow)
- [ ] `npx tsc --noEmit` exits `0`
- [ ] Scene-appropriate PBR textures, normal/roughness/`aoMap` (`uv1`), contact AO discs, soft shadows, rim/SSS/caustics/mist where fitting
- [ ] 1 hero preview still rendered & inspected per scene before full render
- [ ] Full render finalized to TV-range `yuv420p` BT.709 High@L4.1 `+faststart`

## Final QA Gate
- [ ] `ffprobe`: `1080×1920`, `30 FPS`, exact `nb_frames`, `48 kHz` stereo AAC
- [ ] `blackdetect`: `NONE`
- [ ] `freezedetect`: `NONE` (unless intentional punchline freeze)
- [ ] `4×4` contact sheet visually inspected
- [ ] Consecutive-frame motion proof strips visually inspected
- [ ] Zero clipping, z-fighting, floating props, missing textures, or cropped text
- [ ] `README.md` written with exact rerender commands
- [ ] Post-project learnings appended to `knowledge/` and `CHANGELOG.md`
