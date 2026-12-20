// מרנדר את index.html לפריימים ומזרים ל-ffmpeg.  שימוש: node render.js [out.mp4] [fps]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'out', 'silent.mp4');
  const fps = +(process.argv[3] || 30);
  const only = process.argv[4]; // "t1,t2,..." -> צילומי בדיקה בלבד
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.waitForFunction('window.READY');
  const total = await page.evaluate('window.TOTAL');
  console.log('STARTS', JSON.stringify(await page.evaluate('window.STARTS')), 'TOTAL', total);
  if (only) {
    for (const t of only.split(',')) { await page.evaluate(`render(${t})`); await page.screenshot({ path: path.join(__dirname, 'out', `shot_${t}.png`) }); }
    await browser.close(); return;
  }
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', fps, out], { stdio: ['pipe', 'ignore', 'inherit'] });
  const n = Math.round(total * fps);
  for (let i = 0; i < n; i++) {
    await page.evaluate(`render(${i / fps})`);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); console.log('done', out);
})();
