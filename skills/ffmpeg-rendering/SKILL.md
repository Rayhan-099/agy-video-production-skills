---
name: ffmpeg-rendering
description: >-
  Finalizes Remotion outputs into Instagram-compatible TV-range H.264 MP4s, masters audio with ebur128/loudnorm,
  splices patched frame ranges accurately, and performs lossless audio-only remuxes.
---

# FFmpeg Rendering, Mastering & Encoding

Verified commands using `ffmpeg n9.1` on Linux.

## 1. Instagram-Compatible Final Encode (Required!)
Remotion's JPEG frame pipeline produces full-range `yuvj420p`. Always convert cleanly to TV-range BT.709 `yuv420p` with `+faststart`:

```bash
ffmpeg -y -i renders/raw.mp4 \
  -vf "scale=in_range=full:out_range=tv" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.1 \
  -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart -c:a copy \
  renders/final.mp4
```

## 2. Measure Stem Loudness Before Mixing
```bash
ffmpeg -hide_banner -i stem.wav -af ebur128=peak=true -f null - 2>&1 | grep -A 6 "Integrated loudness:"
```
- Target final integrated loudness: **`-13.0` to `-14.0 LUFS`**, true peak `<= 0.0 dBFS`.
- Keep requested BGM **`~15–16 dB` below voice** with `sidechaincompress` + `loudnorm` + `alimiter=limit=0.89`.

## 3. Lossless Audio-Only Remux (Zero Video Re-Render)
When only voice pitch, SFX balance, or BGM level changes:
```bash
ffmpeg -y -i renders/old_final.mp4 -i public/assets/audio/new_master.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart -shortest renders/new_final.mp4
```

## 4. Frame-Accurate Segment Splice
When patching one scene (`336..575`) into an existing `1380`-frame MP4:
```bash
ffmpeg -y -i base.mp4 -i patch_raw.mp4 \
  -filter_complex "\
    [0:v]trim=start_frame=0:end_frame=336,setpts=PTS-STARTPTS[v0]; \
    [1:v]scale=in_range=full:out_range=tv,setpts=PTS-STARTPTS[v1]; \
    [0:v]trim=start_frame=576:end_frame=1380,setpts=PTS-STARTPTS[v2]; \
    [v0][v1][v2]concat=n=3:v=1:a=0[vout]" \
  -map "[vout]" -map 0:a \
  -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.1 \
  -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart -c:a copy patched_final.mp4
```

## 5. High-Pitch Roblox Voice Preset (`librubberband`)
```bash
ffmpeg -y -i narration.wav \
  -af "rubberband=pitch=1.28:tempo=1.0:formant=shifted,highpass=f=120,equalizer=f=3200:width_type=q:w=1.2:g=3.0,acompressor=threshold=-20dB:ratio=3.2:attack=4:release=95,volume=2.05" \
  -ar 48000 -ac 2 -c:a pcm_s16le narration_roblox.wav
```
