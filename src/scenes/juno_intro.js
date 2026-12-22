// Juno's intro: tired in a grey haze, takes out the inhaler, breathes in, and the world turns fresh.
(() => {
  const U = 64, X = 540, GY = 1610, K = [[0, 'tired'], [1.7, 'idea'], [2.6, 'reach'], [2.95, 'present'], [4.15, 'grab'], [4.7, 'uncap'], [5.45, 'sniff'], [6.95, 'ahh'], [8.45, 'finale']];
  // Colour spreads outwards from Juno: d = 0 near .. 1 far.
  const B = (t, d) => ease(seg(t, 6.9 + d * .7, 7.5 + d * .7)), mix = (t, d, a, b) => mixCol(a, b, B(t, d));
  function intro(t, lt, dur) {
    camBegin(540, 960 - 14 * ease(seg(t, 5.3, 6.6)), 1 + .012 * Math.sin(t * .5) + .07 * ease(seg(t, 5.3, 6.6)) - .07 * ease(seg(t, 6.95, 7.5)));
    boilSeed('sky'); paint(rectPts(-160, -160, W + 320, H + 320), { wash: mix(t, .8, '#BDB9C6', '#BFE6EC'), ink: null });
    boilSeed('sun'); if (B(t, .9) > 0) glow(860, 330, 330, '#FFD98A', .5 * B(t, .9)); paint(ellPts(860, 330, 105, 105, 30, 2), { wash: mix(t, .9, '#D0CCD4', '#FFD166'), ink: null });
    for (let i = 0; i < 3; i++) { boilSeed('cl' + i); const x = frac(.2 + i * .37 + t * .006) * 1500 - 200, y = 210 + i * 190, w = 1 + .3 * i; paint([[-130, 20], [-110, -25], [-55, -35], [-20, -72], [45, -62], [70, -28], [125, -18], [135, 20]].map(([a, b]) => [x + a * w, y + b * w]), { wash: mix(t, .7, '#A9A5B5', '#FFF9EC'), ink: null, curv: .5 }); }
    boilSeed('h1'); paint(ellPts(200, 1560, 760, 420, 44, 2), { wash: mix(t, .6, '#A19EAE', '#A5D8B6'), ink: null });
    boilSeed('h2'); paint(ellPts(960, 1640, 720, 420, 44, 2), { wash: mix(t, .45, '#928FA2', '#7CC49B'), ink: null });
    boilSeed('h3'); paint(ellPts(540, 2080, 1150, 560, 50, 2), { wash: mix(t, .1, '#7F7D91', '#58AC82'), ink: null });
    // flowers spring up as the colour passes
    for (let i = 0; i < 12; i++) {
      const s = i % 2 ? 1 : -1, x = 540 + s * (215 + Math.floor(i / 2) * 58 + hash(i) * 30), y = 1610 + hash(i + 20) * 230, g = backOut(seg(t, 7.05 + hash(i + 7) * .7, 7.5 + hash(i + 7) * .7)); if (g < .03) continue;
      boilSeed('f' + i); const h = (85 + hash(i + 4) * 60) * g, sway = wob(t, .4, i * .17) * 9, r = 17 * g, c = ['#FFD166', '#F7A6B8', '#FFF5E2', '#BFA6EA'][i % 4];
      inkLine([[x, y], [x + sway * .4, y - h * .5], [x + sway, y - h]], .8, '#2F7D5C', 'ink', .4); leaf(x, y - h * .3, 38 * g, s * .9, '#3F9A6C', .4);
      for (let p = 0; p < 5; p++) { const a = p / 5 * TAU + i; paint(ellPts(x + sway + Math.cos(a) * r, y - h + Math.sin(a) * r, r * .8, r * .8, 12), { wash: c, sw: .5 }); }
      paint(ellPts(x + sway, y - h, r * .62, r * .62, 12), { wash: '#E8963A', sw: .4 });
    }
    const m = junoActs(t, K), hop = jump(t, 7.05, 7.5, 1.6); m.dy += hop.dy; m.sq += hop.sq * .45;
    // scent rises off the open inhaler (behind Juno), a wisp at first, then a plume
    const nz = junoNozzle(X, GY, U, m);
    if (t > 4.85) scentSwirl(...nz, lerp(34, 54, ease(seg(t, 6.95, 7.6))), t, ease(seg(t, 4.85, 5.3)) * (1 - .3 * seg(t, 8.4, 9)), 'mint', { len: 6.5, leaves: 7, drift: lerp(4, .5, ease(seg(t, 6.95, 7.4))) });
    juno(X, GY, U, { ...m, emote: t > 1.75 && t < 2.6 ? 'bulb' : null, emoteK: backOut(seg(t, 1.8, 2.1)) * (1 - seg(t, 2.45, 2.6)) });
    const at = toScreen(X, GY - 15.6 * U); camEnd();
    if (t < .55) iris(...at, lerp(0, 1500, easeIn(t / .55)), '#4B4860');
    if (t > dur - .75) iris(...at, lerp(1450, 0, ease(seg(t, dur - .75, dur - .1))), SCENTS.mint.cap);
  }
  shots([[0, intro]]);
})();
