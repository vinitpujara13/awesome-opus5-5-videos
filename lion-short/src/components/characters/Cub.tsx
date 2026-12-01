import React from 'react';
import {cubColors} from '../../lib/theme';
import {Lion, type LionDesign, type LionPose} from './Lion';

export const CUB_DESIGN: LionDesign = {
  colors: cubColors,
  size: 0.45,
  mane: false,
  eyeScale: 1.75,
  headScale: 1.18,
  backpack: true,
};

/** ~45% of Papa, no mane, bigger eyes and a tiny red backpack. */
export const Cub: React.FC<LionPose & {backpack?: boolean}> = ({backpack = true, ...pose}) => (
  <Lion design={{...CUB_DESIGN, backpack}} seed={4} {...pose} />
);
