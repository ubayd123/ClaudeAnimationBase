// Cole's sheet: node render.mjs --loop=cole --stills=1 --out=out/sheet
LOOPS.cole = t => {
  paint(rectPts(-60, -60, W + 120, H + 120), { wash: '#24443D', ink: null });
  boilSeed('halo'); paint(ellPts(345, 520, 320, 430, 44, 3), { wash: '#A5D3C8', ink: null });
  cole(345, 930, 37, { ...coleMood('present', t), key: 'hero' });
  boilSeed('halo2'); paint(ellPts(860, 520, 185, 400, 40, 3), { wash: '#DCEBE4', ink: null });
  boilSeed('pens'); aromaPen(790, 620, 108, 0, 'energy', 1.2); aromaPen(930, 620, 108, 0, 'calm', 1.2);
  [[790, 'energy'], [930, 'calm']].forEach(([x, k]) => {      // the product's own label, reading upwards
    const o = { rot: -Math.PI / 2, ink: false }; paint(rrPts(x - 21, 640, 42, 62, 18), { wash: '#FBF9F6', ink: null });
    letter('ATOA', x, 764, 34, '#FBF9F6', { ...o, font: '34px "DejaVu Serif", serif' }); letter('NY', x, 671, 30, PENS[k].c, { ...o, font: 'bold 28px "DejaVu Serif", serif' });
  });
  ['hello', 'puff', 'exhale', 'choose', 'flex', 'thumbs'].forEach((m, i) => {
    const x = 185 + (i % 3) * 355, y = 1400 + Math.floor(i / 3) * 480, u = 19, kind = i % 2 ? 'calm' : 'energy', o = { ...coleMood(m, t, { seed: i }), kind, key: m }; boilSeed('b' + i);
    paint(ellPts(x, y - 205, 165, 215, 36, 2), { wash: ['#F6D3B0', '#DCC4EE', '#A5D3C8'][(i + Math.floor(i / 3)) % 3], ink: null });
    cole(x, y, u, o); if (m === 'exhale') aromaBreath(x + 12, y - 16.5 * u, 15, t, .8, kind, 1.3);
  });
};
LOOPS.cole.len = 4;
