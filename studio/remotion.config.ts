// Remotion CLI config for the Sapnoo 2D studio.
// Render specs follow sapnoo-episode-pipeline §Render: H.264 High, yuv420p,
// CRF 18, AAC 48 kHz 320 kb/s, 30 fps.
import fs from 'node:fs';
import {Config} from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);

Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(18);
Config.setAudioBitrate('320k');
// Masters always carry an AAC track, even when a scene has no sound yet.
Config.setEnforceAudioTrack(true);

// The cloud box has 2 CPUs and no GPU.
Config.setConcurrency(2);

// Use the installed Chrome when it exists (cloud box), so nothing is
// downloaded. Elsewhere (e.g. Dev's Mac) Remotion uses its own headless
// browser, which never touches the Sapnoo Chrome profile used for YouTube.
const chrome = process.env.SAPNOO_CHROME ?? '/usr/bin/google-chrome';
if (fs.existsSync(chrome)) {
  Config.setBrowserExecutable(chrome);
  Config.setChromeMode('chrome-for-testing');
}
