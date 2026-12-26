#!/usr/bin/env bash
# Scaffold a new Remotion + Three.js 3D Reel project by hardlinking node_modules
# Usage: ./scaffold_project.sh <target_dir> [source_project_dir]
set -euo pipefail

TARGET="${1:?Usage: $0 <target_dir> [source_project_dir]}"
SRC="${2:-$HOME/Videos/Christmas-Short/Projects/grades-height-3d-v2}"

if [ ! -d "$SRC/node_modules" ]; then
  echo "Error: source node_modules not found at $SRC/node_modules" >&2
  exit 1
fi

mkdir -p "$TARGET"/{src/{models,components,scenes,animations,audio},public/assets/{audio/lines,fonts},renders,qa/{previews,final}}
cp -al "$SRC/node_modules" "$TARGET/node_modules"
cp "$SRC"/public/assets/fonts/* "$TARGET/public/assets/fonts/"
cp "$SRC"/{tsconfig.json,remotion.config.ts} "$TARGET/"
cp "$SRC"/src/{index.ts,fonts.css} "$TARGET/src/"
cp "$SRC"/src/components/{ThreeScene.tsx,AnimeFX.tsx,AnimatedCaptions.tsx} "$TARGET/src/components/"
cp "$SRC"/src/models/proceduralPBR.ts "$TARGET/src/models/"
cp "$SRC"/src/animations/motion.ts "$TARGET/src/animations/"

echo "Scaffolded new 3D Reel project at: $TARGET"
echo "Next steps: write package.json, build_audio.py, scenes, Root.tsx, then run npx tsc --noEmit"
