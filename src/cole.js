// cole.js: Cole, 40, lean with big arms: grey hair with a skin fade, faded grey beard, rimless gold glasses. And the
// slim aroma pen he puffs on (kind: 'energy' = orange, 'calm' = purple). Uses the helpers in juno.js (load that first).
//   cole(x, y, u, { ...coleMood('puff', t), kind: 'calm' })      about 21.5u tall; (x, y) = ground between the feet
const COLE = { skin: '#D9A27C', skinDk: '#B4774F', hair: '#B9BBC3', hairDk: '#80828C', hairLt: '#DEDFE4', beard: '#9A9CA5', tee: '#F4EEE1', teeDk: '#CFC6B4', pants: '#34404A', shoe: '#F4EEE1', gold: '#D9A032', lip: '#8E3B3B' };
const PENS = { energy: { c: '#D9742A', dk: '#B4571A' }, calm: { c: '#8E2DC4', dk: '#6A1F98' } };

// The pen, mouth end up at rot 0. (x, y) = where the fingers hold it; s = its unit (6s long). Mouth tip is 3.9s above the grip.
function aromaPen(x, y, s, rot, kind = 'energy', sw = 1, slide = 0) {
  const C = PENS[kind], w = .68 * s, top = (slide - 3.9) * s, bot = (slide + 2.1) * s, len = bot - top, seam = top + len * .31, W0 = '#FBF9F6';
  push(); translate(x, y); rotate(rot);
  const body = rrPts(-w / 2, top, w, len, .13 * s);
  paint(body, { wash: W0, ink: null });
  const n = s > 60 ? 30 : 10, y0 = seam + len * .03, h = (bot - .06 * s - y0) / n;
  for (let i = 0; i < n; i++) paint([[-w / 2, y0 + i * h], [w / 2, y0 + i * h], [w / 2, y0 + (i + 1) * h + 1], [-w / 2, y0 + (i + 1) * h + 1]], { wash: mixCol(W0, C.c, ease((i + .4) / (n * .6))), ink: null });
  paint(rectPts(w * .24, seam + len * .22, w * .2, len * .45), { wash: C.dk, washOp: 130, ink: null }); paint(rectPts(w * .22, top + .15 * s, w * .2, len * .26), { wash: '#DAD7D3', ink: null });
  inkLine([[-w / 2, seam], [w / 2, seam]], sw * .6, '#8F8A90', 'inkfine', 0);
  // lotus mark near the mouth end
  const ly = top + .72 * s; for (const [r, L] of [[-1.15, .26], [1.15, .26], [-.6, .3], [.6, .3], [0, .36]]) leaf(0, ly, L * s, r, C.c, sw * .15);
  paint(body, { sw }); pop();
}

// A muscle: a limb along a straight bone a→b whose width follows ws (evenly spaced), with round ends.
function muscle(a, b, ws, flatA = false, flatB = flatA) {
  const n = 12, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, L = [], R = [], K = through(ws.map((w, i) => [i, w]), 8);
  for (let i = 0; i <= n; i++) { const q = i / n, w = K[Math.round(q * (K.length - 1))][1] / 2, px = a[0] + dx * q, py = a[1] + dy * q; L.push([px + nx * w, py + ny * w]); R.push([px - nx * w, py - ny * w]); }
  const cap = (c, r, t0) => Array.from({ length: 5 }, (_, i) => { const t = t0 - (i + 1) / 6 * Math.PI; return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; }), an = Math.atan2(ny, nx);
  return L.concat(flatB ? [] : cap(b, ws[ws.length - 1] / 2, an), R.reverse(), flatA ? [] : cap(a, ws[0] / 2, an + Math.PI));
}

