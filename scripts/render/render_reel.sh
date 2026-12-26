#!/usr/bin/env bash
# Render a Remotion composition with swangle and finalize to Instagram TV-range H.264 MP4
# Usage: ./render_reel.sh <project_dir> <composition_id> <output_basename>
set -euo pipefail

PROJECT="${1:?Usage: $0 <project_dir> <composition_id> <output_basename>}"
COMP="${2:?Composition ID required}"
NAME="${3:?Output basename required (without .mp4)}"

cd "$PROJECT"
RAW="renders/${NAME}_raw.mp4"
FINAL="renders/${NAME}_final.mp4"

npx tsc --noEmit
npx remotion render src/index.ts "$COMP" "$RAW" \
  --codec=h264 --pixel-format=yuv420p --crf=18 --gl=swangle --concurrency=1

ffmpeg -y -v error -i "$RAW" \
  -vf "scale=in_range=full:out_range=tv" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.1 \
  -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart -c:a copy \
  "$FINAL"

rm -f "$RAW"
echo "Rendered & finalized: $PROJECT/$FINAL"
