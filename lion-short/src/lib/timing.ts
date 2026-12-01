export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_FRAMES = 450; // 15 s

/** Story beats: start frame, length, and cross-fade overlap with the previous beat. */
export const BEATS = {
  walk: {start: 0, len: 90, fade: 0}, // 0-3 s
  arrive: {start: 90, len: 90, fade: 12}, // 3-6 s
  nuzzle: {start: 180, len: 90, fade: 12}, // 6-9 s
  wave: {start: 270, len: 60, fade: 12}, // 9-11 s
  hug: {start: 330, len: 60, fade: 6}, // 11-13 s (short fade: "suddenly")
  goodbye: {start: 390, len: 60, fade: 12}, // 13-15 s
} as const;

export const OPENING_CARD = {from: 6, to: 84};
export const CLOSING_CARD = {from: 410, to: TOTAL_FRAMES};
