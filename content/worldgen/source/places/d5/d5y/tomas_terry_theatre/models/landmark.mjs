import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  shell: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.73 },
  mosaic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.91 },
};

const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const color = {
  cream: rgb('ded4bf'),
  ground: rgb('97847b'),
  shell: rgb('bfab8e'),
  warm: rgb('c9b59a'),
  post: rgb('ebdfc6'),
  shade: rgb('716757'),
  timber: rgb('6c4536'),
  glass: rgb('4b4944'),
  rose: rgb('a36d5c'),
  roof: rgb('a5b2b3'),
  red: rgb('a77055'),
  gold: rgb('c6a16a'),
};
const dColor = (c, t) => c.map((v) => Math.max(0, Math.min(1, v + t)));
const mix = (a, b, t) => a + (b - a) * t;
const prism = (out, slot, q, y, h, c, opts) =>
  extrude(out, slot, outwardRing(q.map(X)), y, h, c, opts);
function panel(out, slot, f, x, y, w, h, d, c) {
  if (w < 0.001 || h < 0.001) return;
  quad4(out, slot, f.P(x, y, d), f.P(x + w, y, d), f.P(x + w, y + h, d), f.P(x, y + h, d), c);
}
function profile(out, f, start, end, y, tier) {
  panel(out, 'trim', f, start, y - 0.14, end - start, 0.22, 0.12, color.cream);
  if (tier > 0)
    fbox(out, 'trim', f, start, end, y - 0.102, y + 0.12, -0.086, 0.246, color.post, {
      bottom: true,
    });
  if (tier > 1) {
    fbox(out, 'trim', f, start, end, y - 0.216, y - 0.126, -0.024, 0.173, color.cream);
    fbox(out, 'trim', f, start, end, y + 0.096, y + 0.151, -0.052, 0.192, color.cream);
  }
}
function sash(out, f, m, y, w, h, tier, shade = color.glass) {
  const a = m - w / 2,
    b = m + w / 2,
    lip = y + h;
  fbox(out, 'trim', f, a - 0.154, b + 0.154, y - 0.188, y - 0.019, -0.038, 0.182, color.post, {
    bottom: true,
  });
  panel(out, 'glass', f, a, y, w, h, 0.025, shade);
  if (tier > 0) {
    for (const x of [a - 0.021, b - 0.069])
      fbox(out, 'wood', f, x, x + 0.096, y, lip, 0.017, 0.065, color.timber);
    for (const z of [y + 0.025, y + h * 0.68, lip - 0.064])
      fbox(out, 'wood', f, a, b, z, z + 0.079, 0.019, 0.076, color.timber);
    for (const x of [m - w * 0.165, m + w * 0.165])
      panel(out, 'wood', f, x - 0.047, y, 0.095, h, 0.072, color.timber);
  }
  if (tier > 1) {
    panel(
      out,
      'glass',
      f,
      a + 0.097,
      y + h * 0.714,
      w - 0.194,
      h * 0.202,
      0.046,
      dColor(shade, 0.103),
    );
    panel(out, 'wood', f, m - 0.039, y + h * 0.703, 0.075, h * 0.25, 0.076, color.timber);
    fbox(out, 'trim', f, a - 0.14, b + 0.14, lip + 0.029, lip + 0.161, -0.027, 0.08, color.cream);
  }
}
function doorway(out, f, m, y, w, h, tier) {
  const a = m - w / 2,
    b = m + w / 2;
  panel(out, 'wood', f, a, y, w, h, 0.023, dColor(color.timber, -0.09));
  for (const x of [a - 0.045, b - 0.064])
    panel(out, 'trim', f, x, y, 0.112, h + 0.102, 0.087, color.cream);
  if (tier > 0) {
    panel(out, 'trim', f, a - 0.053, y + h, w + 0.103, 0.106, 0.092, color.cream);
    panel(out, 'wood', f, m - 0.051, y, 0.102, h, 0.055, color.timber);
  }
  if (tier > 1) {
    for (const x of [m - w * 0.32, m + w * 0.11])
      for (const z of [y + 0.25, y + h * 0.57]) {
        fbox(
          out,
          'wood',
          f,
          x,
          x + w * 0.22,
          z,
          z + h * 0.29,
          0.021,
          0.047,
          dColor(color.timber, -0.026),
        );
      }
  }
}
function stoneColumn(out, f, m, y, h, w, tier) {
  if (tier === 0) {
    panel(out, 'trim', f, m - w / 2, y, w, h - y, 0.096, color.post);
    return;
  }
  fbox(out, 'trim', f, m - w / 2, m + w / 2, y, h, -0.029, 0.182, color.post);
  for (const end of [y, h - 0.213])
    fbox(out, 'trim', f, m - w * 0.62, m + w * 0.62, end, end + 0.213, -0.046, 0.279, color.cream);
  if (tier > 1)
    for (const x of [m - w * 0.22, m + w * 0.2])
      panel(
        out,
        'trim',
        f,
        x - 0.027,
        y + 0.29,
        0.058,
        h - y - 0.62,
        0.195,
        dColor(color.cream, -0.045),
      );
}

