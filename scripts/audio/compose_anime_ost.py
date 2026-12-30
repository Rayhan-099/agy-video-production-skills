#!/usr/bin/env python3
"""
Compose a 3-Act Scene-Matched Original Anime OST using mido + FluidSynth.
Fixed 120 BPM reference grid locks Act transitions identically to story cue seconds:
  - Act 1 (0 -> act2_s):       Upbeat slice-of-life rom-com (pizzicato, marimba, glock, bass, brush kit)
  - Act 2 (act2_s -> act3_s):  Tense midnight reveal (celesta music-box, bowed cello drone, soft pulse)
  - Act 3 (act3_s -> total_s): Confession / golden sunset finale (harp gliss, piano arpeggios, strings)

Zero hardcoded user paths: pass --sf2 <path.sf2> or set AGY_SF2 env var.

Usage:
  python compose_anime_ost.py <act2_s> <act3_s> <total_s> <out_wav> [--sf2 /path/to/soundfont.sf2]
"""
import argparse
import os
import subprocess
from pathlib import Path

from mido import Message, MetaMessage, MidiFile, MidiTrack

TICKS = 480


def sec_to_ticks(sec: float, tempo_us: int) -> int:
    return max(0, int(round(sec * 1_000_000 * TICKS / tempo_us)))


