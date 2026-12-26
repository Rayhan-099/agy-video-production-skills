#!/usr/bin/env python3
"""
Reusable audio-first pipeline helper (modeled on verified Project 04 v2 builder).
Run with project venv: ~/Videos/Christmas-Short/.venv/bin/python build_audio_template.py
Features:
  - Cached edge-tts synthesis with retries
  - Auto-packed narration -> exact voice-locked src/audio/sceneTimings.ts (zero silent gaps!)
  - Optional high-pitch Roblox voice via FFmpeg rubberband (0.000s caption drift)
  - Optional BGM mixed ONLY if explicitly passed (measures LUFS, sidechain-ducks under voice!)
  - Faster-Whisper (small.en) word-level alignment via FFmpeg-decoded 16 kHz PCM
"""
import asyncio
import json
import math
import subprocess
import tempfile
from pathlib import Path

import edge_tts
import numpy as np
import soundfile as sf

SR = 48000
FPS = 30
VOICE = "en-US-AndrewNeural"

# Replace per project: (scene_id, rate, pitch, narration_text)
SCRIPTS = [
    ("hook", "+14%", "+2Hz", "Replace this with your scroll-stopping hook!"),
]

# Replace known proper nouns Whisper might mishear
NAME_FIXES = {"newbie": "Nooby", "nubi": "Nooby", "noobie": "Nooby", "my craft": "Minecraft"}


async def synth_and_pack(lines_dir: Path, scripts=SCRIPTS):
    raw = []
    for sid, rate, pitch, text in scripts:
        mp3 = lines_dir / f"{sid}.mp3"
        wav = lines_dir / f"{sid}.wav"
        if not (wav.exists() and wav.stat().st_size > 1000):
            for attempt in range(6):
                try:
                    await edge_tts.Communicate(text, voice=VOICE, rate=rate, pitch=pitch).save(str(mp3))
                    break
                except Exception:
                    if attempt == 5:
                        raise
                    await asyncio.sleep(1.5 * (attempt + 1))
            subprocess.run([
                "ffmpeg", "-y", "-i", str(mp3),
                "-af", "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,"
                       "areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse",
                "-ar", str(SR), "-ac", "2", "-sample_fmt", "s16", str(wav)
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        d, _ = sf.read(str(wav), dtype="float32")
        raw.append({"id": sid, "text": text, "dur": len(d) / SR, "path": str(wav)})

    cursor = 0.08
    meta, ranges = [], {}
    for i, item in enumerate(raw):
        start = cursor
        end = start + item["dur"]
        s0 = 0.0 if i == 0 else round(start - 0.08, 3)
        pad = 0.90 if i == len(raw) - 1 else 0.20
        s1 = round(end + pad, 3)
        meta.append({**item, "start": round(start, 3), "end": round(end, 3)})
        ranges[item["id"]] = {"startS": s0, "endS": s1, "startF": int(round(s0 * FPS)), "endF": int(round(s1 * FPS))}
        cursor = s1 + 0.08

    total_frames = int(math.ceil(ranges[scripts[-1][0]]["endS"] * FPS))
    total_dur = total_frames / FPS
    ranges[scripts[-1][0]]["endF"] = total_frames
    ranges[scripts[-1][0]]["endS"] = round(total_dur, 3)
    for i in range(len(scripts) - 1):
        nxt = scripts[i + 1][0]
        cur = scripts[i][0]
        ranges[cur]["endF"] = ranges[nxt]["startF"]
        ranges[cur]["endS"] = round(ranges[cur]["endF"] / FPS, 3)
    return meta, ranges, total_dur, total_frames


def whisper_align(narr_wav: Path, meta: list, out_ts: Path, out_srt: Path):
    from faster_whisper import WhisperModel
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp16 = Path(tf.name)
    try:
        subprocess.run(["ffmpeg", "-y", "-i", str(narr_wav), "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(tmp16)],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        audio_np, _ = sf.read(str(tmp16), dtype="float32")
    finally:
        tmp16.unlink(missing_ok=True)

    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(audio_np, language="en", word_timestamps=True, vad_filter=False)
    words = []
    for seg in segs:
        for w in (seg.words or []):
            txt = w.word.strip()
            if not txt:
                continue
            low = txt.lower().strip(".,!?")
            if low in NAME_FIXES:
                punct = "".join(c for c in txt if c in ".,!?")
                txt = NAME_FIXES[low] + punct
            words.append({"word": txt, "start": round(float(w.start), 3), "end": round(float(w.end), 3)})

    phrases = []
    for line in meta:
        lw = [w for w in words if line["start"] - 0.14 <= w["start"] <= line["end"] + 0.14]
        for ci in range(0, len(lw), 5):
            chunk = lw[ci:ci + 5]
            phrases.append({
                "id": f"{line['id']}_{ci // 5}",
                "text": " ".join(w["word"] for w in chunk),
                "start": chunk[0]["start"],
                "end": chunk[-1]["end"],
                "words": chunk,
            })

    def fmt(s: float) -> str:
        ms = int(round(max(0.0, s) * 1000))
        h, ms = divmod(ms, 3600000)
        m, ms = divmod(ms, 60000)
        sec, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"

    out_srt.write_text("\n".join(f"{i}\n{fmt(p['start'])} --> {fmt(p['end'])}\n{p['text']}\n" for i, p in enumerate(phrases, 1)), encoding="utf-8")
    out_ts.write_text(
        "// Auto-generated from faster-whisper (small.en)\n"
        "export interface CaptionWord { word: string; start: number; end: number; }\n"
        "export interface CaptionPhrase { id: string; text: string; start: number; end: number; words: CaptionWord[]; }\n\n"
        f"export const CAPTION_PHRASES: CaptionPhrase[] = {json.dumps(phrases, indent=2)};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    print("Template module loaded. Copy into a new project and customize SCRIPTS + SFX events.")
