import {Config} from '@remotion/cli/config';
import fs from 'fs';

Config.setVideoImageFormat('jpeg');

// Only in the cloud environment: use the preinstalled Chromium.
// On a regular computer Remotion downloads its own browser automatically.
const cloudChrome = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
if (fs.existsSync(cloudChrome)) {
  Config.setBrowserExecutable(cloudChrome);
  Config.setChromiumOpenGlRenderer('swiftshader');
}
