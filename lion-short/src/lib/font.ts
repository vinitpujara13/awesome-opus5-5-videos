import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fredoka (SIL OFL) is bundled in public/fonts so renders work offline.
export const fontFamily = 'Fredoka';

const loaded = loadFont({
  family: fontFamily,
  url: staticFile('fonts/Fredoka-latin.woff2'),
  weight: '300 700',
  format: 'woff2',
});

export const waitUntilDone = () => loaded;
