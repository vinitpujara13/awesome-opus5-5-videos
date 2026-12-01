import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// WebGL in headless Chrome without a GPU: ANGLE (SwiftShader-backed) works everywhere.
Config.setChromiumOpenGlRenderer('angle');
Config.setConcurrency(4);

// Optional: point at a pre-installed Chrome Headless Shell (e.g. offline CI / sandboxes).
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
