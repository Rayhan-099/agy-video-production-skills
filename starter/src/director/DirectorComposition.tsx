import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterRig2D} from '../characters/CharacterRig2D';
import {CHARACTER_PRESETS} from '../characters/presets';
import {CharacterSpec} from '../characters/characterSchema';
import {PastelRoom2D, DirectorHUD, MangaSpeechBubble, DirectorFXLayer} from './PastelScenes2D';
import {StoryboardAST} from './storyboardSchema';

export interface TimedBeatSlot {
  id: string;
  startF: number;
  endF: number;
}

const POS_X: Record<string, number> = {
  far_left: 190,
  left: 345,
  center: 540,
  right: 735,
  far_right: 890,
};

/**
 * Reusable Remotion runner executing any compiled AGY StoryboardAST directly!
 * Supports custom CharacterSpec overrides, 10-layer occlusion sorting, dynamic cameras,
 * HUD badges, speaker-colored manga speech bubbles, and per-frame RMS lip-sync.
 */
export const DirectorComposition: React.FC<{
  ast: StoryboardAST;
  timings: TimedBeatSlot[];
  mouthOpen?: number[];
  activeSpeaker?: string[];
  audioSrc?: string;
  customSpecs?: Record<string, CharacterSpec>;
}> = ({ast, timings, mouthOpen = [], activeSpeaker = [], audioSrc, customSpecs = {}}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  let slot = timings[timings.length - 1];
  for (const s of timings) {
    if (frame >= s.startF && frame < s.endF) {
      slot = s;
      break;
    }
  }
  const beat = ast.beats.find((b) => b.id === slot.id) ?? ast.beats[0];
  const localF = Math.max(0, frame - slot.startF);
  const durF = Math.max(1, slot.endF - slot.startF);
  const u = Math.min(1, localF / Math.max(1, durF - 1));
  const ease = u * u * (3 - 2 * u);

  // Camera language (with safe base zoom so pan never exposes blank edges!)
  let zoom = 1.08 + 0.14 * ease;
  let panX = 0;
  let shakeX = 0;
  let shakeY = 0;
  if (beat.camera === 'pull_out') zoom = 1.24 - 0.16 * ease;
  else if (beat.camera === 'wide') zoom = 1.02 + 0.1 * ease;
  else if (beat.camera === 'close_up') zoom = 1.18 + 0.07 * ease; // <= 8% push-in law on close-ups!
  else if (beat.camera === 'pan_left') { zoom = 1.14 + 0.06 * ease; panX = 48 - 96 * ease; }
  else if (beat.camera === 'pan_right') { zoom = 1.14 + 0.06 * ease; panX = -48 + 96 * ease; }
  else if (beat.camera === 'shake') {
    zoom = 1.12 + 0.08 * ease;
    const env = Math.exp(-localF * 0.24);
    shakeX = Math.sin(localF * 3.9) * 18 * env;
    shakeY = Math.cos(localF * 4.4) * 12 * env;
  } else if (beat.camera === 'whip') {
    zoom = 1.12 + 0.12 * ease;
    panX = (1 - Math.min(1, localF / 6)) * 120;
  } else if (beat.camera === 'static') {
    zoom = 1.04 + 0.03 * ease;
  }

  // Merge presets + story character overrides
  const resolveSpec = (id: string): CharacterSpec => {
    if (customSpecs[id]) return customSpecs[id];
    const over = ast.characters.find((c) => c.name === id);
    const base = CHARACTER_PRESETS[over?.preset ?? id] ?? CHARACTER_PRESETS.sora;
    if (!over) return base;
    return {
      ...base,
      id: over.name,
      proportions: {...base.proportions, scale: over.scale ?? base.proportions.scale},
      colors: {
        ...base.colors,
        ...(over.hair ? {hair: over.hair} : {}),
        ...(over.top ? {outfitPrimary: over.top} : {}),
        ...(over.accent ? {outfitAccent: over.accent} : {}),
      },
      features: {
        ...base.features,
        ...(over.accessories ? {accessories: over.accessories as CharacterSpec['features']['accessories']} : {}),
      },
    };
  };

  const sortedActors = [...beat.actors].sort((a, b) => a.layer - b.layer);
  const spk = activeSpeaker[frame] ?? beat.speaker ?? 'NONE';
  const curMouth = mouthOpen[frame] ?? 0;

  // Transition flash
  const flashOpacity = beat.transition === 'flash' && localF < 4 ? (4 - localF) * 0.22 : 0;

  const speakerColor = beat.speaker === 'yuki' ? '#e03a62' : beat.speaker === 'haru' ? '#0284c7' : beat.speaker === 'mei' ? '#d97706' : '#f59e0b';
  const speakerActor = beat.actors.find((a) => a.id === beat.speaker);
  const tailDir = speakerActor?.position === 'left' || speakerActor?.position === 'far_left' ? 'left' : speakerActor?.position === 'right' || speakerActor?.position === 'far_right' ? 'right' : 'center';

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#fff0f4'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${panX + shakeX}px, ${shakeY}px) scale(${zoom})`, transformOrigin: '540px 960px'}}>
        <PastelRoom2D background={beat.background} frame={frame} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
          {sortedActors.map((actor) => {
            const spec = resolveSpec(actor.id);
            const isTalking = spk === actor.id;
            return (
              <CharacterRig2D
                key={actor.id}
                spec={spec}
                frame={frame}
                fps={fps}
                actionFrame={localF}
                expression={actor.expression}
                action={actor.action}
                mouthOpen={isTalking ? curMouth : 0}
                facing={actor.facing ?? 1}
                x={POS_X[actor.position] ?? 540}
                y={1095}
                extraScale={actor.scale ?? 1}
              />
            );
          })}
        </svg>
      </div>

      <DirectorFXLayer fx={beat.fx} frame={frame} />
      {beat.hud && <DirectorHUD label={beat.hud} frame={frame} fps={fps} keyF={slot.startF} />}
      {beat.dialogue && (
        <MangaSpeechBubble
          speaker={beat.speaker ?? ''}
          text={beat.dialogue}
          accent={speakerColor}
          frame={localF}
          fps={fps}
          tailDir={tailDir}
        />
      )}
      {flashOpacity > 0 && <AbsoluteFill style={{background: '#ffffff', opacity: flashOpacity}} />}
      {audioSrc && <Audio src={audioSrc} />}
    </AbsoluteFill>
  );
};
