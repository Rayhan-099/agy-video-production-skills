#!/usr/bin/env python3
"""
AGY Story Direction DSL — Standalone Python Validator & JSON Compiler.
Zero third-party dependencies (stdlib only).

Usage:
  python3 compile_storyboard.py <input.story> [output.json]
"""
import json
import re
import sys
from pathlib import Path

BACKGROUNDS = {"apartment_day", "hallway_pink", "cafe_mint", "park_sunny", "kitchen_indigo", "sunset_balcony", "street_dusk"}
TIMES = {"morning", "day", "dusk", "evening", "night", "sunset"}
CAMS = {"static", "push_in", "pull_out", "pan_left", "pan_right", "close_up", "wide", "shake", "whip"}
TRANS = {"cut", "whip", "flash", "fade"}
POSITIONS = {"left", "center", "right", "far_left", "far_right"}
EXPRESSIONS = {
    "neutral", "happy", "sad", "angry", "embarrassed", "shocked", "confused",
    "crying", "smug", "nervous", "romantic", "jealous", "yandere", "deredere",
}
ACTIONS = {
    "idle", "wave", "point", "shrug", "step_back", "lean_in", "turn",
    "hold_prop", "hide_face", "panic", "bow", "nod", "shake_head", "celebrate", "flop",
}
FX_SET = {"speed_lines", "hearts", "sparkles", "sweat", "shadow_mood", "impact_flash", "petals"}
SFX_SET = {"whoosh", "pop", "sparkle", "buzz", "sting", "scratch", "click", "boom", "gasp", "none"}


class StoryError(ValueError):
    def __init__(self, line_no: int, msg: str):
        super().__init__(f"Line {line_no}: {msg}")
        self.line_no = line_no


def tokenize_kv(raw: str, line_no: int) -> dict:
    out = {}
    i, n = 0, len(raw)
    while i < n:
        while i < n and raw[i].isspace():
            i += 1
        if i >= n:
            break
        k0 = i
        while i < n and (raw[i].isalnum() or raw[i] == "_"):
            i += 1
        key = raw[k0:i].lower()
        if not key or i >= n or raw[i] != "=":
            raise StoryError(line_no, f'expected key=value near "{raw[k0:k0+18]}".')
        i += 1
        if i < n and raw[i] == '"':
            i += 1
            chars = []
            while i < n and raw[i] != '"':
                if raw[i] == "\\" and i + 1 < n:
                    i += 1
                chars.append(raw[i])
                i += 1
            if i >= n or raw[i] != '"':
                raise StoryError(line_no, f'unterminated quote for "{key}".')
            i += 1
            val = "".join(chars)
        else:
            v0 = i
            while i < n and not raw[i].isspace():
                i += 1
            val = raw[v0:i]
        out[key] = val
    return out


def _chk(val: str, allowed: set, field: str, line_no: int) -> str:
    if val not in allowed:
        raise StoryError(line_no, f'unknown {field} "{val}". Allowed: {", ".join(sorted(allowed))}.')
    return val


