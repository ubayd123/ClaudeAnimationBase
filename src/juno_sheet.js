// Juno's model sheet: node render.mjs --loop=juno --stills=1 --out=out/sheet
(() => {
  const M = ['hello', 'present', 'uncap', 'sniff', 'ahh', 'excited', 'point', 'wink', 'tired'];
  LOOPS.juno = t => {
    paint(rectPts(-60, -60, W + 120, H + 120), { wash: '#F6EEDF', ink: null });
    letter('JUNO', W / 2, 92, 96, JUNO.coat, { ink: false });
    M.forEach((m, i) => {
      const x = 190 + (i % 3) * 350, y = 640 + Math.floor(i / 3) * 590; boilSeed('bg' + i);
      paint(ellPts(x, y - 250, 152, 205, 36, 2), { wash: ['#D6EFE3', '#FBE3C2', '#E9DFF6'][(i + Math.floor(i / 3)) % 3], ink: null });
      if (m === 'ahh') scentSwirl(...junoNozzle(x, y, 21.5, junoMood(m, t, { seed: i })), 17, t, .6, 'mint', { len: 5, leaves: 4 });
      juno(x, y, 21.5, { ...junoMood(m, t, { seed: i }), key: m }); letter(m, x, y + 38, 27, PAL.ink, { ink: false, alpha: .85 });
    });
  };
  LOOPS.juno.len = 4;
  // One pose alone on a flat ground, for cut-outs: LOOPS.cut with window.CUT = { mood, bg }
  LOOPS.cut = t => { const c = window.CUT; paint(rectPts(-60, -60, W + 120, H + 120), { wash: c.bg, ink: null }); juno(W / 2, 1760, 66, { ...junoMood(c.mood, t), key: 'cut', shadow: false }); };
  LOOPS.cut.len = 4;
})();