def build_midi(act2_s: float, act3_s: float, total_s: float, out_mid: Path):
    tempo_us = 500_000  # 120 BPM reference grid for exact second-to-tick cue locks
    mid = MidiFile(ticks_per_beat=TICKS)

    def mk_track(name: str, channel: int, program: int | None = None, vol: int = 100, pan: int = 64):
        tr = MidiTrack()
        tr.append(MetaMessage("track_name", name=name, time=0))
        if channel == 9:
            tr.append(Message("control_change", channel=9, control=7, value=vol, time=0))
        else:
            if program is not None:
                tr.append(Message("program_change", channel=channel, program=program, time=0))
            tr.append(Message("control_change", channel=channel, control=7, value=vol, time=0))
            tr.append(Message("control_change", channel=channel, control=10, value=pan, time=0))
            tr.append(Message("control_change", channel=channel, control=91, value=48, time=0))
        mid.tracks.append(tr)
        return tr

    meta = MidiTrack()
    meta.append(MetaMessage("set_tempo", tempo=tempo_us, time=0))
    meta.append(MetaMessage("time_signature", numerator=4, denominator=4, time=0))
    mid.tracks.append(meta)

    tr_pizz   = mk_track("Pizzicato",  0, 45, vol=96,  pan=44)
    tr_marim  = mk_track("Marimba",    1, 12, vol=82,  pan=78)
    tr_glock  = mk_track("Glock",      2, 9,  vol=68,  pan=86)
    tr_bass   = mk_track("Bass",       3, 32, vol=92,  pan=62)
    tr_piano  = mk_track("Piano",      4, 0,  vol=94,  pan=58)
    tr_celest = mk_track("Celesta",    5, 8,  vol=88,  pan=70)
    tr_cello  = mk_track("CelloDrone", 6, 42, vol=86,  pan=48)
    tr_str    = mk_track("Strings",    7, 48, vol=80,  pan=64)
    tr_harp   = mk_track("Harp",       8, 46, vol=84,  pan=80)
    tr_drum   = mk_track("Drums",      9, None, vol=68, pan=64)

    ev: dict[int, list[tuple[int, Message]]] = {id(t): [] for t in mid.tracks}

    def note(tr, t_s: float, dur_s: float, ch: int, pitch: int, vel: int):
        if t_s >= total_s - 0.05 or pitch < 20 or pitch > 108:
            return
        en_s = min(total_s - 0.02, t_s + dur_s)
        if en_s <= t_s + 0.01:
            return
        ev[id(tr)].append((sec_to_ticks(t_s, tempo_us), Message("note_on", channel=ch, note=pitch, velocity=max(1, min(127, vel)))))
        ev[id(tr)].append((sec_to_ticks(en_s, tempo_us), Message("note_off", channel=ch, note=pitch, velocity=0)))

    # ACT 1: Upbeat playful rom-com groove (Fmaj7 -> Dm7 -> Bbmaj7 -> C7)
    beat_s = 0.48
    prog1 = [
        (41, [53, 57, 60, 64]),
        (38, [50, 53, 57, 60]),
        (46, [58, 62, 65, 69]),
        (48, [55, 58, 60, 64]),
    ]
    mel1 = [
        [72, 74, 76, 72, 79, 76, 74, 72],
        [74, 72, 69, 74, 77, 76, 74, 69],
        [70, 74, 77, 74, 81, 77, 74, 70],
        [72, 76, 79, 76, 74, 72, 70, 72],
    ]
    t, bar = 0.0, 0
    while t < act2_s - 0.25:
        root, chd = prog1[bar % len(prog1)]
        mel = mel1[bar % len(mel1)]
        note(tr_bass, t, beat_s * 0.85, 3, root, 76)
        if t + beat_s * 2 < act2_s - 0.15:
            note(tr_bass, t + beat_s * 2, beat_s * 0.85, 3, root + 7, 68)
        for i, b_off in enumerate([0.0, 1.0, 2.0, 3.0]):
            st = t + b_off * beat_s
            if st < act2_s - 0.15:
                for p in chd:
                    note(tr_pizz, st, beat_s * 0.42, 0, p, 68 if i % 2 == 0 else 58)
        for j, m_pitch in enumerate(mel):
            st = t + j * (beat_s * 0.5)
            if st < act2_s - 0.15:
                if j not in (3, 7) or bar % 2 == 1:
                    note(tr_marim, st, beat_s * 0.44, 1, m_pitch, 66 if j % 2 == 0 else 52)
                if j in (0, 4) and bar % 2 == 0:
                    note(tr_glock, st, beat_s * 0.9, 2, m_pitch + 12, 46)
        for k in range(8):
            st = t + k * (beat_s * 0.5)
            if st < act2_s - 0.12:
                note(tr_drum, st, 0.08, 9, 42, 34 if k % 2 == 0 else 24)
                if k in (0, 4):
                    note(tr_drum, st, 0.1, 9, 36, 48)
                if k in (2, 6):
                    note(tr_drum, st, 0.08, 9, 37, 38)
        t += beat_s * 4
        bar += 1

    # ACT 2: Tense music-box & bowed cello reveal
    note(tr_cello, act2_s, 1.8, 6, 38, 86)
    note(tr_cello, act2_s, 1.8, 6, 45, 62)
    note(tr_harp,  act2_s, 0.6, 8, 62, 66)
    prog2 = [
        (38, [62, 65, 69, 73]),
        (34, [62, 65, 70, 74]),
        (31, [62, 67, 70, 73]),
        (33, [61, 64, 67, 73]),
    ]
    t, bar, beat2 = act2_s, 0, 0.54
    while t < act3_s - 0.25:
        root, arp = prog2[bar % len(prog2)]
        dur_hold = max(0.3, min(beat2 * 3.8, act3_s - t - 0.05))
        note(tr_cello, t, dur_hold, 6, root, 72)
        note(tr_str,   t, dur_hold, 7, root + 24, 42)
        for k, p in enumerate(arp + [arp[2], arp[1]]):
            st = t + k * (beat2 * 0.62)
            if st < act3_s - 0.15:
                note(tr_celest, st, beat2 * 0.72, 5, p + 12, 68 - k * 4)
        if t + beat2 < act3_s - 0.15:
            note(tr_drum, t, 0.12, 9, 36, 42)
            note(tr_drum, t + 0.22, 0.12, 9, 36, 30)
        t += beat2 * 3.6
        bar += 1

    # ACT 3: Ascending harp gliss -> warm grand piano & soaring strings finale
    for i, gp in enumerate([60, 64, 67, 71, 72, 76, 79, 83, 84]):
        note(tr_harp, act3_s + i * 0.045, 0.9, 8, gp, 54 + i * 4)
    prog3 = [
        (41, [53, 57, 60, 64, 67]),
        (43, [55, 59, 62, 64, 67]),
        (40, [52, 55, 59, 62, 67]),
        (45, [57, 60, 64, 67, 72]),
        (38, [50, 53, 57, 60, 64]),
        (43, [55, 59, 62, 65, 69]),
        (48, [60, 64, 67, 71, 74]),
        (41, [53, 57, 60, 64, 69]),
    ]
    t, bar, beat3 = act3_s + 0.08, 0, 0.44
    while t < total_s - 0.18:
        root, chd = prog3[bar % len(prog3)]
        last_bar = (t + beat3 * 4 >= total_s - 0.12)
        seg = min(beat3 * 4, total_s - t - 0.05)
        note(tr_bass, t, seg * 0.95, 3, root, 70 if not last_bar else 58)
        for p in chd[:3]:
            note(tr_str, t, seg * 0.96, 7, p + 12, 48 if not last_bar else 40)
        for j, p in enumerate(chd):
            st = t + j * (beat3 * 0.48)
            if st < total_s - 0.14:
                note(tr_piano, st, beat3 * 1.4, 4, p, 70 if j == 0 else 58)
        if t + beat3 * 2 < total_s - 0.2:
            note(tr_glock, t, beat3 * 1.6, 2, chd[-1] + 12, 44)
            note(tr_harp,  t + beat3 * 2, beat3 * 1.5, 8, chd[2] + 12, 46)
        t += beat3 * 3.4
        bar += 1

    for tr in mid.tracks:
        if id(tr) not in ev or not ev[id(tr)]:
            continue
        cur = 0
        for abs_t, msg in sorted(ev[id(tr)], key=lambda x: (x[0], 0 if x[1].type == "note_off" else 1)):
            msg.time = max(0, abs_t - cur)
            tr.append(msg)
            cur = abs_t

    mid.save(str(out_mid))
    print(f"Wrote MIDI OST: {out_mid} (Act2={act2_s:.2f}s, Act3={act3_s:.2f}s, Total={total_s:.2f}s)")


