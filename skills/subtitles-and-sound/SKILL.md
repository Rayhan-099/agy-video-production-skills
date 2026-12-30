---
name: subtitles-and-sound
description: >-
  Aligns Faster-Whisper word-level captions/SRT, builds dense layered procedural SFX beds with zero silent gaps,
  enforces the no-BGM-by-default rule, and balances requested background music properly using LUFS measurement.
---

# Subtitles, Sound Design & Audio Continuity

## Audio Policy
- **NO background music by default** (narration + SFX + intentional silence only).
- **Only add BGM when explicitly requested by the user.**
- **External commercial MP3 BGM:** measure LUFS of every stem first! Commercial MP3s are typically `-14` to `-16 LUFS` while raw `edge-tts` is `~-20.7 LUFS`. Never guess `volume=0.50` — scale BGM to **`~15–16 dB` below voice (`volume=0.20–0.22` + sidechain ducking)** so narration stays crystal clear!
- **Exact `30%` normalized BGM target (when requested):** peak-normalize the music source to `-1.0 dBFS` first, then apply **`volume=0.30`** (`-10.46 dB` linear amplitude — never `+30 dB`!), followed by gentle voice-first sidechain ducking (`sidechaincompress=threshold=0.08:ratio=1.8:attack=18:release=260`).

## Original Procedural Anime Score (`mido` + `FluidSynth`)
- Use reusable [`scripts/audio/compose_anime_ost.py`](../../scripts/audio/compose_anime_ost.py) (`--sf2 <path.sf2>` or `AGY_SF2` env var) — fixed 120 BPM reference grid locks **3-act transitions** (`Act 1` bouncy pizzicato/marimba rom-com → `Act 2` eerie celesta music-box + bowed cello reveal → `Act 3` ascending harp gliss + warm piano & strings sunset finale) to exact cue seconds.
- **Measured mix level lesson (important!):** even after peak/LUFS normalization (`-15.0 LUFS`), **`volume=0.30–0.32` feels too loud behind dense conversational dialogue**! Start at **`volume=0.12`** (~`8.5 dB` quieter) with vocal-pocket EQ carve (`-1.2 dB @ 3.2 kHz`) and tighter voice-first sidechain ducking (`threshold=0.05:ratio=3.0:attack=15:release=340`). Lowering the OST from `0.32 → 0.12` made voices dramatically clearer and improved Whisper narration QA (`94.5 → 99.0`, exact `0.36 s` median pause!).

## Dense Layered SFX Design (No Dead Air)
Build deterministic `48 kHz` stereo SFX in Python (`numpy` + `scipy`) matching every visual event:
- **Transitions:** filtered-noise whooshes, glitches
- **Impacts:** harmonic bass booms (`tanh`-driven pitch drop), slaps, backpack/exam crashes
- **Movement / Foley:** heavy giant footsteps, tiny scurries, water splashes, clock ticks, rapid paper flips
- **Comedy / Reactions:** slide whistles (grow/shrink), boings, pops, school bell, dings, sparkles, anime charge risers
- Use subtle stereo panning (`pan = -0.5..+0.5`) to match left/right screen action.
- Sidechain-duck SFX softly under active speech so words are never masked.

## Faster-Whisper Subtitle Pipeline
1. **Decode audio via FFmpeg raw PCM first** (bypasses PyAV `TypeError: open() got an unexpected keyword argument 'metadata_errors'`):
   ```python
   raw = subprocess.check_output(
       ["ffmpeg", "-v", "error", "-i", str(path), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"]
   )
   audio_16k = np.frombuffer(raw, dtype=np.float32)
   segs, _ = model.transcribe(audio_16k, language="en", word_timestamps=True, vad_filter=False)
   ```
2. Run `WhisperModel("small.en", device="cpu", compute_type="int8")`.
3. **Eliminate homophones automatically** using [`align_script.py`](../../scripts/audio/align_script.py) (`difflib.SequenceMatcher` Whisper-to-script alignment preserving exact word timestamps while restoring ground-truth spelling), then spot-check the final `.srt`!
4. Chunk into **short 3–5 word punchy phrases**, emit both `src/audio/captionsData.ts` (word-level highlight) and `renders/<name>.srt`.
5. Keep captions inside Instagram's safe zone (`bottom: 240–270 px`).

Reference scripts: [build_audio_template.py](../../scripts/audio/build_audio_template.py) · [build_lip_sync.py](../../scripts/audio/build_lip_sync.py).