function roof(out, tier) {
  const { body: b, auditorium: a } = shape;
  const wallTop = b.eave,
    eave = b.cap;
  const wings = [
    [b.lo, a.lo, b.rear, b.front],
    [a.hi, b.hi, b.rear, b.front],
    [a.lo, a.hi, b.rear, a.rear],
    [a.lo, a.hi, a.front, b.front],
  ];
  for (const [lo, hi, v0, v1] of wings)
    prism(out, 'shell', rect(lo, hi, v0, v1), wallTop - 0.164, eave, color.warm, {
      topSlot: 'clay',
      topColor: color.red,
    });
  const middle = (a.lo + a.hi) / 2;
  for (const [i, [x, y, x1, y1]] of [
    [a.lo, eave, middle, a.ridge],
    [middle, a.ridge, a.hi, eave],
  ].entries()) {
    quad4(
      out,
      'metal',
      P(x, y, a.front),
      P(x1, y1, a.front),
      P(x1, y1, a.rear),
      P(x, y, a.rear),
      dColor(color.roof, i === 0 ? -0.057 : 0.021),
    );
    if (tier > 0)
      for (let k = 1; k < 13; k++) {
        const t = k / 13,
          j = t + 0.011,
          h = 0.045;
        quad4(
          out,
          'metal',
          P(mix(x, x1, t), mix(y, y1, t) + h, a.front),
          P(mix(x, x1, j), mix(y, y1, j) + h, a.front),
          P(mix(x, x1, j), mix(y, y1, j) + h, a.rear),
          P(mix(x, x1, t), mix(y, y1, t) + h, a.rear),
          dColor(color.roof, -0.076),
        );
      }
  }
  tri(
    out,
    'metal',
    P(a.lo, eave, a.rear),
    P(middle, a.ridge, a.rear),
    P(a.hi, eave, a.rear),
    color.roof,
  );
  tri(
    out,
    'metal',
    P(a.hi, eave, a.front),
    P(middle, a.ridge, a.front),
    P(a.lo, eave, a.front),
    color.roof,
  );
  if (tier > 0) {
    for (const [lo, hi, z0, z1] of [
      [a.hi + 0.41, b.hi - 0.49, -17.91, -7.31],
      [a.hi + 0.4, b.hi - 0.44, 3.16, 12.04],
      [b.lo + 0.52, a.lo - 0.31, -4.26, 1.11],
    ]) {
      prism(
        out,
        'shell',
        rect(lo, hi, z0, z1),
        eave - 0.014,
        eave + 0.51,
        dColor(color.shell, -0.052),
        { topSlot: 'clay', topColor: color.red },
      );
      if (tier > 1)
        prism(
          out,
          'trim',
          rect(lo - 0.028, hi + 0.027, z0 - 0.028, z1 + 0.033),
          eave + 0.44,
          eave + 0.57,
          color.cream,
          { topSlot: 'clay', topColor: color.red },
        );
    }
  }
}

