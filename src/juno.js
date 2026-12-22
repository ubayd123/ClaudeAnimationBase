// juno.js: Juno, an upbeat wellness expert (about 40), and the aroma inhaler they carry.
// (x, y) is the point on the ground between the feet; u is the body unit (about 21.5u tall, 6u wide).
//
//   juno(x, y, u, { ...junoMood('hello', t) })          one mood with its idle motion
//   juno(x, y, u, junoActs(t, [[0, 'tired'], [2, 'idea']]))   acted changes between moods
//
// Options: eyes, mouth, brow (-1 worried .. 1 raised), blush, look [x, y], tilt (head), lean, sq, dy, open (blink),
//   handL / handR = [x, y] in body units (x ±, y up is negative), poseL / poseR = relax | open | fist | thumb | point,
//   rotL / rotR (hand angle), hold (inhaler in R hand), prot (its angle), cap ('on' | 'off' | 'L' = in the L hand),
//   scent, emote, shadow, key.
const JUNO = { skin: '#CF9068', skinDk: '#AE6D4B', hair: '#3B2B36', grey: '#B7B0BC', coat: '#EE7D60', coatDk: '#CC5B45', coatLt: '#F7A488', tee: '#FFF3DF', slack: '#2F6270', slackDk: '#234B58', shoe: '#FFF3DF', gold: '#E8AA38', lip: '#8E3040' };
const SCENTS = {
  mint:     { body: '#93D8C2', dk: '#5DB39C', lt: '#C9F0E2', cap: '#2F8F86', leaf: '#6FB04F' },
  lavender: { body: '#C9B6EA', dk: '#9C84CB', lt: '#E8DDF9', cap: '#7657AE', leaf: '#8E6CC9' },
  citrus:   { body: '#FFD678', dk: '#EDAA3E', lt: '#FFEDBE', cap: '#EC8038', leaf: '#6FA84A' },
  energy:   { body: '#F6B27A', dk: '#C9661F', lt: '#FFE0C2', cap: '#D9742A', leaf: '#E58A3C' },
  calm:     { body: '#C79BEA', dk: '#6A2BA0', lt: '#EBD9FA', cap: '#8E2DC4', leaf: '#A45FD6' },
  rose:     { body: '#F7B6C2', dk: '#DF8098', lt: '#FDDDE2', cap: '#C64F70', leaf: '#EE7F99' }
};

// A limb: smooth ribbon with round ends, as one outline.
function limb(P, w0, w1) {
  const R = ribbon(P, w0, w1), n = R.length / 2, L = R.slice(0, n), Q = R.slice(n), end = (a, b) => { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = Math.hypot(a[0] - c[0], a[1] - c[1]), t0 = Math.atan2(a[1] - c[1], a[0] - c[0]), o = []; for (let i = 1; i < 6; i++) { const t = t0 - i / 6 * Math.PI; o.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); } return o; };
  return L.concat(end(L[n - 1], Q[0]), Q, end(Q[n - 1], L[0]));
}
function leaf(x, y, L, rot, col, sw) {
  push(); translate(x, y); rotate(rot);
  paint([[0, 0], [-.3 * L, -.3 * L], [-.28 * L, -.62 * L], [0, -L], [.28 * L, -.62 * L], [.3 * L, -.3 * L]], { wash: col, sw, curv: .45, ink: mixCol(col, PAL.ink, .7) }); pop();
}
// The inhaler: (x, y) is the grip point at the middle of the tube, s its unit, pointing up at rot 0.
function inhaler(x, y, s, rot, cap = 'on', scent = 'mint', sw = 1) {
  const C = SCENTS[scent]; push(); translate(x, y); rotate(rot);
  if (cap !== 'on') { paint(rrPts(-.36 * s, -2.25 * s, .72 * s, 1.2 * s, .3 * s), { wash: PAL.cream, sw }); paint(ellPts(0, -2.12 * s, .12 * s, .06 * s, 10), { wash: PAL.ink, ink: null }); }
  const tube = rrPts(-.6 * s, -1.25 * s, 1.2 * s, 2.6 * s, .24 * s);
  paint(tube, { wash: C.body, ink: null }); paint(rectPts(.26 * s, -1.1 * s, .28 * s, 2.3 * s), { wash: C.dk, washOp: 170, ink: null });
  paint(rectPts(-.58 * s, -.75 * s, 1.16 * s, .95 * s), { wash: PAL.cream, ink: null }); leaf(0, .1 * s, .72 * s, 0, C.leaf, sw * .4); paint(tube, { sw });
  if (cap === 'on') inhalerCap(0, -1.2 * s, s, 0, scent, sw);
  pop();
}
function inhalerCap(x, y, s, rot, scent, sw) {
  const C = SCENTS[scent], p = rrPts(-.66 * s, -1.4 * s, 1.32 * s, 1.45 * s, .36 * s); push(); translate(x, y); rotate(rot);
  paint(p, { wash: C.cap, ink: null }); paint(ellPts(-.32 * s, -.8 * s, .1 * s, .32 * s, 12), { wash: mixCol(C.cap, '#FFFFFF', .45), ink: null }); paint(p, { sw }); pop();
}

