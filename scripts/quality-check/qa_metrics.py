#!/usr/bin/env python3
"""
Zero-OpenCV quantitative style & retention QA scorer (ffmpeg + numpy + PIL only).
Measures brightness/sat/hue distribution, Sobel edge density, frame-to-frame motion,
static fraction, shot cuts/min, bright->dark/warmth arc, audio dead-stop hold,
and optional Whisper WPM/pause median (using raw FFmpeg f32le PCM — PyAV-safe!).

Usage:
  python3 qa_metrics.py score <video.mp4> [--out qa/metrics] [--whisper] [--name my_reel] [--visual 82] [--log qa/scores.csv]
"""
import argparse
import csv
import datetime
import json
import subprocess
from pathlib import Path

import numpy as np

W, H = 180, 320  # fast 9:16 analysis proxy
BAND = (int(H * 0.62), int(H * 0.78))  # exclude caption band from motion/detail metrics

# Reference targets calibrated for high-retention vertical story Shorts/Reels
TARGETS = {
    "edge_mean": 0.14,           # rich textured framing (avoid bare sky/floor < 0.08)
    "motion_median": 8.5,        # lively camera push-in / action (abs diff 0..255)
    "static_fraction": 0.02,     # <= 2% near-frozen frames
    "cuts_per_min": 36.0,        # ~1.5-1.7s mean shot length
    "arc_warmth": 1.45,          # subtle tonal progression across film
    "silent_hold": 0.9,          # brief comedic/final hold (~0.4-1.3s)
    "wpm": 188.0,                # crisp storyteller pace
    "pause_median": 0.36,        # tight pauses
}
WEIGHTS = {"detail": 15, "camera": 20, "pacing": 20, "arc": 10, "sound": 10, "narration": 15, "stability": 10}


def close(x: float, target: float, tol: float) -> float:
    return float(max(0.0, 1.0 - abs(x - target) / tol)) if tol > 0 else 0.0


def probe_fps_dur(video: Path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=r_frame_rate,nb_frames",
        "-show_entries", "format=duration",
        "-of", "json", str(video),
    ]).decode()
    data = json.loads(out)
    s = data["streams"][0]
    num, den = s["r_frame_rate"].split("/")
    fps = float(num) / float(den)
    dur = float(data["format"]["duration"])
    return fps, dur


def sobel_density(gray: np.ndarray, mask: np.ndarray) -> float:
    gx = (
        -gray[:-2, :-2] + gray[:-2, 2:]
        - 2.0 * gray[1:-1, :-2] + 2.0 * gray[1:-1, 2:]
        - gray[2:, :-2] + gray[2:, 2:]
    )
    gy = (
        -gray[:-2, :-2] - 2.0 * gray[:-2, 1:-1] - gray[:-2, 2:]
        + gray[2:, :-2] + 2.0 * gray[2:, 1:-1] + gray[2:, 2:]
    )
    mag = np.sqrt(gx * gx + gy * gy)
    m = mask[1:-1, 1:-1]
    return float((mag[m] > 180.0).mean())


def rgb_hist(frame: np.ndarray) -> np.ndarray:
    h_r = np.histogram(frame[..., 0], 16, (0, 256))[0]
    h_g = np.histogram(frame[..., 1], 16, (0, 256))[0]
    h_b = np.histogram(frame[..., 2], 16, (0, 256))[0]
    h = np.concatenate([h_r, h_g, h_b]).astype(np.float64)
    return h / max(1.0, h.sum())