function body(out, tier) {
  const b = shape.body,
    outline = rect(b.lo, b.hi, b.rear, b.front);
  const sides = [
    F(outline[1], outline[0]),
    F(outline[2], outline[1]),
    F(outline[3], outline[2]),
    F(outline[0], outline[3]),
  ];
  for (const [i, f] of sides.entries()) {
    panel(
      out,
      'shell',
      f,
      0,
      b.base,
      f.length,
      b.eave - b.base,
      0,
      i === 0 ? dColor(color.shell, -0.045) : color.shell,
    );
    if (i === 2) continue;
    panel(out, 'trim', f, 0, b.base, f.length, 2.08, 0.024, color.ground);
    profile(out, f, 0, f.length, b.eave - 0.217, tier);
    if (tier > 0) {
      profile(out, f, 0, f.length, b.belt, tier);
      for (const x of [1.05, f.length - 1.05])
        stoneColumn(out, f, x, -0.88, b.eave - 0.45, 1.04, tier);
    }
    const row =
      i === 0
        ? [0.14, 0.36, 0.62, 0.84]
        : i === 1
          ? [0.13, 0.31, 0.47, 0.64, 0.81, 0.925]
          : [0.11, 0.26, 0.43, 0.58, 0.745, 0.9];
    for (const x of row) {
      if (tier === 0 && i === 0) continue;
      sash(out, f, x * f.length, b.belt + 1.19, i === 0 ? 1.16 : 1.52, 3.03, tier);
      if (tier > 0) doorway(out, f, x * f.length, -0.7, i === 0 ? 1.18 : 1.4, 3.68, tier);
    }
  }
  const back = F([b.lo, b.front], [b.hi, b.front]);
  const front = shape.arcade;
  for (const [m, w] of [
    [b.lo * 0.88, 2.2],
    [b.hi * 0.84, 2.18],
  ]) {
    const x = m - b.lo;
    sash(out, back, x, b.belt + 1.02, w, 3.76, tier);
    doorway(out, back, x, -1.03, w * 0.79, 3.45, tier);
    profile(out, back, x - w * 0.7, x + w * 0.71, b.eave - 0.254, tier);
  }
  for (const m of front.centers) {
    const y = mix(front.floorLeft, front.floorRight, (m - front.lo) / (front.hi - front.lo));
    doorway(out, back, m - b.lo, y + 0.016, 1.83, 3.27, tier);
  }
  roof(out, tier);
}

function openArc(out, f, c, n, half, spring, rise, base, ceiling, depth, tier) {
  const a = c - half,
    b = c + half;
  const arc = roundArch(half, n).map(([x, y]) => [c + x, spring + y * rise]);
  for (const [i, p] of arc.slice(0, -1).entries()) {
    const q = arc[i + 1];
    quad4(out, 'shell', f.P(...p), f.P(...q), f.P(q[0], ceiling), f.P(p[0], ceiling), color.warm);
    quad4(
      out,
      'trim',
      f.P(...q),
      f.P(...p),
      f.P(...p, -depth),
      f.P(...q, -depth),
      dColor(color.cream, ((i % 5) - 3) * 0.014),
    );
  }
  const edge = roundArch(half + 0.199, n).map(([x, y]) => [c + x, spring + y * rise]);
  for (const [i, p] of arc.slice(0, -1).entries()) {
    quad4(
      out,
      'trim',
      f.P(...p, 0.052),
      f.P(...arc[i + 1], 0.052),
      f.P(...edge[i + 1], 0.052),
      f.P(...edge[i], 0.052),
      color.post,
    );
  }
  for (const [i, x] of [a, b].entries()) {
    const q = [f.P(x, base), f.P(x, spring), f.P(x, spring, -depth), f.P(x, base, -depth)];
    quad4(out, 'shell', ...(i === 0 ? q.toReversed() : q), color.shell);
  }
  if (tier > 0) {
    const z = spring + half * rise;
    fbox(out, 'trim', f, c - 0.132, c + 0.137, z - 0.006, z + 0.252, -0.018, 0.106, color.post);
  }
  return [a, b];
}