// Two-bone arm: elbow and reachable hand for shoulder S, target H.
function armIK(S, H, s, a = 3.25, b = 3.15, yw = .7) {
  let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || .01; const m = Math.min(d, a + b - .05), k = m / d; dx *= k; dy *= k;
  const q = (a * a - b * b + m * m) / (2 * m), h = Math.sqrt(Math.max(0, a * a - q * q)), ux = dx / m, uy = dy / m;
  const c = [1, -1].map(g => [S[0] + ux * q - uy * h * g, S[1] + uy * q + ux * h * g]).sort((p, r) => (s * r[0] + r[1] * yw) - (s * p[0] + p[1] * yw));
  return { e: c[0], h: [S[0] + dx, S[1] + dy] };
}

// Hands, drawn pointing up from the wrist at the origin; s mirrors the thumb (thumb toward the body's centre).
function junoHand(u, pose, s, sw, skin = JUNO.skin, skinDk = JUNO.skinDk) {
  const M = pts => pts.map(([a, b]) => [-a * s * u, b * u]), o = { wash: skin, sw: sw * .8, curv: .25 }, ln = p => inkLine(M(p), sw * .5, skinDk, 'ink', .4);
  if (pose === 'open') paint(M([[-.36, .15], [-.55, -.6], [-1.02, -1.25], [-.86, -1.48], [-.48, -1.05], [-.55, -1.85], [-.27, -1.92], [-.13, -1.16], [.02, -2.04], [.3, -2], [.26, -1.12], [.56, -1.74], [.8, -1.6], [.6, -.8], [1.02, -.92], [1.16, -.68], [.62, -.22], [.36, .15]]), { ...o, curv: .12 });
  else if (pose === 'fist') { paint(M([[-.36, .15], [-.68, -.35], [-.66, -1], [-.3, -1.24], [.32, -1.22], [.7, -.95], [.7, -.35], [.36, .15]]), o); [-.95, -.68, -.42].forEach(y => ln([[-.6, y], [.12, y + .03]])); }
  else if (pose === 'thumb') { paint(M([[-.36, .15], [-.72, -.3], [-.72, -1], [-.1, -1.12], [.02, -1.95], [.34, -2.02], [.5, -1.7], [.48, -1.05], [.66, -.6], [.36, .15]]), o); [-.86, -.6, -.35].forEach(y => ln([[-.66, y], [-.05, y + .02]])); }
  else if (pose === 'point') { paint(M([[-.36, .15], [-.68, -.3], [-.62, -.95], [-.2, -1.1], [-.1, -2.1], [.2, -2.14], [.3, -1.1], [.66, -.85], [.62, -.3], [.36, .15]]), o); [-.82, -.55].forEach(y => ln([[-.58, y], [-.08, y]])); }
  else paint(M([[-.34, .15], [-.56, -.45], [-.5, -1.15], [-.12, -1.5], [.26, -1.3], [.4, -.85], [.66, -.72], [.66, -.42], [.34, .15]]), o);
}

