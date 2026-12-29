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
- Compose multi-track MIDI (`mido`): pizzicato strings (`ch 0`), marimba/lead (`ch 1`), bass (`ch 2`), strings/brass (`ch 3`), drums (`ch 9`) using upbeat progressions (e.g., F → Dm → Bb → C) that shift dynamics/instrumentation at emotional reversals.
- Render to `48 kHz` WAV via `fluidsynth -ni -F raw_bgm.wav -r 48000 GeneralUser-GS.sf2 anime_bgm.mid`, peak-normalize to `-1.0 dBFS`, and mix with gentle VO-first ducking.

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
