import React from 'react';
import {papaColors} from '../../lib/theme';
import {Lion, type LionDesign, type LionPose} from './Lion';

export const PAPA_DESIGN: LionDesign = {
  colors: papaColors,
  size: 1,
  mane: true,
  eyeScale: 1,
  headScale: 1,
};

/** Big, round, fluffy-maned dad. Pass any LionPose prop to animate. */
export const PapaLion: React.FC<LionPose> = (pose) => <Lion design={PAPA_DESIGN} seed={1} {...pose} />;
