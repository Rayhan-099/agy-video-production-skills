#!/usr/bin/env bash
# Render a Remotion composition (2D SVG or 3D WebGL) and finalize to TV-range BT.709 H.264 MP4.
# Usage: ./render_reel.sh <project_dir> <composition_id> <output_basename> [3d|2d]
set -euo pipefail

PROJECT="${1:?Usage: $0 <project_dir> <composition_id> <output_basename> [3d|2d]}"
COMP="${2:?Composition ID required}"
NAME="${3:?Output basename required (without .mp4)}"
MODE="${4:-3d}"

cd "$PROJECT"
RAW="renders/${NAME}_raw.mp4"
FINAL="renders/${NAME}_final.mp4"

npx tsc --noEmit
if [ "$MODE" = "2d" ]; then
  npx remotion render src/index.ts "$COMP" "$RAW" \
    --codec=h264 --pixel-format=yuv420p --crf=18 --concurrency=2
else
  npx remotion render src/index.ts "$COMP" "$RAW" \
    --codec=h264 --pixel-format=yuv420p --crf=18 --gl=swangle --concurrency=1
fi

ffmpeg -y -v error -i "$RAW" \
  -vf "scale=in_range=full:out_range=tv" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.1 \
  -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart -c:a copy \
  "$FINAL"

rm -f "$RAW"
echo "Rendered & finalized ($MODE): $PROJECT/$FINAL"
