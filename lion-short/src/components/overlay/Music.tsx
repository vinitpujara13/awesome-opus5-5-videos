import React from 'react';
import {Audio, getStaticFiles, interpolate, staticFile, useVideoConfig} from 'remotion';

const MUSIC_FILE = 'music.mp3';

/**
 * Optional background music slot: drop a track at public/music.mp3.
 * Fades in over 1 s and out over the last 1.5 s. Renders nothing if the file is missing.
 */
export const Music: React.FC<{volume?: number}> = ({volume = 0.7}) => {
  const {durationInFrames, fps} = useVideoConfig();
  const exists = getStaticFiles().some((f) => f.name === MUSIC_FILE);
  if (!exists) return null;
  return (
    <Audio
      src={staticFile(MUSIC_FILE)}
      volume={(f) =>
        interpolate(f, [0, fps, durationInFrames - fps * 1.5, durationInFrames], [0, volume, volume, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      }
    />
  );
};
