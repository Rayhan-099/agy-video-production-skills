#!/usr/bin/env bash
# Scaffold a runnable Remotion + Three.js PBR/GLSL (or 2D SVG) Reel project from starter/
# Usage: ./scaffold_project.sh <target_dir> [existing_node_modules_project]
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TARGET="${1:?Usage: $0 <target_dir> [existing_node_modules_project]}"
NM_SRC="${2:-}"

mkdir -p "$TARGET"/{src/{models,components,scenes,animations,audio},public/assets/{audio/lines,fonts},renders,qa/{previews,final,metrics}}
cp -r "$REPO_DIR"/starter/src/* "$TARGET/src/"

cat > "$TARGET/package.json" <<'JSON'
{
  "name": "agy-reel-project",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "typecheck": "tsc --noEmit",
    "studio": "remotion studio src/index.ts"
  },
  "dependencies": {
    "@remotion/bundler": "4.0.517",
    "@remotion/cli": "4.0.517",
    "@remotion/renderer": "4.0.517",
    "react": "19.2.0",
    "react-dom": "19.2.0",
    "remotion": "4.0.517",
    "three": "0.183.2"
  },
  "devDependencies": {
    "@types/react": "19.2.0",
    "@types/react-dom": "19.2.0",
    "@types/three": "0.183.1",
    "typescript": "5.9.3"
  }
}
JSON

if [ ! -f "$TARGET/src/index.ts" ]; then
  cat > "$TARGET/src/index.ts" <<'TS'
import {registerRoot} from 'remotion';
import {RemotionRoot} from './Root';

registerRoot(RemotionRoot);
TS
fi

if [ ! -f "$TARGET/src/Root.tsx" ]; then
  cat > "$TARGET/src/Root.tsx" <<'TSX'
import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {FPS, HEIGHT, WIDTH} from './animations/motion';

const StarterReel: React.FC = () => (
  <AbsoluteFill style={{background: '#0f172a', color: '#fff', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', fontSize: 56, fontWeight: 800}}>
    Ready to animate!
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <Composition id="StarterReel" component={StarterReel} durationInFrames={90} fps={FPS} width={WIDTH} height={HEIGHT} />
);
TSX
fi

cat > "$TARGET/remotion.config.ts" <<'TS'
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
if (process.env.CHROME_PATH) {
  Config.setBrowserExecutable(process.env.CHROME_PATH);
}
Config.setConcurrency(1);
Config.setChromiumOpenGlRenderer('swangle');
TS

cat > "$TARGET/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["DOM", "ES2022"],
    "jsx": "react-jsx",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
JSON

if [ -n "$NM_SRC" ] && [ -d "$NM_SRC/node_modules" ]; then
  cp -al "$NM_SRC/node_modules" "$TARGET/node_modules"
  echo "Hardlinked node_modules from $NM_SRC"
else
  echo "Next: cd $TARGET && npm install"
fi

echo "Scaffolded runnable Reel project at: $TARGET"