function cole(x, y, u, o = {}) {
  const J = COLE, key = 'cole' + (o.key ?? ''), S = k => boilSeed(key + k), j = u * .022, sw = o.sw ?? clamp(u / 34, .5, 1.5), sq = o.sq || 0, dy = o.dy || 0, kind = o.kind || 'energy';
  const P = p => p.map(([a, b]) => [a * u, b * u]), Pj = p => p.map(([a, b]) => [a * u + jit(j), b * u + jit(j)]), E = (cx, cy, rx, ry, n = 24, r = 0) => ellPts(cx * u, cy * u, rx * u, ry * u, n, j * .4, r), mir = p => p.concat(p.slice().reverse().map(([a, b]) => [-a, b]));
  if (o.shadow !== false) { S('sh'); const k = 1 / (1 + Math.abs(dy) * .25); paint(ellPts(x, y + .05 * u, 4 * u * k, .5 * u * k, 26, 2), { wash: '#4E5A66', washOp: 80, ink: null }); }
  push(); translate(x, y + dy * u); const hip = -8.4 * (1 - sq);
  [-1, 1].forEach(s => {
    S('leg' + s); const hp = [s * .98, hip - .1], kn = [s * (1.45 + sq * 2.4), hip * .5], f = [s * 1.6, -1.2];
    paint(limb(P([hp, kn, f]), 2.1 * u, 1.2 * u), { wash: J.pants, sw }); inkLine(P([[kn[0] - .4, kn[1] + .1], [kn[0] + .25, kn[1] + .3]]), sw * .5, '#1F282F', 'ink', .3);
    paint(rectPts((f[0] - .6) * u, -1.3 * u, 1.2 * u, .5 * u), { wash: '#28323A', sw: sw * .7 });
    paint(P([[-.75, 0], [-.8, -.5], [-.4, -.95], [.4, -.95], [1.05, -.45], [1.1, 0]].map(([a, b]) => [a * s + f[0], b])), { wash: J.shoe, sw, curv: .25 });
    paint(P([[f[0] - .76 * s, 0], [f[0] + 1.08 * s, 0], [f[0] + 1.08 * s, -.22], [f[0] - .78 * s, -.22]]), { wash: PENS[kind].c, ink: null });
  });
  push(); translate(0, hip * u); rotate(o.lean || 0); scale(1 + sq * .5, 1 - sq); translate(0, 8.4 * u);

  // neck, then a fitted tee over a V-shaped torso
  S('body'); paint(P([[-.98, -16.6], [.98, -16.6], [1.1, -14.9], [1.7, -14.4], [-1.7, -14.4], [-1.1, -14.9]]), { wash: J.skinDk, sw });
  paint(Pj(mir([[1.05, -14.95], [2.1, -14.7], [3.1, -14.2], [3.05, -12.6], [2.65, -11.1], [2.0, -9.3], [2.05, -7.75]])), { wash: J.tee, sw: sw * 1.1, curv: .18 });
  paint(P([[2.9, -12.5], [2.55, -11], [1.93, -9.3], [1.98, -7.9], [1.3, -7.85], [1.35, -9.3], [1.9, -11.2]]), { wash: J.teeDk, washOp: 150, ink: null, curv: .2 });
  paint(P(mir([[1.06, -14.95], [.6, -14.4]])), { wash: J.skin, ink: null }); inkLine(P([[-1.08, -14.95], [-.62, -14.4], [0, -14.22], [.62, -14.4], [1.08, -14.95]]), sw * .9, PAL.ink, 'ink', .4);
  inkLine(P([[-2.35, -12.15], [-1.3, -11.75], [-.2, -12.1]]), sw * .6, '#9C927F', 'ink', .4); inkLine(P([[.2, -12.1], [1.3, -11.75], [2.35, -12.15]]), sw * .6, '#9C927F', 'ink', .4); inkLine(P([[0, -12.9], [0, -12.1]]), sw * .45, '#9C927F', 'ink', .2);
  inkLine(P([[-1.6, -8.5], [-.8, -8.25]]), sw * .5, '#9C927F', 'ink', .3);

  coleHead(u, o, sw, S, P, Pj, E, mir);

  [[-1, o.handL || [-3.9, -7.6], o.poseL, o.rotL, o.holdL, o.protL], [1, o.handR || [3.9, -7.6], o.poseR, o.rotR, o.hold, o.prot]].forEach(([s, H, pose = 'relax', rot, hold, prot]) => {
    S('arm' + s); const A = [s * 2.85, -13.5], K = armIK(A, H, s, 3.6, 3.3, (s > 0 ? o.elbowR : o.elbowL) ?? .7), e = P([K.e])[0], w = P([K.h])[0], a = P([A])[0], r = rot ?? Math.atan2(w[1] - e[1], w[0] - e[0]) + Math.PI / 2, mid = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    const g = [w[0] + Math.sin(r) * .85 * u, w[1] - Math.cos(r) * .85 * u];
    if (hold) aromaPen(g[0], g[1], u, prot || 0, hold === true ? kind : hold, sw * .75, s > 0 ? o.slide || 0 : 0);
    push(); translate(...w); rotate(r); junoHand(u * 1.22, pose, s, sw, J.skin, J.skinDk); pop();
    S('mus' + s); const up = [1.9, 2.3, 2.25, 1.6], lo = [1.55, 1.85, 1.35, 1.0], U = x => x.map(q => q * u), sk = { wash: J.skin, sw };
    paint(muscle(e, w, U(lo)), sk); paint(muscle(a, e, U(up)), sk);
    paint(muscle(mid(a, e, .55), e, U([1.9, 1.65, 1.3])), { wash: J.skin, ink: null }); paint(muscle(e, mid(e, w, .4), U([1.3, 1.55, 1.45])), { wash: J.skin, ink: null });
    { const m = mid(a, e, .52), q = mid(a, e, .84), n = [-(e[1] - a[1]), e[0] - a[0]], d = Math.hypot(...n), f = .42 * u * -s / d; inkLine([[m[0] + n[0] * f, m[1] + n[1] * f], [(m[0] + q[0]) / 2 + n[0] * f * 1.35, (m[1] + q[1]) / 2 + n[1] * f * 1.35], [q[0] + n[0] * f * .8, q[1] + n[1] * f * .8]], sw * .6, J.skinDk, 'ink', .4); }
    if (s < 0) paint(muscle(mid(e, w, .84), mid(e, w, .95), U([1.16, 1.16]), true), { wash: J.gold, sw: sw * .7 });
    const c = mid(a, e, .36); paint(muscle(a, c, U([1.95, 2.35, 2.5]), false, true), { wash: J.tee, sw });
  });
  pop(); pop(); boilSeed(key + 'end');
}

