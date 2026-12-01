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
    scenes/                   Scene1Street … Scene5Hug
    overlay/                  Caption, EndCard, Music
```

## Reusing the characters

`<PapaLion />` and `<Cub />` take any `LionPose` prop: `position`, `rotationY`, `walkPhase`/`walkAmount`, `lift`, `squash`, `shrink`, `lean`, `headPitch`/`headYaw`/`headTilt`, `earDroop`, `wave`/`waveTime`, `hug`, `expression` (`happy | nervous | content | neutral`), `eyesClosed` and `tailWag`. Breathing and blinking run automatically. To make a new family member, pass a new `LionDesign` (colors, size, mane, eye scale, head scale, backpack) to `<Lion />`.

The Fredoka font (SIL Open Font License) is bundled in `public/fonts`.
