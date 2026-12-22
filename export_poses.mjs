// Exports Juno's poses as transparent PNGs: node export_poses.mjs [--out=out/poses] [--chrome=<path>] [mood ...]
// Each pose is painted on black and on white; the difference between the two gives the transparency.
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const av = process.argv.slice(2), opt = (k, d) => (av.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || d, out = opt('out', 'out/poses');
const browser = await puppeteer.launch({ executablePath: opt('chrome', process.env.CHROME_PATH || '/opt/pw-browsers/chromium'), protocolTimeout: 300000, args: ['--no-sandbox', '--allow-file-access-from-files', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(); await page.goto(pathToFileURL('studio.html').href + '?render'); await page.waitForFunction('window.ready === true', { timeout: 60000 });
const moods = av.filter(a => !a.startsWith('--')); if (!moods.length) moods.push(...await page.evaluate(() => Object.keys(JUNO_MOODS)));
mkdirSync(out, { recursive: true });
for (const m of moods) {
  const url = await page.evaluate(async (mood) => {
    const grab = async bg => { window.LOOP = LOOPS.cut; window.CUT = { mood, bg }; await window.renderAt(1); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(drawingContext.canvas, 0, 0, W, H); return [c, x, x.getImageData(0, 0, W, H)]; };
    const [, , k] = await grab('#000000'), [c, x, w] = await grab('#ffffff'), a = k.data, b = w.data;
    for (let i = 0; i < a.length; i += 4) { let al = 1 - ((b[i] - a[i]) + (b[i + 1] - a[i + 1]) + (b[i + 2] - a[i + 2])) / 765; al = al < .03 ? 0 : al > .97 ? 1 : al; for (let n = 0; n < 3; n++) b[i + n] = al ? Math.min(255, a[i + n] / al) : 0; b[i + 3] = al * 255; }
    x.putImageData(w, 0, 0); return c.toDataURL('image/png');
  }, m);
  writeFileSync(`${out}/${m}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(m);
}
await browser.close();