function juno(x, y, u, o = {}) {
  const J = JUNO, key = 'juno' + (o.key ?? ''), S = k => boilSeed(key + k), j = u * .025, sw = o.sw ?? clamp(u / 34, .5, 1.5), sq = o.sq || 0, dy = o.dy || 0, lean = o.lean || 0, scent = o.scent || 'mint';
  const P = p => p.map(([a, b]) => [a * u, b * u]), Pj = p => p.map(([a, b]) => [a * u + jit(j), b * u + jit(j)]), E = (cx, cy, rx, ry, n = 24, r = 0) => ellPts(cx * u, cy * u, rx * u, ry * u, n, j * .4, r);
  if (o.shadow !== false) { S('sh'); const k = 1 / (1 + Math.abs(dy) * .25); paint(ellPts(x, y + .05 * u, 4 * u * k, .5 * u * k, 26, 2), { wash: '#6F6C92', washOp: 80, ink: null }); }
  push(); translate(x, y + dy * u);
  // The upper body leans and squashes from the hips; feet stay planted.
  const hip = -7.2 * (1 - sq);
  [-1, 1].forEach(s => {
    S('leg' + s); const kx = s * (1.45 + sq * 2.4), fx = s * 1.45, a = [s * .95, hip - .3], k = [kx, hip * .5], f = [fx, -1.35];
    paint(limb(P([a, k, f]), 2.15 * u, 1.45 * u), { wash: J.slack, sw });
    paint(P([[-.8, 0], [-.85, -.5], [-.35, -.95], [.35, -.95], [1.15 * (s > 0 ? 1 : .75), -.45], [1.2 * (s > 0 ? 1 : .75), 0]]).map(([a_, b]) => [a_ + fx * u, b]), { wash: J.shoe, sw, curv: .25 });
    paint(P([[fx - .8, -.02], [fx, -.05], [fx + (s > 0 ? 1.15 : .85), -.02], [fx + (s > 0 ? 1.15 : .85), -.24], [fx - .82, -.24]]), { wash: J.coat, ink: null });
  });
  push(); translate(0, hip * u); rotate(lean); scale(1 + sq * .5, 1 - sq); translate(0, 7.2 * u);

  S('body');
  paint(Pj([[-1.95, -8.6], [1.95, -8.6], [2.1, -6.5], [.9, -6.1], [-.9, -6.1], [-2.1, -6.5]]), { wash: J.slack, ink: null, curv: .2 });
  paint(P([[-.62, -14.4], [.62, -14.4], [.68, -12.7], [0, -12], [-.68, -12.7]]), { wash: J.skinDk, sw });
  paint(Pj([[-1.5, -12.9], [-.7, -12.75], [0, -12.1], [.7, -12.75], [1.5, -12.9], [1.75, -10], [1.65, -7.3], [-1.65, -7.3], [-1.75, -10]]), { wash: J.tee, sw: sw * .7 });
  // open jacket: two panels with lapels
  [-1, 1].forEach(s => {
    paint(Pj([[.72, -13.05], [1.9, -12.75], [2.6, -12.1], [2.35, -9.5], [2.55, -6.1], [1.15, -6], [1.05, -8.5], [1.0, -10.6]].map(([a, b]) => [a * s, b])), { wash: J.coat, sw, curv: .15 });
    paint(Pj([[.72, -13.05], [1.45, -12.6], [1.75, -11.3], [1.0, -10.2]].map(([a, b]) => [a * s, b])), { wash: J.coatLt, sw: sw * .7, curv: .1 });
    inkLine(P([[1.5 * s, -8], [2.2 * s, -8.1]]), sw * .8, J.coatDk, 'ink', .2);
  });
  leaf(-1.75 * u, -10.05 * u, .95 * u, .35, SCENTS.mint.leaf, sw * .5);

  junoHead(u, o, sw, S, P, Pj, E);

  // arms last, so hands can pass in front of the face
  const arms = [[-1, o.handL || [-3.3, -6.6], o.poseL, o.rotL], [1, o.handR || [3.3, -6.6], o.poseR, o.rotR]];
  arms.forEach(([s, H, pose = 'relax', rot]) => {
    S('arm' + s); const A = [s * 2.15, -12], K = armIK(A, H, s), ang = Math.atan2(K.h[1] - K.e[1], K.h[0] - K.e[0]) + Math.PI / 2, r = rot ?? ang, right = s > 0, w = [K.h[0] * u, K.h[1] * u];
    const mid = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    const grip = [w[0] + Math.sin(r) * .82 * u, w[1] - Math.cos(r) * .82 * u];
    if (right && o.hold) inhaler(grip[0], grip[1], u * 1.0, o.prot ?? 0, o.cap === 'on' || !o.cap ? 'on' : 'off', scent, sw * .75);
    if (!right && o.cap === 'L') inhalerCap(grip[0], grip[1] + .1 * u, u * 1.0, o.capRot ?? .3, scent, sw * .75);
    push(); translate(...w); rotate(r); junoHand(u * 1.25, pose, s, sw); pop();
    S('slv' + s); const up = limb(P([A, K.e]), 1.65 * u, 1.4 * u), lo = limb(P([K.e, mid(K.e, K.h, .93)]), 1.4 * u, 1.12 * u);
    paint(up, { wash: J.coat, sw }); paint(lo, { wash: J.coat, sw });                                    // outline both, then paint out the seam
    paint(limb(P([mid(A, K.e, .35), K.e]), 1.4 * u, 1.24 * u), { wash: J.coat, ink: null }); paint(limb(P([K.e, mid(K.e, K.h, .5)]), 1.24 * u, 1.1 * u), { wash: J.coat, ink: null });
    const c0 = mid(K.e, K.h, .82), c1 = mid(K.e, K.h, 1.0); paint(limb(P([c0, c1]), 1.2 * u, 1.2 * u), { wash: J.coatLt, sw: sw * .7 });
  });
  pop(); pop();
  if (o.emote) { boilSeed(key + 'em'); emote(o.emote, x + 4.4 * u, y + (dy - 19.6) * u, u * .85, o.emoteK ?? 1); }
  boilSeed(key + 'end');
}