function coleHead(u, o, sw, S, P, Pj, E, mir) {
  const J = COLE, [lx, ly] = o.look || [0, 0], op = o.open ?? 1, br = o.brow || 0, e = o.eyes || 'open', f = p => p.map(([a, b]) => [a + lx * .24, b + ly * .16]), line = (p, w, c = PAL.ink) => inkLine(P(through(f(p), 4)), sw * w, c, 'ink', .3);
  push(); translate(0, -15.6 * u); rotate(o.tilt || 0); translate(0, 15.6 * u);
  S('ears'); [-1, 1].forEach(s => { paint(E(s * 2.08 - lx * .1, -18.15, .4, .6, 16), { wash: J.skin, sw: sw * .8 }); inkLine(P([[s * 2.12, -18.45], [s * 2.25, -18.15], [s * 2.08, -17.9]]), sw * .45, J.skinDk, 'ink', .4); });
  const face = Pj(mir([[.0, -21.0], [1.2, -20.75], [1.85, -19.9], [2.0, -18.6], [1.94, -17.3], [1.62, -16.2], [.95, -15.45], [.0, -15.25]]));
  S('head'); paint(face, { wash: J.skin, sw: sw * 1.1, curv: .3 });
  // skin fade: grey at the top of the sides, melting into skin above the ears; then the same, upside down, into the beard
  const band = (y0, y1, k, x0) => [-1, 1].forEach(s => paint(P([[s * x0, y0], [s * (y0 < -19.8 ? 1.66 : 1.88), y0], [s * 1.93, y1], [s * (x0 + .05), y1]]), { wash: mixCol(J.skin, J.hairDk, k), ink: null }));
  for (let i = 0; i < 6; i++) band(-20.2 + i * .25, -19.94 + i * .25, .85 - i * .15, 1.42 + i * .02);
  for (let i = 0; i < 5; i++) band(-18.2 + i * .22, -17.97 + i * .22, .1 + i * .16, 1.6 - i * .03);
  S('beard'); const inner = [[1.5, -17.35], [1.22, -16.9], [.95, -16.95], [.6, -17.2], [.0, -17.12]];
  paint(P(mir([[.0, -15.02], [.95, -15.22], [1.68, -16.05], [1.94, -17.2], [1.62, -17.42], [1.3, -17.05], [1.0, -17.08], [.62, -17.32], [.0, -17.22]])), { wash: mixCol(J.skin, J.beard, .5), ink: null, curv: .2 });
  paint(Pj(mir([[.0, -15.02], [.95, -15.22], [1.68, -16.05], [1.96, -17.2], ...inner])), { wash: J.beard, ink: null, curv: .2 });
  inkLine(P(mir([[1.97, -17.1], [1.7, -16.02], [.96, -15.18], [.0, -14.98]]).slice(0, 4)), sw, PAL.ink, 'ink', .3); inkLine(P([[-1.97, -17.1], [-1.7, -16.02], [-.96, -15.18], [0, -14.98]]), sw, PAL.ink, 'ink', .3);
  for (let i = 0; i < 15; i++) { const q = (i + .5) / 15 * 2 - 1, X = q * 1.5, Y = -15.42 - Math.pow(Math.abs(q), 2.4) * 1.25; inkLine(P([[X, Y - .16], [X * .97, Y + .17]]), sw * .45, i % 2 ? J.hairLt : J.hairDk, 'inkfine', 0); }
  // cropped, textured grey top with a crisp hairline
  S('hair'); paint(Pj([[-1.5, -20.02], [-1.8, -20.35], [-1.62, -21.1], [-.95, -21.6], [.1, -21.85], [1.1, -21.65], [1.68, -21.0], [1.8, -20.35], [1.5, -20.02], [1.38, -20.12], [.7, -20.3], [0, -20.34], [-.7, -20.3], [-1.38, -20.12]]), { wash: J.hair, sw, curv: .22 });
  [[-1.3, -20.4, -1.1, -21.1], [-.8, -20.55, -.45, -21.35], [-.2, -20.6, .15, -21.5], [.4, -20.6, .7, -21.4], [.95, -20.5, 1.2, -21.15]].forEach(([a, b, c, d], i) => { inkLine(P([[a, b], [(a + c) / 2 - .08, (b + d) / 2], [c, d]]), sw * .65, J.hairDk, 'ink', .4); inkLine(P([[a + .24, b - .05], [c + .2, d + .12]]), sw * .6, J.hairLt, 'ink', .3); });

  S('face'); line([[-.6, -19.72], [0, -19.78], [.6, -19.72]], .4, J.skinDk);
  const cy = -18.2;
  [-1, 1].forEach(s => { const x = s * .86, X = x + lx * .24, Y = cy + ly * .16;     // lens tint under the eyes, so the eyes stay clear
    paint(rrPts((X - .7) * u, (Y - .47) * u, 1.4 * u, 1.04 * u, .4 * u), { wash: '#EBCB9C', ink: null }); });
  [-1, 1].forEach(s => {
    const x = s * .84, X = x + lx * .24, Y = cy + ly * .16, k = e === 'wink' ? (s > 0 ? 'happy' : 'open') : e;
    if (k === 'happy') line([[x - .4, cy + .14], [x, cy - .2], [x + .4, cy + .14]], 1.25);
    else if (k === 'closed' || op < .2) line([[x - .4, cy], [x, cy + .2], [x + .4, cy]], 1.25);
    else { const ry = .33 * op * (k === 'wide' ? 1.25 : 1); paint(E(X, Y, .42, ry, 18), { wash: '#FFFDF6', ink: null }); paint(E(X + lx * .13, Y + ly * .08, .24, Math.min(ry, .29), 16), { wash: '#3E5560', ink: null }); paint(E(X + lx * .13, Y + ly * .08, .12, .14, 10), { wash: PAL.ink, ink: null }); paint(E(X + lx * .13 - .08, Y - .1, .07, .07, 8), { wash: '#FFFDF6', ink: null }); line([[x - .46, cy - ry * .3], [x, cy - ry - .02], [x + .46, cy - ry * .3]], .75); }
    if (k !== 'open') line([[x + s * .74, cy + .42], [x + s * .92, cy + .5]], .45, J.skinDk);
    const by = -18.98 - Math.max(0, br) * .22; line([[x - s * .48, by + .04], [x + s * .1, by - .12], [x + s * .56, by + .1]], 1.9, '#6C6E78');
    // rimless lens edge, gold hinge and temple
    const R = rrPts((X - .7) * u, (Y - .47) * u, 1.4 * u, 1.04 * u, .4 * u); inkLine(R.concat([R[0]]), sw * .4, '#8D6A3A', 'inkfine', 0);
    line([[x + s * .66, cy - .2], [x + s * 1.12, cy - .22]], 1.1, J.gold); line([[x + s * .74, cy - .34], [x + s * .6, cy - .2], [x + s * .74, cy - .06]], 1.0, J.gold);
  });
  line([[-.2, cy - .1], [0, cy - .24], [.2, cy - .1]], 1.0, J.gold);
  line([[.02, -18.0], [.24, -17.52], [-.14, -17.42]], .85, J.skinDk);
  const m = o.mouth || 'smile', y = -16.42;
  if (m === 'smile') { line([[-.58, y - .12], [0, y + .12], [.58, y - .12]], 1.1); line([[-.2, y + .32], [.2, y + .32]], .5, J.hairDk); }
  else if (m === 'smirk') line([[-.42, y + .05], [.12, y + .08], [.56, y - .18]], 1.1);
  else if (m === 'puff') { paint(E(lx * .24, y, .3, .2, 14), { wash: J.lip, sw: sw * .7 }); }
  else if (m === 'blow') paint(E(lx * .24, y, .24, .22, 14), { wash: '#5A2229', sw: sw * .9 });
  else { paint(P(through(f([[-.68, y - .24], [0, y - .16], [.68, y - .24], [.5, y + .22], [0, y + .4], [-.5, y + .22], [-.68, y - .24]]), 4)), { wash: J.lip, sw: sw * .75 }); paint(P(f([[-.55, y - .2], [0, y - .12], [.55, y - .2], [.46, y + .02], [0, y + .08], [-.46, y + .02]])), { wash: '#FFFDF6', ink: null }); }
  pop();
}