def compile_story(text: str) -> dict:
    lines = text.lstrip("\ufeff").replace("\r", "").split("\n")
    meta = {"title": "Untitled AGY Story", "fps": 30, "width": 1080, "height": 1920}
    characters = []
    beats = []

    in_body = not any(l.strip() == "---" for l in lines)
    cur_bg = "apartment_day"
    cur_time = "day"
    cur_cam = "push_in"
    cur_trans = "cut"
    cur_hud = None
    cur_actors = []
    cur_fx, cur_props, cur_sfx = [], [], []
    cur_dur = None
    cur_line = 1

    def flush(speaker=None, dialogue=None, force_line=None):
        nonlocal cur_fx, cur_props, cur_sfx, cur_dur, cur_trans
        if dialogue is None and cur_dur is None:
            return
        beat = {
            "id": f"b{len(beats) + 1:02d}",
            "lineNumber": force_line or cur_line,
            "background": cur_bg,
            "time": cur_time,
            "camera": cur_cam,
            "transition": cur_trans,
            "actors": [dict(a) for a in cur_actors],
            "fx": list(cur_fx),
            "props": list(cur_props),
            "sfx": list(cur_sfx),
        }
        if cur_dur is not None:
            beat["durationS"] = cur_dur
        if speaker is not None:
            beat["speaker"] = speaker
        if dialogue is not None:
            beat["dialogue"] = dialogue
        if cur_hud is not None:
            beat["hud"] = cur_hud
        beats.append(beat)
        cur_fx, cur_props, cur_sfx = [], [], []
        cur_dur = None
        cur_trans = "cut"

    for idx, line in enumerate(lines, start=1):
        raw = line.strip()
        if not raw or raw.startswith("#"):
            continue
        if not in_body:
            if raw == "---":
                in_body = True
                continue
            if ":" not in raw:
                raise StoryError(idx, f'invalid header line "{raw}".')
            k, v = raw.split(":", 1)
            k, v = k.strip().lower(), v.strip()
            if k == "title":
                meta["title"] = v
            elif k == "fps":
                meta["fps"] = int(v)
            elif k == "bgm":
                meta["bgm"] = v
            continue

        if raw.lower().startswith("character:"):
            rest = raw[len("character:"):].strip()
            parts = rest.split(None, 1)
            name = parts[0].lower()
            if not re.match(r"^[a-z][a-z0-9_]{1,23}$", name):
                raise StoryError(idx, f'invalid character name "{name}".')
            kv = tokenize_kv(parts[1], idx) if len(parts) > 1 else {}
            ch = {"name": name}
            for k in ("preset", "as", "hair", "top", "accent", "voice"):
                if k in kv:
                    ch[k] = kv[k]
            if "scale" in kv:
                ch["scale"] = float(kv["scale"])
            if "accessories" in kv:
                ch["accessories"] = [x for x in kv["accessories"].split(",") if x]
            characters.append(ch)
            continue

        if raw.startswith("[") and raw.endswith("]"):
            kv = tokenize_kv(raw[1:-1], idx)
            cur_line = idx
            if "scene" in kv:
                cur_bg = _chk(kv["scene"], BACKGROUNDS, "scene", idx)
                cur_actors = []
            if "background" in kv:
                cur_bg = _chk(kv["background"], BACKGROUNDS, "background", idx)
            if "time" in kv:
                cur_time = _chk(kv["time"], TIMES, "time", idx)
            if "cam" in kv:
                cur_cam = _chk(kv["cam"], CAMS, "cam", idx)
            if "transition" in kv:
                cur_trans = _chk(kv["transition"], TRANS, "transition", idx)
            if "hud" in kv:
                cur_hud = kv["hud"]
            if "fx" in kv:
                cur_fx.extend(_chk(x, FX_SET, "fx", idx) for x in kv["fx"].split(",") if x)
            if "props" in kv:
                cur_props.extend(x for x in kv["props"].split(",") if x)
            if "sfx" in kv:
                cur_sfx.extend(_chk(x, SFX_SET, "sfx", idx) for x in kv["sfx"].split(",") if x)
            if "hold" in kv:
                d = float(kv["hold"])
                if not (0.2 <= d <= 10.0):
                    raise StoryError(idx, f"hold must be 0.2..10s, got {d}.")
                cur_dur = d
                flush(force_line=idx)
            if "actor" in kv:
                aid = kv["actor"].lower()
                existing = next((a for a in cur_actors if a["id"] == aid), None)
                entry = dict(existing) if existing else {
                    "id": aid, "position": "center", "layer": len(cur_actors) + 1,
                    "expression": "neutral", "action": "idle",
                }
                if "pos" in kv:
                    entry["position"] = _chk(kv["pos"], POSITIONS, "pos", idx)
                if "expr" in kv:
                    entry["expression"] = _chk(kv["expr"], EXPRESSIONS, "expr", idx)
                if "act" in kv:
                    entry["action"] = _chk(kv["act"], ACTIONS, "act", idx)
                if "layer" in kv:
                    entry["layer"] = int(kv["layer"])
                if "scale" in kv:
                    entry["scale"] = float(kv["scale"])
                if "facing" in kv:
                    entry["facing"] = -1 if kv["facing"] in ("left", "-1") else 1
                if "prop" in kv:
                    entry["prop"] = kv["prop"]
                if existing:
                    existing.update(entry)
                else:
                    cur_actors.append(entry)
            continue

        m = re.match(r'^([a-zA-Z0-9_]+)\s*:\s*"(.*)"$', raw)
        if m:
            flush(speaker=m.group(1).lower(), dialogue=m.group(2), force_line=idx)
            continue
        raise StoryError(idx, f'unrecognized directive "{raw}".')

    if not beats:
        raise StoryError(1, "story produced zero beats.")
    return {"meta": meta, "characters": characters, "beats": beats}


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    in_p = Path(sys.argv[1])
    ast = compile_story(in_p.read_text(encoding="utf-8"))
    out_p = Path(sys.argv[2]) if len(sys.argv) >= 3 else in_p.with_suffix(".storyboard.json")
    out_p.write_text(json.dumps(ast, indent=2), encoding="utf-8")
    print(f"OK: compiled {len(ast['beats'])} beats, {len(ast['characters'])} characters -> {out_p}")


if __name__ == "__main__":
    main()