def analyze_video(video: Path, sample_fps: float = 10.0):
    fps, dur = probe_fps_dur(video)
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(video),
        "-vf", f"fps={sample_fps},scale={W}:{H}",
        "-pix_fmt", "rgb24", "-f", "rawvideo", "-",
    ])
    frame_bytes = W * H * 3
    n = len(raw) // frame_bytes
    frames = np.frombuffer(raw[: n * frame_bytes], dtype=np.uint8).reshape(n, H, W, 3)

    mask = np.ones((H, W), dtype=bool)
    mask[BAND[0]:BAND[1], :] = False

    dens, luma, warmth, motion = [], [], [], []
    cuts = [0]
    prev_g = None
    prev_h = None

    for i in range(n):
        f = frames[i].astype(np.float32)
        g = 0.299 * f[..., 0] + 0.587 * f[..., 1] + 0.114 * f[..., 2]
        dens.append(sobel_density(g, mask))
        luma.append(float(g[mask].mean()))
        warmth.append(float(f[..., 0][mask].mean() / max(1.0, f[..., 2][mask].mean())))

        g_masked = g.copy()
        g_masked[BAND[0]:BAND[1], :] = 0.0
        h = rgb_hist(frames[i])
        if prev_g is not None:
            bc = float(np.sum(np.sqrt(prev_h * h)))
            bhat = float(np.sqrt(max(0.0, 1.0 - bc)))
            dp = float(np.abs(g_masked - prev_g).mean())
            if (bhat > 0.36 or (bhat > 0.24 and dp > 28.0)) and (i - cuts[-1]) >= max(2, int(round(0.2 * sample_fps))):
                cuts.append(i)
            else:
                motion.append(dp)
        prev_g = g_masked
        prev_h = h

    lens = np.diff(cuts + [n]) / sample_fps
    third = max(1, n // 3)
    mot = np.asarray(motion, dtype=np.float32) if motion else np.zeros(1, dtype=np.float32)
    return {
        "video": str(video),
        "fps": round(fps, 2),
        "duration_s": round(dur, 3),
        "edge_mean": round(float(np.mean(dens)), 4),
        "luma_mean": round(float(np.mean(luma)), 2),
        "warmth_mean": round(float(np.mean(warmth)), 3),
        "arc_luma": round(float(np.mean(luma[-third:]) / max(1.0, np.mean(luma[:third]))), 3),
        "arc_warmth": round(float(np.mean(warmth[-third:]) / max(0.01, np.mean(warmth[:third]))), 3),
        "motion_median": round(float(np.median(mot)), 3),
        "static_fraction": round(float((mot < 0.6).mean()), 4),
        "shots": int(len(lens)),
        "shot_mean_s": round(float(lens.mean()), 3),
        "shot_median_s": round(float(np.median(lens)), 3),
        "cuts_per_min": round(float((len(lens) - 1) / max(0.1, dur) * 60.0), 2),
    }


def analyze_audio(video: Path, dur: float, run_whisper: bool):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(video),
        "-ac", "1", "-ar", "16000", "-f", "f32le", "-",
    ])
    a = np.frombuffer(raw, dtype=np.float32)
    res = {}
    if len(a) > 1600:
        win = 160  # 10 ms
        m = len(a) // win
        rms = np.sqrt((a[: m * win].reshape(m, win) ** 2).mean(axis=1) + 1e-12)
        db = 20.0 * np.log10(rms)
        loud = np.nonzero(db > -48.0)[0]
        end_s = (loud[-1] + 1) * win / 16000.0 if len(loud) else 0.0
        res["sound_end_s"] = round(float(end_s), 3)
        res["silent_hold_s"] = round(float(max(0.0, dur - end_s)), 3)
        if run_whisper:
            from faster_whisper import WhisperModel
            model = WhisperModel("small.en", device="cpu", compute_type="int8")
            segs, _ = model.transcribe(a, word_timestamps=True, language="en", vad_filter=False)
            ws = [w for s in segs for w in (s.words or [])]
            if len(ws) > 3:
                gaps = [ws[i + 1].start - ws[i].end for i in range(len(ws) - 1)]
                pauses = [g for g in gaps if g >= 0.15]
                res["words"] = len(ws)
                res["wpm"] = round(float(len(ws) / max(0.1, ws[-1].end - ws[0].start) * 60.0), 1)
                res["pause_median_s"] = round(float(np.median(pauses)), 3) if pauses else 0.0
    return res


