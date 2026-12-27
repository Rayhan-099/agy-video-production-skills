#!/usr/bin/env python3
"""
Checks a draft short-form video script against measured retention structures:
  - world      : 12-Part Viral World Story (~2 min, 370-435 words, callback coda)
  - timetravel : Absurd POV / Time-Travel Comedy (~75s, 225-246 words, loop ending)
  - reel       : Fast Instagram/Shorts Reel (30-65s, 90-210 words, punchy hook)

Usage:
  python3 script_check.py <script.txt> [--family world|timetravel|reel]
"""
import argparse
import re
import statistics as st
from pathlib import Path

WORD = r"[A-Za-z0-9'-]+"


def norm(t: str) -> str:
    return t.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"')


def words_of(t: str):
    return re.findall(WORD, norm(t).lower())


def sentences(t: str):
    return [s.strip() for s in re.split(r'(?<=[.!?…])["\']?\s+', t.strip()) if re.search(r"[A-Za-z]", s)]


def main():
    ap = argparse.ArgumentParser(description="Validate script pacing and structure.")
    ap.add_argument("script", type=Path)
    ap.add_argument("--family", choices=["world", "timetravel", "reel"], default=None)
    args = ap.parse_args()

    text = norm(args.script.read_text(encoding="utf-8").strip())
    low = text.lower()
    w = words_of(text)
    sents = sentences(text)
    lens = [len(words_of(s)) for s in sents] or [0]

    family = args.family
    if family is None:
        if len(w) <= 220:
            family = "reel"
        elif low.startswith("in this world"):
            family = "world"
        else:
            family = "timetravel"

    ranges = {
        "world": {
            "words": (370, 435),
            "sentences": (49, 68),
            "median sentence": (5, 7),
            "longest sentence": (16, 25),
            "fragments <=4 words %": (22, 41),
            "starts with And %": (4, 13),
        },
        "timetravel": {
            "words": (225, 246),
            "sentences": (21, 29),
            "median sentence": (8, 11),
            "longest sentence": (14, 24),
            "fragments <=4 words %": (14, 28),
            "starts with And %": (0, 8),
        },
        "reel": {
            "words": (90, 210),
            "sentences": (12, 36),
            "median sentence": (4, 9),
            "longest sentence": (10, 22),
            "fragments <=4 words %": (15, 50),
            "starts with And %": (0, 18),
        },
    }[family]
    slack = {"words": 15, "sentences": 5, "median sentence": 0.5, "longest sentence": 3, "fragments <=4 words %": 5, "starts with And %": 4}

    first_words = [words_of(s)[0] for s in sents if words_of(s)]
    got = {
        "words": len(w),
        "sentences": len(sents),
        "median sentence": st.median(lens),
        "longest sentence": max(lens),
        "fragments <=4 words %": round(sum(1 for x in lens if x <= 4) / len(lens) * 100),
        "starts with And %": round(first_words.count("and") / max(1, len(first_words)) * 100),
    }

    issues = []

    def row(name, val, ok, note=""):
        print(f"  {'ok   ' if ok else 'CHECK'} {name:28s} {val}{('   <- ' + note) if note and not ok else ''}")
        if not ok:
            issues.append(name)

    def pct_at(idx):
        return round(sum(lens[:idx]) / max(1, len(w)) * 100)

    print(f"script check ({family} family): {args.script}")
    print(f"  estimated length @ 188 wpm: {len(w) / 188 * 60:.1f}s")
    for k, (lo, hi) in ranges.items():
        row(k, f"{got[k]}  (target {lo}-{hi})", lo - slack[k] <= got[k] <= hi + slack[k])

    print("structure:")
    if family == "world":
        row("opens 'In this world,'", sents[0][:56], low.startswith("in this world,"))
        ys = next((i for i, s in enumerate(sents) if s.lower().startswith("you see,")), None)
        row("'You see,' in first 8%", "absent" if ys is None else f"at {pct_at(ys)}%", ys is not None and pct_at(ys) <= 8)
        turn = next((i for i, s in enumerate(sents) if 32 <= pct_at(i) <= 48 and re.match(r"(then|until|this|so the next|at (sunrise|noon|dawn|midnight|sunset)|one (day|night|morning))\b", s.lower())), None)
        row("turn at 34-43%", "not found" if turn is None else f"at {pct_at(turn)}%: {sents[turn][:44]}", turn is not None, "start event with Then/Until/One day")
        coda = next((i for i in range(max(0, len(sents) - 5), len(sents)) if re.match(r"(and )?now\b|and every|he still|she still", sents[i].lower())), None)
        row("present-tense coda", "not found" if coda is None else f"at {pct_at(coda)}%: {sents[coda][:44]}", coda is not None, "close with 'Now...' callback")
        row("finished last line <=14w", f"{lens[-1]}w: {sents[-1][:52]}", lens[-1] <= 14 and not sents[-1].endswith(("…", "...")))
    elif family == "timetravel":
        row("loop/unfinished ending", sents[-1][-40:], sents[-1].endswith(("…", "...")) or lens[-1] <= 12)
    else:
        row("punchy opening <=14w", f"{lens[0]}w: {sents[0][:56]}", lens[0] <= 14, "shorten hook sentence")
        row("punchy closing <=14w", f"{lens[-1]}w: {sents[-1][:56]}", lens[-1] <= 14, "tighten punchline")

    print("RESULT:", "PASS" if not issues else "check: " + ", ".join(issues))


if __name__ == "__main__":
    main()
