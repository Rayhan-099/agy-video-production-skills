#!/usr/bin/env python3
"""
Shortens excess silence between words WITHOUT touching speech cadence.
Scans inside word gaps for truly silent stretches (< -50 dBFS), keeps 70 ms
safety margin on each side, and crossfades cuts over 8 ms.

Usage:
  python3 tighten_pauses.py <in.wav> <words.json> <out.wav> [--target 0.36]
"""
import argparse
import json
import subprocess
import wave
from pathlib import Path

import numpy as np


def main():
    ap = argparse.ArgumentParser(description="Tighten silent gaps in narration without altering speech.")
    ap.add_argument("src", type=Path)
    ap.add_argument("words_json", type=Path)
    ap.add_argument("out_wav", type=Path)
    ap.add_argument("--target", type=float, default=0.36, help="Target median pause in seconds (default: 0.36)")
    args = ap.parse_args()

    sr = 48000
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(args.src), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    words = json.loads(args.words_json.read_text(encoding="utf-8"))["words"]

    gaps = [(float(words[i]["end"]), float(words[i + 1]["t"])) for i in range(len(words) - 1)]
    pauses = [b - c for c, b in gaps if b - c >= 0.15]
    if not pauses:
        print("No pauses >= 0.15s found; writing unmodified audio.")
        args.out_wav.parent.mkdir(parents=True, exist_ok=True)
        with wave.open(str(args.out_wav), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
        return

    med = float(np.median(pauses))
    scale = min(1.0, args.target / max(0.05, med))
    hop = sr // 200  # 5 ms frames
    n = len(a) // hop
    db = 20.0 * np.log10(np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(axis=1)) + 1e-9)
    quiet = db < -50.0

    margin = int(0.07 * sr)
    fade = int(0.008 * sr)
    cuts = []
    for end, start in gaps:
        if start - end < 0.15:
            continue
        lo = max(0, int((end - 0.15) * 200))
        hi = min(n, int((start + 0.15) * 200))
        best = (0, 0)
        run = None
        for k in range(lo, hi + 1):
            q = k < hi and bool(quiet[k])
            if q and run is None:
                run = k
            if not q and run is not None:
                if k - run > best[1] - best[0]:
                    best = (run, k)
                run = None
        s0, s1 = best[0] * hop, best[1] * hop
        sil = (s1 - s0) / sr
        remove = min(sil * (1.0 - scale), sil - 2 * margin / sr)
        if remove < 0.03:
            continue
        mid = (s0 + s1) // 2
        r = int(remove * sr)
        cuts.append((mid - r // 2, mid - r // 2 + r))

    if not cuts:
        print(f"Typical pause {med:.2f}s already tight; no cuts needed.")
        out = a
    else:
        pieces = []
        pos = 0
        for c0, c1 in cuts:
            seg = a[pos:c0].copy()
            if len(seg) >= fade:
                seg[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
            pieces.append(seg)
            pos = c1
            if pos + fade <= len(a):
                a[pos : pos + fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        pieces.append(a[pos:])
        out = np.concatenate(pieces)
        loudest = max(20.0 * np.log10(float(np.abs(a[c0:c1]).max()) + 1e-9) for c0, c1 in cuts)
        removed_s = sum(c1 - c0 for c0, c1 in cuts) / sr
        print(
            f"Typical pause {med:.2f}s -> scaled by {scale:.2f}; "
            f"{len(cuts)} pauses tightened, {removed_s:.2f}s removed "
            f"({len(a)/sr:.2f}s -> {len(out)/sr:.2f}s); loudest cut sample: {loudest:.1f} dBFS"
        )

    args.out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.out_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(out, -1.0, 1.0) * 32767.0).astype(np.int16).tobytes())


if __name__ == "__main__":
    main()