def render_wav(mid_path: Path, out_wav: Path, sf2: Path, total_s: float):
    raw_wav = out_wav.with_suffix(".raw.wav")
    subprocess.check_call([
        "fluidsynth", "-ni", "-q", "-F", str(raw_wav), "-r", "48000", str(sf2), str(mid_path),
    ])
    fade_st = max(0.2, total_s - 1.1)
    af = (
        f"atrim=0:{total_s:.4f},highpass=f=45,"
        f"equalizer=f=3200:t=q:w=1.4:g=-1.2,"  # gentle vocal-pocket carve
        f"afade=t=in:st=0:d=0.18,afade=t=out:st={fade_st:.3f}:d=1.0,"
        f"loudnorm=I=-15.0:TP=-1.0:LRA=9.0"
    )
    subprocess.check_call([
        "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
        "-af", af, "-ar", "48000", "-ac", "2", str(out_wav),
    ])
    raw_wav.unlink(missing_ok=True)
    print(f"Rendered OST WAV: {out_wav}")


def main():
    ap = argparse.ArgumentParser(description="Compose a 3-Act scene-matched anime OST via mido + FluidSynth.")
    ap.add_argument("act2_s", type=float, help="Timestamp (s) for Act 2 tension/reveal shift")
    ap.add_argument("act3_s", type=float, help="Timestamp (s) for Act 3 payoff/confession shift")
    ap.add_argument("total_s", type=float, help="Total video duration (s)")
    ap.add_argument("out_wav", type=Path, help="Output stereo 48 kHz WAV path")
    ap.add_argument("--sf2", type=Path, default=os.environ.get("AGY_SF2"), help="Path to GeneralUser-GS.sf2 (or set AGY_SF2)")
    args = ap.parse_args()
    if not args.sf2 or not Path(args.sf2).exists():
        raise SystemExit("SoundFont not found. Pass --sf2 /path/to/GeneralUser-GS.sf2 or set AGY_SF2.")
    mid = args.out_wav.with_suffix(".mid")
    build_midi(args.act2_s, args.act3_s, args.total_s, mid)
    render_wav(mid, args.out_wav, Path(args.sf2), args.total_s)


if __name__ == "__main__":
    main()