// Where the inhaler's nozzle is, in world pixels, for the same x, y, u, o passed to juno(): start scent from here.
function junoNozzle(x, y, u, o) {
  const K = armIK([2.15, -12], o.handR, 1), r = o.rotR ?? Math.atan2(K.h[1] - K.e[1], K.h[0] - K.e[0]) + Math.PI / 2, p = o.prot || 0, sq = o.sq || 0, l = o.lean || 0;
  const a = (K.h[0] + .82 * Math.sin(r) + 2.35 * Math.sin(p)) * (1 + sq * .5), b = (K.h[1] - .82 * Math.cos(r) - 2.35 * Math.cos(p) + 7.2) * (1 - sq);
  return [x + (a * Math.cos(l) - b * Math.sin(l)) * u, y + ((o.dy || 0) - 7.2 * (1 - sq) + a * Math.sin(l) + b * Math.cos(l)) * u];
}

function junoHead(u, o, sw, S, P, Pj, E) {
  const J = JUNO, [lx, ly] = o.look || [0, 0], op = o.open ?? 1, br = o.brow || 0, e = o.eyes || 'open', bun = o.sway || 0;
  const f = p => p.map(([a, b]) => [a + lx * .3, b + ly * .22]), line = (p, w, col = PAL.ink) => inkLine(P(through(f(p), 4)), sw * w, col, 'ink', .3);
  push(); translate(0, -13.5 * u); rotate(o.tilt || 0); translate(0, 13.5 * u);
  S('bun'); push(); translate(-lx * .2 * u, -19.2 * u); rotate(bun);
  paint(E(0, -1.15, 1.5, 1.32), { wash: J.hair, sw }); inkLine(P([[-.8, -1.2], [-.1, -1.9], [.7, -1.4]]), sw * .7, '#66505F', 'ink', .4); inkLine(P([[-.5, -.7], [.1, -1.2], [.6, -.8]]), sw * .6, J.grey, 'ink', .4);
  paint(rectPts(-.85 * u, -.25 * u, 1.7 * u, .5 * u), { wash: SCENTS.mint.cap, sw: sw * .7 }); pop();
  S('hairback'); paint(E(-lx * .1, -16.8, 2.85, 2.75), { wash: J.hair, sw });
  S('ears'); [-1, 1].forEach(s => { paint(E(s * 2.45 - lx * .15, -15.9, .48, .62, 16), { wash: J.skin, sw: sw * .8 }); paint(E(s * 2.5 - lx * .15, -14.95, .22, .22, 12), { wash: J.gold, sw: sw * .55 }); });
  S('head'); paint(Pj([[-2.35, -17.4], [-1.6, -19], [0, -19.35], [1.6, -19], [2.35, -17.4], [2.35, -15.8], [1.95, -14.4], [1.05, -13.45], [0, -13.2], [-1.05, -13.45], [-1.95, -14.4], [-2.35, -15.8]]), { wash: J.skin, sw, curv: .4 });
  // swept front hair with a silver streak
  S('hair'); paint(Pj([[-2.5, -16.3], [-2.75, -17.7], [-2.1, -19.2], [-.6, -19.95], [1.1, -19.85], [2.4, -18.9], [2.75, -17.5], [2.5, -16.3], [2.15, -17.2], [1.3, -18.15], [-.5, -18.55], [-1.2, -18.05], [-2.1, -17.3]]), { wash: J.hair, sw, curv: .3 });
  paint(P([[-.62, -18.6], [-.3, -19.75], [.15, -19.8], [1.3, -19.1], [2.25, -17.5], [1.35, -18.4], [.3, -18.75]]), { wash: J.grey, ink: null, curv: .3 });

  S('face');
  [-1, 1].forEach(s => paint(E(s * 1.6 + lx * .25, -14.95 + ly * .2, .5, .32, 16), { wash: '#E8705F', washOp: 50 + 110 * (o.blush ?? .4), ink: null }));
  [-1, 1].forEach(s => {
    const x = s * 1.03, y = -16, k = e === 'wink' ? (s > 0 ? 'happy' : 'open') : e, X = x + lx * .3, Y = y + ly * .22;
    if (k === 'happy') line([[x - .48, y + .18], [x, y - .32], [x + .48, y + .18]], 1.35);
    else if (k === 'closed' || op < .2) { line([[x - .48, y - .02], [x, y + .28], [x + .48, y - .02]], 1.3); line([[x + s * .46, y], [x + s * .68, y - .1]], .8); }
    else {
      const wide = k === 'wide', rx = wide ? .56 : .5, ry = (wide ? .7 : .56) * op, tired = k === 'tired';
      paint(E(X, Y, rx, ry, 20), { wash: PAL.cream, ink: null }); paint(E(X + lx * .16, Y + ly * .14, wide ? .3 : .34, Math.min(ry, wide ? .38 : .45), 18), { wash: '#4A2C2A', ink: null });
      paint(E(X + lx * .16 - .11, Y + ly * .14 - .17 * op, .12, .13, 10), { wash: '#FFFDF6', ink: null });
      if (tired) { paint(P([[X - .62, Y - .72], [X + .62, Y - .72], [X + .6, Y + .02], [X - .6, Y + .02]]), { wash: J.skin, ink: null }); line([[x - .54, y + .04], [x, y - .02], [x + .54, y + .04]], 1.3); line([[x - .3, y + .74], [x + .05, y + .84], [x + .35, y + .72]], .6, J.skinDk); }
      else { line([[x - .54, y - ry * .35], [x, y - ry - .02], [x + .54, y - ry * .35]], 1.3); line([[x + s * .5, y - ry * .4], [x + s * .74, y - ry * .75]], .9); }
    }
    // brows act on their own
    const by = -17.12 - Math.max(0, br) * .34 + (k === 'closed' ? .05 : 0), inn = br < 0 ? br * .32 : -.1;
    line([[x - s * .52, by + .08 + inn], [x + s * .05, by - .16], [x + s * .6, by + .1]], 1.7, J.hair);
    if (e === 'happy' || e === 'closed') { line([[x + s * .86, y + .06], [x + s * 1.06, y - .04]], .5, J.skinDk); line([[x + s * .86, y + .24], [x + s * 1.05, y + .3]], .5, J.skinDk); }
    inkLine(E(X, Y + .05, .86, .82, 26).concat([[X * u + .86 * u, (Y + .05) * u]]), sw * .75, '#8A5A2B', 'ink', .2);
  });
  line([[-.17, -16.05], [0, -16.15], [.17, -16.05]], .75, '#8A5A2B');
  line([[-.05, -15.5], [.22, -15.12], [-.12, -14.98]], .85, J.skinDk);
  const m = o.mouth || 'smile', y = -14.35;
  if (m === 'smile') line([[-.68, y - .1], [0, y + .22], [.68, y - .1]], 1.2);
  else if (m === 'smirk') line([[-.45, y + .08], [.15, y + .12], [.66, y - .2]], 1.2);
  else if (m === 'flat') line([[-.42, y + .06], [0, y], [.42, y + .1]], 1.2);
  else if (m === 'sniff') line([[-.42, y - .04], [0, y + .1], [.42, y - .04]], 1.2);
  else if (m === 'frown') line([[-.5, y + .2], [0, y - .06], [.5, y + .2]], 1.2);
  else if (m === 'o') paint(E(lx * .3, y + ly * .2 + .05, .26, .34, 16), { wash: J.lip, sw: sw * .6 });
  else { // open grin: teeth and tongue
    const g = m === 'talk' ? .62 : 1; paint(P(through(f([[-.82 * g, y - .3], [0, y - .2], [.82 * g, y - .3], [.62 * g, y + .28 * g], [0, y + .56 * g], [-.62 * g, y + .28 * g], [-.82 * g, y - .3]]), 4)), { wash: J.lip, sw: sw * .75 });
    paint(P(f([[-.66 * g, y - .25], [0, y - .16], [.66 * g, y - .25], [.56 * g, y - .03], [0, y + .04], [-.56 * g, y - .03]])), { wash: '#FFFDF6', ink: null }); if (g === 1) paint(E(lx * .3, y + ly * .2 + .36, .3, .13, 12), { wash: '#E77B84', ink: null });
  }
  pop();
}