def score_metrics(m: dict) -> tuple[float, dict]:
    ed = m["edge_mean"]
    detail_sc = 1.0 if 0.09 <= ed <= 0.24 else (close(ed, 0.09, 0.08) if ed < 0.09 else close(ed, 0.24, 0.14))
    sub = {
        "detail": detail_sc,
        "camera": 0.65 * close(m["motion_median"], TARGETS["motion_median"], 8.0) + 0.35 * (1.0 if m["static_fraction"] <= 0.02 else close(m["static_fraction"], 0.02, 0.12)),
        "pacing": close(m["cuts_per_min"], TARGETS["cuts_per_min"], 32.0),
        "arc": close(m["arc_warmth"], TARGETS["arc_warmth"], 1.1),
        "sound": 1.0 if 0.0 <= m.get("silent_hold_s", 0.0) <= 1.35 else close(m.get("silent_hold_s", 0.0), 0.9, 1.5),
        "stability": max(0.0, 1.0 - m["static_fraction"] * 5.0),
    }
    used_w = {k: WEIGHTS[k] for k in sub}
    if "wpm" in m:
        sub["narration"] = 0.6 * close(m["wpm"], TARGETS["wpm"], 65.0) + 0.4 * close(m.get("pause_median_s", 0.36), TARGETS["pause_median"], 0.35)
        used_w["narration"] = WEIGHTS["narration"]
    total = sum(sub[k] * used_w[k] for k in sub) / sum(used_w.values()) * 100.0
    return round(float(total), 1), {k: round(v * 100.0, 1) for k, v in sub.items()}


def main():
    ap = argparse.ArgumentParser(description="Quantitative QA metrics & style-score tool (no OpenCV).")
    ap.add_argument("video", type=Path)
    ap.add_argument("--out", type=Path, default=None, help="Optional dir to write metrics_report.json")
    ap.add_argument("--whisper", action="store_true", help="Also measure narration WPM & median pause via faster-whisper")
    ap.add_argument("--name", type=str, default=None)
    ap.add_argument("--visual", type=float, default=None, help="Fresh-eyes 0-100 visual rubric score")
    ap.add_argument("--log", type=Path, default=None, help="Append score row to CSV log")
    args = ap.parse_args()

    m = analyze_video(args.video)
    m.update(analyze_audio(args.video, m["duration_s"], args.whisper))
    measured, cats = score_metrics(m)

    print(f"=== QA METRICS: {args.video.name} ===")
    for k, v in m.items():
        if k != "video":
            print(f"  {k:18s}: {v}")
    print("\n=== CATEGORY SCORES (0-100, weakest first) ===")
    for k, v in sorted(cats.items(), key=lambda kv: kv[1]):
        print(f"  {k:12s}: {v:5.1f}")
    print(f"\nMEASURED SCORE: {measured:.1f} / 100")

    final = measured
    if args.visual is not None:
        final = round(0.70 * measured + 0.30 * args.visual, 1)
        print(f"VISUAL SCORE  : {args.visual:.1f} / 100")
        print(f"FINAL SCORE   : {final:.1f} / 100  (70% measured + 30% visual)")
        if final >= 85.0:
            print("GOAL REACHED (>= 85.0)!")

    if args.out:
        args.out.mkdir(parents=True, exist_ok=True)
        (args.out / "metrics_report.json").write_text(
            json.dumps({"metrics": m, "categories": cats, "measured": measured, "visual": args.visual, "final": final}, indent=2)
        )
        print(f"Wrote {args.out / 'metrics_report.json'}")

    if args.log:
        args.log.parent.mkdir(parents=True, exist_ok=True)
        new_file = not args.log.exists()
        with args.log.open("a", newline="") as fh:
            wr = csv.writer(fh)
            if new_file:
                wr.writerow(["date", "name", "measured", "visual", "final", "cuts_per_min", "motion_median", "edge_mean", "static_fraction"])
            wr.writerow([
                datetime.date.today().isoformat(),
                args.name or args.video.stem,
                measured,
                "" if args.visual is None else args.visual,
                final,
                m["cuts_per_min"],
                m["motion_median"],
                m["edge_mean"],
                m["static_fraction"],
            ])
        print(f"Logged to {args.log}")


if __name__ == "__main__":
    main()
