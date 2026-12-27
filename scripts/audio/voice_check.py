#!/usr/bin/env python3
"""
Checks a voice-over WAV against target short-form narration benchmarks.
Zero external wrapper deps — uses ffmpeg + numpy + json directly.

Usage:
  python3 voice_check.py <narration.wav> <words.json>

Expected words.json format:
  { "words": [{ "w": "In", "t": 0.08, "end": 0.21 }, ...], "speech_end": 58.4 }
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np


def decode_16k_mono(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    wav, wj = Path(sys.argv[1]), Path(sys.argv[2])
    d = json.loads(wj.read_text(encoding="utf-8"))
    words = d["words"]
    end = float(d.get("speech_end", words[-1]["end"]))
    a = decode_16k_mono(wav)

    start = float(words[0]["t"])
    dur = max(0.1, end - start)
    wpm = len(words) / dur * 60.0
    speak_time = sum(max(0.01, float(w["end"]) - float(w["t"])) for w in words)
    wpm_speak = len(words) / max(0.1, speak_time) * 60.0

    gaps = [(float(words[i + 1]["t"]) - float(words[i]["end"]), i) for i in range(len(words) - 1)]
    pauses = [g for g in gaps if g[0] >= 0.15]
    med_pause = float(np.median([g[0] for g in pauses])) if pauses else 0.0
    long_gaps = [(round(g, 2), words[i]["w"], words[i + 1]["w"]) for g, i in gaps if g > 0.9]

    win = 1600  # 100 ms
    n = len(a) // win
    rms = np.sqrt((a[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)
    db = 20.0 * np.log10(rms)
    speech = db[db > -40.0]
    med_speech = float(np.median(speech)) if len(speech) else -99.0
    noise = float(np.percentile(db, 5)) if len(db) else -99.0
    peak = float(np.abs(a).max()) if len(a) else 0.0
    clipped = float((np.abs(a) > 0.985).mean() * 100.0) if len(a) else 0.0

    issues = []

    def row(name: str, val: str, ok: bool, note: str = ""):
        print(f"  {'ok  ' if ok else 'WARN'} {name:26s} {val}{('   <- ' + note) if note and not ok else ''}")
        if not ok:
            issues.append(name)

    print(f"voice-over: {len(words)} words, speech {start:.2f}s -> {end:.2f}s ({dur:.1f}s)")
    row("pace (overall)", f"{wpm:.0f} wpm (target ~188)", 160 <= wpm <= 220, "tighten pauses or speed up slightly" if wpm < 160 else "slightly fast")
    row("pace (while speaking)", f"{wpm_speak:.0f} wpm (target ~243)", 190 <= wpm_speak <= 290)
    row("pauses (median >=0.15s)", f"{med_pause:.2f}s over {len(pauses)} pauses (target ~0.36s)", 0.12 <= med_pause <= 0.55 or not pauses, "run tighten_pauses.py")
    row("long gaps (>0.9s)", f"{len(long_gaps)}: {long_gaps[:4]}", True)
    row("leading silence", f"{start:.2f}s", start < 0.6, "trim start of narration")
    row("speech level", f"{med_speech:.1f} dBFS median", med_speech > -35.0, "recorded very quietly")
    row("peak / clipping", f"{20.0 * np.log10(max(peak, 1e-6)):.1f} dBFS, {clipped:.3f}% clipped", clipped < 0.05, "lower input gain")
    row("SNR vs noise floor", f"{noise:.1f} dBFS floor ({med_speech - noise:.0f} dB SNR)", med_speech - noise > 25.0, "noisy source")
    print("RESULT:", "PASS — no problems found" if not issues else "check: " + ", ".join(issues))


if __name__ == "__main__":
    main()
