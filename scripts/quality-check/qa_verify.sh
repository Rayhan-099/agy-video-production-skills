#!/usr/bin/env bash
# Full automated technical + visual QA sheet generator for rendered Reels
# Usage: ./qa_verify.sh <mp4_path> [output_qa_dir]
set -euo pipefail

MP4="${1:?Usage: $0 <mp4_path> [output_qa_dir]}"
OUT="${2:-$(dirname "$MP4")/../qa/final}"
mkdir -p "$OUT"

echo "=== FILE ==="
ls -lh "$MP4"

echo "=== FFPROBE ==="
ffprobe -v error \
  -show_entries format=duration,size,bit_rate:stream=codec_type,codec_name,profile,pix_fmt,color_range,width,height,r_frame_rate,nb_frames,sample_rate,channels \
  -of default=noprint_wrappers=1 "$MP4"

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MP4")

echo "=== BLACKDETECT ==="
ffmpeg -hide_banner -i "$MP4" -vf "blackdetect=d=0.1:pix_th=0.08" -an -f null - 2>&1 | grep blackdetect || echo "NONE"

echo "=== FREEZEDETECT ==="
ffmpeg -hide_banner -i "$MP4" -vf "freezedetect=n=0.003:d=0.5" -an -f null - 2>&1 | grep freezedetect || echo "NONE"

echo "=== LOUDNESS (ebur128) ==="
ffmpeg -hide_banner -i "$MP4" -af ebur128=peak=true -vn -f null - 2>&1 | grep -A 16 "Summary:"

echo "=== CONTACT SHEET (4x4) ==="
FPS_EXPR=$(python3 -c "print(f'{16 / max(1.0, float($DUR)):.6f}')")
if ffmpeg -hide_banner -filters 2>/dev/null | grep -q " drawtext "; then
  VF="fps=${FPS_EXPR},scale=270:480,drawtext=text='%{pts\:hms}':x=10:y=10:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.65,tile=4x4"
else
  VF="fps=${FPS_EXPR},scale=270:480,tile=4x4"
fi
ffmpeg -y -v error -i "$MP4" -vf "$VF" -frames:v 1 -q:v 3 "$OUT/contact_sheet.jpg"

echo "Saved contact sheet: $OUT/contact_sheet.jpg"
echo "Reminder: inspect $OUT/contact_sheet.jpg and scene motion strips visually before claiming completion!"
