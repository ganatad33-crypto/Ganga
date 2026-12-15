const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + __dirname + '/quiz.html');
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({path: process.argv[2], format: 'A4', printBackground: true, preferCSSPageSize: true});
  await p.setViewportSize({width: 794, height: 1123});
  await p.screenshot({path: __dirname + '/../out/quiz-preview.png', fullPage: true});
  await b.close();
})();