// The aroma he breathes out: soft coloured wisps from (x, y) toward angle rot (0 = up), growing with k.
function aromaBreath(x, y, u, t, k, kind, rot = 1.1) { push(); translate(x, y); rotate(rot); scentSwirl(0, 0, u, t, k, kind, { len: 5.5, leaves: 4 }); pop(); }

const HIP = { poseL: 'fist', rotL: 2.2, handL: [-2.75, -8.5] };
const COLE_MOODS = {
  hello:   { mouth: 'open', brow: .6, ...HIP, handR: [5.4, -17], poseR: 'open', wave: 1, tilt: .05 },
  present: { mouth: 'open', brow: .5, ...HIP, handR: [5.2, -14.2], poseR: 'fist', rotR: 0, hold: true, prot: .08, look: [.3, 0], tilt: .04 },
  puff:    { eyes: 'closed', mouth: 'puff', brow: .5, ...HIP, handR: [1.7, -13.4], poseR: 'fist', rotR: .1, hold: true, prot: -.64, slide: 1.15, elbowR: 4, tilt: .02, breathe: 1.6 },
  exhale:  { eyes: 'closed', mouth: 'blow', brow: .8, ...HIP, handR: [4.9, -12.4], poseR: 'fist', rotR: .2, hold: true, prot: .25, elbowR: 4, tilt: -.06, look: [.3, -.3] },
  choose:  { mouth: 'smile', brow: .5, handL: [-5.0, -14], poseL: 'fist', rotL: 0, holdL: 'energy', protL: -.1, elbowL: 2, handR: [5.0, -14], poseR: 'fist', rotR: 0, hold: 'calm', prot: .1, elbowR: 2 },
  flex:    { eyes: 'wink', mouth: 'open', brow: .6, ...HIP, handR: [4.7, -17.3], poseR: 'fist', rotR: -.5, elbowR: .1, tilt: .07 },
  point:   { mouth: 'open', brow: .5, ...HIP, handR: [5, -16.2], poseR: 'point', rotR: .2, look: [.4, -.2] },
  thumbs:  { eyes: 'wink', mouth: 'smile', brow: .4, ...HIP, handR: [4.6, -12.6], poseR: 'thumb', rotR: 0, tilt: .07 }
};
function coleMood(name, t, over = {}) {
  const m = COLE_MOODS[name], s = over.seed || 0, bl = frac(t * .27 + hash(s + 5)), mv = (p, a, f, ph) => [p[0] + wob(t, f, ph) * a, p[1] + wob(t, f, ph + .25) * a];
  return { ...m, sq: (m.sq || 0) + wob(t, .33 * (m.breathe || 1), s * .37) * .008, lean: wob(t, .4, s * .2) * .01, tilt: (m.tilt || 0) + wob(t, .4, s * .2 - .12) * .018, open: bl > .965 ? .1 : 1,
    handL: mv(m.handL, .06, .45, .1), handR: m.wave ? [m.handR[0] + wob(t, 1.5) * .4, m.handR[1]] : mv(m.handR, name === 'puff' ? .02 : .08, .5, .45), ...(m.wave ? { rotR: wob(t, 1.5, -.1) * .3 } : {}), ...over };
}
