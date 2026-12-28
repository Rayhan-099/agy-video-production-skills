#!/usr/bin/env bash
# Check local toolchain readiness for AGY Video Studio.
set -u

ok=0
miss=0
check_cmd() {
  local name="$1" req="$2" note="$3"
  if command -v "$name" >/dev/null 2>&1; then
    printf "  [OK]   %-14s %s\n" "$name" "$(command -v "$name")"
    ok=$((ok + 1))
  else
    printf "  [%s] %-14s %s\n" "$req" "$name" "$note"
    if [ "$req" = "MISS" ]; then miss=$((miss + 1)); fi
  fi
}

echo "=== AGY Video Studio Environment Check ==="
check_cmd node        MISS "Install Node.js 18+ (https://nodejs.org)"
check_cmd npm         MISS "Bundled with Node.js"
check_cmd python3     MISS "Install Python 3.10+"
check_cmd ffmpeg      MISS "Install FFmpeg with libx264"
check_cmd ffprobe     MISS "Bundled with FFmpeg"
check_cmd git         WARN "Recommended for cloning/updates"
check_cmd fluidsynth  OPT  "Optional: needed only for MIDI/SoundFont scoring"

echo "=== FFmpeg Filters ==="
if command -v ffmpeg >/dev/null 2>&1; then
  filters="$(ffmpeg -hide_banner -filters 2>/dev/null || true)"
  for f in rubberband drawtext blackdetect freezedetect ebur128; do
    if printf "%s" "$filters" | grep -q " $f "; then
      printf "  [OK]   filter:%s\n" "$f"
    else
      printf "  [OPT]  filter:%s (not compiled in; fallback used where available)\n" "$f"
    fi
  done
fi

echo "=== Python Audio/QA Packages ==="
PY="${PYTHON:-python3}"
"$PY" - <<'PY'
for pkg in ["edge_tts", "faster_whisper", "numpy", "scipy", "soundfile", "mido", "PIL"]:
    try:
        __import__(pkg)
        print(f"  [OK]   python:{pkg}")
    except Exception:
        print(f"  [WARN] python:{pkg} (run: pip install -r requirements.txt)")
PY

echo "=== Summary: $ok core tools present, $miss missing ==="
exit "$miss"
