#!/usr/bin/env python3
"""
Align ASR / Whisper word timestamps onto an authored script using difflib.SequenceMatcher.
Preserves exact spoken timings from audio while eliminating proper-noun & homophone typos
(e.g., "I'll test green." -> "All tests green.", "Rin" -> "Ren").

Clean-room stdlib implementation (zero extra dependencies).

Usage (CLI):
  python3 align_script.py <heard_words.json> <script.txt> [output_words.json]

Input heard_words.json format:
  { "words": [{ "w": "All", "t": 0.12, "end": 0.31 }, ...] }
"""
import difflib
import json
import re
import sys
from pathlib import Path


def _norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def align_words_to_script(heard: list[dict], script_text: str, total_dur: float | None = None) -> list[dict]:
    """Respell heard tokens using script_text while keeping heard [t, end] timings."""
    sw = [tok for tok in script_text.split() if tok.strip()]
    if not sw or not heard:
        return heard

    sm = difflib.SequenceMatcher(
        a=[_norm(w) for w in sw],
        b=[_norm(x.get("w") or x.get("word") or "") for x in heard],
        autojunk=False,
    )
    starts: list[float | None] = [None] * len(sw)
    ends: list[float | None] = [None] * len(sw)

    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            hw = heard[blk.b + k]
            starts[blk.a + k] = float(hw.get("t", hw.get("start", 0.0)))
            ends[blk.a + k] = float(hw.get("end", starts[blk.a + k] + 0.25))

    # Interpolate any unmatched tokens smoothly between matched neighbors
    last_end = float(heard[-1].get("end", heard[-1].get("t", 0.0)))
    for i in range(len(sw)):
        if starts[i] is None:
            lo = next((j for j in range(i - 1, -1, -1) if starts[j] is not None), None)
            hi = next((j for j in range(i + 1, len(sw)) if starts[j] is not None), None)
            if lo is not None and hi is not None:
                t0 = ends[lo] if ends[lo] is not None else starts[lo]
                t1 = starts[hi]
                frac = (i - lo) / max(1, hi - lo)
                st = t0 + (t1 - t0) * max(0.0, frac - 0.5 / max(1, hi - lo))
                en = min(t1, st + max(0.12, (t1 - t0) / max(1, hi - lo)))
            elif lo is not None:
                st = (ends[lo] if ends[lo] is not None else starts[lo]) + 0.04
                en = min(total_dur, st + 0.22) if total_dur else st + 0.22
            elif hi is not None:
                st = max(0.0, starts[hi] - 0.22)
                en = starts[hi]
            else:
                st, en = 0.0, 0.22
            starts[i] = round(float(st), 3)
            ends[i] = round(float(max(st + 0.05, en)), 3)

    if total_dur is not None and ends[-1] is not None:
        ends[-1] = round(min(float(total_dur), float(ends[-1])), 3)
    elif ends[-1] is not None and ends[-1] > last_end + 0.8:
        ends[-1] = round(last_end, 3)

    return [{"w": sw[i], "t": round(float(starts[i]), 3), "end": round(float(ends[i]), 3)} for i in range(len(sw))]


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    in_p = Path(sys.argv[1])
    sc_p = Path(sys.argv[2])
    out_p = Path(sys.argv[3]) if len(sys.argv) >= 4 else in_p
    data = json.loads(in_p.read_text(encoding="utf-8"))
    heard = data["words"] if isinstance(data, dict) else data
    aligned = align_words_to_script(heard, sc_p.read_text(encoding="utf-8"))
    payload = {"words": aligned, "speech_end": aligned[-1]["end"] if aligned else 0.0}
    out_p.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"OK: aligned {len(aligned)} script words -> {out_p}")


if __name__ == "__main__":
    main()