function piazza(out, tier) {
  const a = shape.arcade,
    n = [5, 8, 12, 15][tier],
    f = F([a.lo, a.front], [a.hi, a.front]);
  const span = a.hi - a.lo;
  let at = 0;
  for (const u of a.centers) {
    const m = u - a.lo,
      l = m - a.half,
      r = m + a.half;
    panel(out, 'shell', f, at, a.base, l - at, a.ceiling - a.base, 0, color.warm);
    openArc(out, f, m, n, a.half, a.spring, a.rise, a.base, a.ceiling, 0.688, tier);
    at = r;
    if (tier > 0) {
      for (const x of [l - 0.206, r + 0.19])
        stoneColumn(out, f, x, a.floor - 0.033, a.spring + 0.021, 0.264, tier);
      if (tier > 1) {
        const yy = a.ceiling - 0.458,
          m0 = m + a.half + 0.343,
          R = 0.164;
        const rose = Array.from({ length: 8 }, (_, i) =>
          f.P(m0 + R * Math.cos((i * Math.PI) / 4), yy + R * Math.sin((i * Math.PI) / 4), 0.045),
        );
        fan(out, 'trim', rose, color.cream);
      }
    }
  }
  panel(out, 'shell', f, at, a.base, span - at, a.ceiling - a.base, 0, color.warm);
  for (const [i, u] of [a.lo, a.hi].entries()) {
    const q = i === 0 ? F([u, a.back], [u, a.front]) : F([u, a.front], [u, a.back]);
    const m = q.length * 0.5 + 0.08,
      half = a.sideHalf;
    const [l, r] = openArc(out, q, m, n, half, a.spring, 0.88, a.base, a.ceiling, 0.568, tier);
    panel(out, 'shell', q, 0, a.base, l, a.ceiling - a.base, 0, color.shell);
    panel(out, 'shell', q, r, a.base, q.length - r, a.ceiling - a.base, 0, color.shell);
    if (tier > 0) profile(out, q, 0, q.length, a.ceiling - 0.09, tier);
  }
  prism(
    out,
    'trim',
    rect(a.lo, a.hi, a.back - 0.062, a.front + 0.153),
    a.ceiling - 0.137,
    a.ceiling + 0.159,
    color.cream,
    { bottom: true },
  );
  prism(out, 'shell', rect(a.lo, a.hi, a.back, a.front), a.ceiling + 0.13, a.eave, color.warm, {
    topSlot: 'clay',
    topColor: color.red,
  });
  profile(out, f, -0.112, span + 0.126, a.ceiling + 0.12, tier);
  profile(out, f, -0.168, span + 0.186, a.eave - 0.105, tier);
  for (const [i, u] of a.centers.entries()) {
    const x = u - a.lo;
    sash(out, f, x, a.ceiling + 1.33, 2.234, 4.12, tier);
    if (tier > 0) {
      const start = x - 1.41,
        end = x + 1.41,
        y = a.ceiling + 1.2;
      fbox(out, 'trim', f, start, end, y - 0.175, y - 0.02, 0, 0.401, color.cream, {
        bottom: true,
      });
      fbox(out, 'trim', f, start, end, y + 0.423, y + 0.508, 0.257, 0.403, color.post);
      const count = tier === 1 ? 6 : 10;
      for (let k = 0; k < count; k++) {
        const x0 = start + ((k + 0.55) * (end - start)) / count;
        panel(out, 'trim', f, x0 - 0.037, y, 0.082, 0.426, 0.361, color.cream);
      }
    }
    if (tier > 1 && i < 4)
      stoneColumn(
        out,
        f,
        x + (a.centers[i + 1] - u) * 0.5,
        a.ceiling + 0.32,
        a.eave - 0.95,
        0.586,
        tier,
      );
  }
  for (const x of [0.565, span - 0.528])
    stoneColumn(out, f, x, a.ceiling + 0.245, a.eave - 0.19, 0.693, tier);
  if (tier > 1) {
    for (let x = 0.361; x < span - 0.24; x += 0.341)
      panel(out, 'trim', f, x, a.eave - 0.422, 0.159, 0.122, 0.132, color.post);
  }
  const floor = a.platform;
  const y = (u) => mix(a.floorLeft, a.floorRight, (u - a.lo) / span);
  for (const [i, u] of a.centers.entries()) {
    const lo = i === 0 ? a.lo : mix(a.centers[i - 1], u, 0.5),
      hi = i === a.centers.length - 1 ? a.hi : mix(u, a.centers[i + 1], 0.5);
    const Y = y(lo),
      H = y(hi);
    const A = P(lo, Y, a.back),
      B = P(hi, H, a.back),
      C = P(hi, H, a.front + floor.reach),
      D = P(lo, Y, a.front + floor.reach);
    quad4(out, 'trim', D, C, B, A, color.ground);
    const v = a.front + floor.reach;
    quad4(out, 'trim', P(lo, Y - 0.43, v), P(hi, H - 0.43, v), C, D, color.ground);
    if (tier > 1)
      quad4(
        out,
        'trim',
        P(lo, Y - 0.034, v + 0.004),
        P(hi, H - 0.034, v + 0.004),
        P(hi, H + 0.008, v + 0.004),
        P(lo, Y + 0.008, v + 0.004),
        color.cream,
      );
  }
  for (const u of [a.lo, a.hi]) {
    const y0 = y(u),
      v = a.front + floor.reach;
    const pts = [P(u, y0, a.back), P(u, y0, v), P(u, y0 - 0.43, v), P(u, y0 - 0.43, a.back)];
    quad4(out, 'trim', ...(u === a.lo ? pts.toReversed() : pts), color.ground);
  }
}

