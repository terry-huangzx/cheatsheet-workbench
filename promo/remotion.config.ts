import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);

// Remotion's own headless Chrome can fail to start on some Macs ("icudtl.dat not found in bundle").
// Point REMOTION_BROWSER at another chrome-headless-shell (e.g. Playwright's) to render with that instead.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