// Scent: ribbons of coloured air from (x, y), curling along (dx, dy), with drifting leaves. k = strength.
function scentSwirl(x, y, u, t, k = 1, scent = 'mint', o = {}) {
  if (k <= .02) return; const C = SCENTS[scent], n = o.n ?? 3, len = o.len ?? 8;
  for (let i = 0; i < n; i++) {
    boilSeed('swirl' + i); const h = (len + i * 1.6) * k, pts = [], off = i - (n - 1) / 2;
    for (let a = 0; a <= 7; a++) { const q = a / 7; pts.push([x + (off * 2.4 * q + Math.sin(q * 6 - t * 3.2 + i * 2) * q * 1.3 + (o.drift || 0) * q * q) * u, y - q * h * u]); }
    const c = through(pts), m = c.length - 1, L = [], R = [];                 // a wisp: thin at the nozzle, full in the middle, thin at the tip
    c.forEach(([px, py], n) => { const a = c[Math.max(0, n - 1)], b = c[Math.min(m, n + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (.06 + .5 * Math.pow(Math.sin(Math.PI * n / m), .8)) * u * k; L.push([px - dy / d * w, py + dx / d * w]); R.push([px + dy / d * w, py - dx / d * w]); });
    paint(L.concat(R.reverse()), { wash: i % 2 ? C.lt : C.body, washOp: 190, ink: null }); inkLine(L.slice(3, -3), clamp(u / 90, .3, .6), PAL.cream, 'inkfine', .3);
  }
  for (let i = 0; i < (o.leaves ?? 6); i++) {
    const q = frac(t * .4 + hash(i + 3)); boilSeed('fl' + i); const L = u * .95 * Math.min(1, q * 5, (1 - q) * 5) * k; if (L < 2) continue;
    leaf(x + ((hash(i) - .5) * 9 * q + Math.sin(t * 2 + i) * .7 + (o.drift || 0) * q) * u, y - (.5 + q * (len + 2)) * u, L, t * 1.5 + i * 2, C.leaf, clamp(u / 60, .3, .7));
  }
}

const JUNO_MOODS = {
  happy:   { eyes: 'open', mouth: 'smile', brow: .2, handL: [-3.4, -6.7], handR: [3.4, -6.8] },
  hello:   { eyes: 'open', mouth: 'open', brow: .7, handL: [-2.75, -7.4], poseL: 'fist', rotL: 2.2, handR: [4.9, -15.2], poseR: 'open', wave: 1, tilt: .06, lean: .02 },
  present: { eyes: 'open', mouth: 'open', brow: .6, hold: 1, cap: 'on', handR: [4.3, -13.9], poseR: 'fist', rotR: -.1, prot: .1, handL: [-4.4, -10.6], poseL: 'open', rotL: -.9, tilt: .05, look: [.35, 0] },
  reach:   { eyes: 'open', mouth: 'smirk', brow: .4, look: [.7, .8], handR: [2.7, -6.9], poseR: 'fist', rotR: 2.6, handL: [-3.3, -6.8], tilt: .07 },
  grab:    { eyes: 'open', mouth: 'smirk', brow: .4, look: [0, .9], hold: 1, cap: 'on', handR: [1.0, -8.7], poseR: 'fist', rotR: -.1, prot: 0, handL: [-.9, -11.6], poseL: 'fist', rotL: 1.35 },
  uncap:   { eyes: 'open', mouth: 'open', brow: .7, look: [.4, .6], hold: 1, cap: 'L', handR: [4.5, -11.6], poseR: 'fist', rotR: .1, prot: .2, handL: [-3.9, -13.2], poseL: 'fist', rotL: .1, capRot: -.3 },
  sniff:   { eyes: 'closed', mouth: 'sniff', brow: .9, hold: 1, cap: 'L', handR: [1.3, -11.9], poseR: 'fist', rotR: -.5, prot: -.16, handL: [-1.5, -9.4], poseL: 'fist', rotL: .8, capRot: .2, sq: -.035, tilt: -.05, breathe: 2 },
  ahh:     { eyes: 'happy', mouth: 'open', brow: 1, hold: 1, cap: 'L', handR: [5.2, -14.6], poseR: 'fist', rotR: .3, prot: .3, handL: [-5.2, -14.2], poseL: 'fist', rotL: -.4, capRot: -.4, blush: 1, tilt: -.07, sq: -.03 },
  excited: { eyes: 'wide', mouth: 'open', brow: 1, handL: [-4.6, -15.6], poseL: 'open', handR: [4.7, -16], poseR: 'open', bounce: 1, blush: .8 },
  point:   { eyes: 'open', mouth: 'talk', brow: .6, handL: [-2.75, -7.4], poseL: 'fist', rotL: 2.2, handR: [4.6, -14.6], poseR: 'point', rotR: .2, tilt: .07, look: [.4, -.2] },
  finale:  { eyes: 'wink', mouth: 'open', brow: .6, hold: 1, cap: 'L', handR: [4.0, -13.1], poseR: 'fist', rotR: 0, prot: .1, handL: [-2.9, -7.6], poseL: 'fist', rotL: .5, capRot: .1, tilt: .09, lean: .025, blush: .9 },
  wink:    { eyes: 'wink', mouth: 'open', brow: .5, handL: [-2.75, -7.4], poseL: 'fist', rotL: 2.2, handR: [3.9, -11.6], poseR: 'thumb', rotR: 0, tilt: .1, lean: .03, blush: .8 },
  tired:   { eyes: 'tired', mouth: 'flat', brow: -.9, handL: [-2.9, -5.9], handR: [2.9, -5.8], tilt: -.13, lean: -.02, sq: .05, blush: 0 },
  idea:    { eyes: 'wide', mouth: 'o', brow: 1, look: [.5, -.8], handL: [-3.2, -6.8], handR: [4.1, -14.4], poseR: 'point', rotR: .1, sq: -.02, tilt: .04 }
};
function junoMood(name, t, over = {}) {
  const m = JUNO_MOODS[name], s = over.seed || 0, b = wob(t, .35 * (m.breathe || 1), s * .37), bl = frac(t * .29 + hash(s + 5)), mv = (p, a, f, ph) => [p[0] + wob(t, f, ph) * a, p[1] + wob(t, f, ph + .25) * a];
  return { ...m, brow: m.brow || 0, sq: (m.sq || 0) + b * .009, dy: m.bounce ? -Math.abs(wob(t, 1, s * .3)) * m.bounce : 0, lean: (m.lean || 0) + wob(t, .4, s * .2) * .014, tilt: (m.tilt || 0) + wob(t, .4, s * .2 - .12) * .025, sway: wob(t, .4, s * .2 - .25) * .07,
    open: bl > .965 ? .1 : 1, handL: mv(m.handL, .1, .45, .1), handR: m.wave ? [m.handR[0] + wob(t, 1.6) * .5, m.handR[1]] : mv(m.handR, m.hold && m.cap === 'off' && m.breathe ? .03 : .12, .5, .45), ...(m.wave ? { rotR: wob(t, 1.6, -.1) * .35 } : {}), ...over };
}
// Acted mood changes: a squint and dip into each, a spring out, hands landing after the face.
function junoActs(t, keys, over = {}) {
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const b = junoMood(keys[i][1], t, over), nx = keys[i + 1], q = t - keys[i][0];
  if (i > 0) {
    const a = junoMood(keys[i - 1][1], t, over), D = keys[i][2] || .38, k = 1 + 2.2 * Math.pow(clamp(q / D) - 1, 3) + 1.2 * Math.pow(clamp(q / D) - 1, 2), kh = ease((q + .03) / .22), L = (p, r) => [lerp(p[0], r[0], k), lerp(p[1], r[1], k) - 0];
    b.handL = L(a.handL, b.handL); b.handR = L(a.handR, b.handR); for (const n of ['lean', 'sq', 'dy']) b[n] = lerp(a[n], b[n], kh); for (const n of ['tilt', 'brow']) b[n] = lerp(a[n], b[n], kh);
    for (const n of ['rotL', 'rotR', 'prot']) if (a[n] != null && b[n] != null) b[n] = lerp(a[n], b[n], clamp(k)); b.look = [0, 1].map(d => lerp((a.look || [0, 0])[d], (b.look || [0, 0])[d], kh));
    b.sq -= spring(q, 0, 7, 16) * .06; b.sway += spring(q, .05, 5, 15) * .25; b.emoteK = backOut(q / .3); if (q < .05) b.open = .1;
  }
  if (nx && nx[0] - t < .12) { b.sq += .045 * ease(1 - (nx[0] - t) / .12); if (nx[0] - t < .06) b.open = .1; }
  return b;
}