function mosaic(out, f, m, y, r, tier, i) {
  const n = [6, 10, 14, 20][tier],
    finish = 1.0,
    d = 0.07;
  const arc = (r, y) => roundArch(r, n).map(([x, h]) => [m + x, y + h * finish]);
  const backArc = arc(r + 0.294, y + 0.013);
  const face = [[m - r - 0.294, y - 0.946], [m + r + 0.294, y - 0.946], ...backArc.toReversed()];
  fan(
    out,
    'shell',
    face.map((q) => f.P(...q, 0)),
    color.warm,
  );
  fan(
    out,
    'shell',
    face.toReversed().map((q) => f.P(...q, -0.75)),
    color.warm,
  );
  for (const [j, p] of backArc.slice(0, -1).entries()) {
    const q = backArc[j + 1];
    quad4(out, 'trim', f.P(...p, -0.75), f.P(...q, -0.75), f.P(...q, 0), f.P(...p, 0), color.cream);
  }
  const r0 = arc(r, y),
    r1 = arc(r + 0.235, y);
  fan(
    out,
    'mosaic',
    [[m - r, y - 0.803], [m + r, y - 0.803], ...r0.toReversed()].map((q) => f.P(...q, d)),
    color.gold,
  );
  for (const [j, p] of r0.slice(0, -1).entries()) {
    quad4(
      out,
      'trim',
      f.P(...p, d + 0.023),
      f.P(...r0[j + 1], d + 0.023),
      f.P(...r1[j + 1], d + 0.023),
      f.P(...r1[j], d + 0.023),
      color.post,
    );
  }
  if (tier === 0) return;
  for (const x of [m - r, m + r])
    panel(out, 'trim', f, x - 0.115, y - 0.841, 0.234, 0.845, 0.086, color.cream);
  const drape = i === 1 ? rgb('526784') : rgb('866550'),
    hand = rgb('af866a'),
    outline = rgb('6d5745');
  const figure = [
    [m - 0.694, y - 0.68],
    [m + 0.573, y - 0.68],
    [m + 0.478, y - 0.09],
    [m + 0.311, y + 0.123],
    [m + 0.27, y + 0.562],
    [m - 0.03, y + 0.69],
    [m - 0.389, y + 0.485],
    [m - 0.358, y + 0.211],
    [m - 0.671, y - 0.09],
  ];
  fan(
    out,
    'mosaic',
    figure.map((q) => f.P(...q, d + 0.012)),
    drape,
  );
  const hair = [
    [m - 0.213, y + 0.61],
    [m + 0.341, y + 0.61],
    [m + 0.327, y + 0.987],
    [m + 0.122, y + 1.103],
    [m - 0.181, y + 0.906],
  ];
  fan(
    out,
    'mosaic',
    hair.map((q) => f.P(...q, d + 0.017)),
    outline,
  );
  const portrait = [
    [m - 0.116, y + 0.652],
    [m + 0.227, y + 0.641],
    [m + 0.185, y + 0.939],
    [m + 0.003, y + 1.019],
    [m - 0.144, y + 0.895],
  ];
  fan(
    out,
    'mosaic',
    portrait.map((q) => f.P(...q, d + 0.022)),
    hand,
  );
  if (tier > 1) {
    for (const [k, c] of [rgb('76878f'), rgb('615247'), rgb('bd7460')].entries()) {
      const x = m - 0.42 + k * 0.225;
      const patch = [
        [x - 0.08, y - 0.642],
        [x + 0.12, y - 0.642],
        [x + 0.27, y + 0.058],
        [x + 0.142, y + 0.171],
      ];
      fan(
        out,
        'mosaic',
        patch.map((q) => f.P(...q, d + 0.026)),
        c,
      );
    }
    const emblem = i === 1 ? rgb('aa8552') : rgb('b6a079');
    for (const x of [m + 0.228, m + 0.302, m + 0.366])
      panel(out, 'mosaic', f, x, y - 0.263, 0.044, 0.394, d + 0.029, emblem);
  }
}
const letters = {
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  E: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0.52, 0.81, 0.52],
  ],
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.24, 0.435, 0.76, 0.435],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 0.81, 1],
    [0.81, 1, 1, 0.78],
    [1, 0.78, 0.81, 0.56],
    [0.81, 0.56, 0, 0.56],
    [0.41, 0.56, 1, 0],
  ],
  O: [
    [0.19, 0, 0.81, 0],
    [0.81, 0, 1, 0.2],
    [1, 0.2, 1, 0.8],
    [1, 0.8, 0.81, 1],
    [0.81, 1, 0.19, 1],
    [0.19, 1, 0, 0.8],
    [0, 0.8, 0, 0.2],
    [0, 0.2, 0.19, 0],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.45],
    [0.5, 0.45, 1, 1],
    [1, 1, 1, 0],
  ],
  S: [
    [1, 0.946, 0.708, 1],
    [0.708, 1, 0.22, 1],
    [0.22, 1, 0, 0.71],
    [0, 0.71, 0.24, 0.55],
    [0.24, 0.55, 0.77, 0.448],
    [0.77, 0.448, 1, 0.226],
    [1, 0.226, 0.791, 0],
    [0.791, 0, 0.19, 0],
    [0.19, 0, 0, 0.115],
  ],
  Y: [
    [0, 1, 0.5, 0.57],
    [1, 1, 0.5, 0.57],
    [0.5, 0.57, 0.5, 0],
  ],
};
function inscription(out, f, y) {
  const label = 'TEATRO TOMAS TERRY',
    w = 0.395,
    h = 0.401,
    m = f.length / 2 - (label.length * w * 1.22) / 2;
  for (const [i, k] of [...label].entries()) {
    for (const [a, b, c, d] of letters[k] ?? []) {
      const x = m + w * (i * 1.22 + a),
        z = m + w * (i * 1.22 + c),
        t = y + b * h,
        s = y + d * h;
      const l = Math.hypot(z - x, s - t),
        a0 = ((t - s) / l) * 0.023,
        b0 = ((z - x) / l) * 0.023;
      quad4(
        out,
        'wood',
        f.P(x - a0, t - b0, 0.057),
        f.P(z - a0, s - b0, 0.057),
        f.P(z + a0, s + b0, 0.057),
        f.P(x + a0, t + b0, 0.057),
        color.rose,
      );
    }
  }
}
function attic(out, tier) {
  const a = shape.arcade,
    f = F([a.lo, a.front], [a.hi, a.front]);
  const y = a.eave,
    r = shape.attic.half,
    top = shape.attic.y;
  if (tier > 1) inscription(out, f, a.eave - 0.914);
  for (const [i, u] of shape.attic.centers.entries()) {
    const m = u - a.lo;
    const back = rect(u - r - 0.301, u + r + 0.301, a.front - 0.745, a.front + 0.009);
    prism(out, 'shell', back, y - 0.035, top - 0.17, color.warm, {
      topSlot: 'trim',
      topColor: color.cream,
    });
    mosaic(out, f, m, top, r, tier, i);
  }
  if (tier > 0)
    for (const u of [a.lo + 0.18, ...shape.attic.finials, a.hi - 0.16]) {
      const m = u - a.lo,
        up = shape.attic.finials.includes(u) ? top + 0.55 : y + 0.64;
      fbox(out, 'trim', f, m - 0.291, m + 0.298, y - 0.026, up, -0.292, 0.285, color.post);
      const flat = [
        [m - 0.279, up],
        [m + 0.287, up],
        [m + 0.122, up + 0.461],
        [m - 0.091, up + 0.52],
      ];
      fan(
        out,
        'trim',
        flat.map((p) => f.P(...p, 0.214)),
        color.cream,
      );
    }
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  body(out, tier);
  piazza(out, tier);
  attic(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
