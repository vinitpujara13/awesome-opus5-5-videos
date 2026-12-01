# Papa Lion drops his cub at school

A 15-second vertical YouTube Short (1080×1920, 30 fps) built with Remotion and `@remotion/three` (React Three Fiber). It uses a cute pastel "toy" look, and everything is made from Three.js primitives.

## Run

```bash
npm install
npm run studio        # preview in Remotion Studio
npx remotion render LionShort out/lion-short.mp4
npx remotion still LionShort out/frame.png --frame=150
```

In an offline or sandboxed machine where Remotion can't download Chrome Headless Shell, point it at a local one:
`REMOTION_BROWSER_EXECUTABLE=/path/to/chrome-headless-shell npx remotion render ...`

**Music:** put a track at `public/music.mp3`. It fades in over 1 s and out over the last 1.5 s. If the file is missing, the video renders silently.

## Structure

```
src/
  Root.tsx                    composition (LionShort, 450 frames)
  LionShort.tsx               scene sequences + cross-fades, captions, end card, music
  lib/                        timing, palette, animation helpers (blink, breathe, hop), font
  components/
    characters/               Lion (base), PapaLion, Cub, shared primitives
    environment/              Stage (lights/fog/camera/vignette), CameraRig, Sets, School, Nature, Heart
    scenes/                   Walk, Arrive, Nuzzle, Wave, Hug, Goodbye (+ shared blocking in layout.ts)
    overlay/                  SpeechBubble, NarrationCard, Music
```

## Text system

- **Dialogue** uses `<SpeechBubble>`, rendered inside each scene. Give it the speaker's `lionHeadTop(design, pose)` and the scene's camera; it projects that 3D point to the screen every frame, so the tail always points at the speaker's head. Lines are 4 words max and each stays up for at least 1.2 s.
- **Narration** is only the opening and closing `<NarrationCard>`, shown in the top third. The cameras keep the characters out of that area.
- Story timing lives in `src/lib/timing.ts` (`BEATS`, `OPENING_CARD`, `CLOSING_CARD`).

## Reusing the characters

`<PapaLion />` and `<Cub />` take any `LionPose` prop: `position`, `rotationY`, `walkPhase`/`walkAmount`, `lift`, `squash`, `shrink`, `lean`, `headPitch`/`headYaw`/`headTilt`, `earDroop`, `wave`/`waveTime`, `hug`, `expression` (`happy | nervous | content | neutral`), `eyesClosed`, `tailWag`, `kneel`, `armSwing` and `waveSide`. Breathing and blinking run automatically. To make a new family member, pass a new `LionDesign` (colors, size, mane, eye scale, head scale, backpack) to `<Lion />`.

The Fredoka font (SIL Open Font License) is bundled in `public/fonts`.
