import {
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  step: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
};
const tone = {
  plaster: rgb('e2d8d0'),
  marble: rgb('bbbfc3'),
  marbleEdge: rgb('a8a9ab'),
  tile: rgb('a16a50'),
  tileAlt: rgb('aa7055'),
  dark: rgb('373737'),
  wood: rgb('6b4327'),
  woodPanel: rgb('805634'),
  woodRebate: rgb('513623'),
  iron: rgb('4b4b49'),
  pane: rgb('282c2f'),
  step: rgb('b1a698'),
};
const [left, right, backRight, backLeft] = site.corners;
const front = wallFace(left, right);
const w = front.length;
const cx = w / 2;
const eave = 7.28;
const ridge = 8.85;
const threshold = 0.26;
const oculusY = 6.53;
const hole = 0.565;
const halo = 0.925;
const mix = (a, b, t) => a.map((p, i) => p + (b[i] - p) * t);

function plane(out, slot, f, x0, x1, lo, hi, color, depth = 0) {
  const { P } = f;
  quad4(out, slot, P(x0, lo, depth), P(x1, lo, depth), P(x1, hi, depth), P(x0, hi, depth), color);
}

function aperture(out, center, width, lo, hi, door, lod) {
  const x0 = center - width / 2;
  const x1 = center + width / 2;
  const rim = door ? 0.235 : 0.22;
  const depth = -0.25;
  const { P } = front;
  quad4(out, 'marble', P(x0, lo), P(x0, lo, depth), P(x0, hi, depth), P(x0, hi), tone.marbleEdge);
  quad4(out, 'marble', P(x1, lo), P(x1, hi), P(x1, hi, depth), P(x1, lo, depth), tone.marbleEdge);
  quad4(out, 'marble', P(x0, hi), P(x0, hi, depth), P(x1, hi, depth), P(x1, hi), tone.marbleEdge);
  quad4(out, 'marble', P(x0, lo, depth), P(x0, lo), P(x1, lo), P(x1, lo, depth), tone.marbleEdge);
  fbox(out, 'marble', front, x0 - rim, x0, lo, hi, 0, 0.075, tone.marble);
  fbox(out, 'marble', front, x1, x1 + rim, lo, hi, 0, 0.075, tone.marble);
  fbox(out, 'marble', front, x0 - rim - 0.07, x1 + rim + 0.07, hi, hi + rim, 0, 0.095, tone.marble);
  if (!door)
    fbox(
      out,
      'marble',
      front,
      x0 - rim - 0.04,
      x1 + rim + 0.04,
      lo - rim,
      lo,
      0,
      0.125,
      tone.marble,
    );
  plane(out, door ? 'wood' : 'iron', front, x0, x1, lo, hi, door ? tone.wood : tone.pane, depth);
  if (lod === 0) return;
  if (door) {
    const seam = 0.012;
    plane(out, 'wood', front, center - seam, center + seam, lo, hi, tone.dark, depth + 0.004);
    for (const side of [-1, 1]) {
      const u = center + (side * width) / 4;
      for (const [lower, upper] of [
        [lo + 0.13, lo + 0.43],
        [lo + 0.56, hi - 0.46],
        [hi - 0.34, hi - 0.13],
      ]) {
        if (lod > 1)
          fbox(
            out,
            'wood',
            front,
            u - 0.218,
            u + 0.218,
            lower,
            upper,
            depth,
            depth + 0.035,
            tone.woodRebate,
          );
        plane(
          out,
          'wood',
          front,
          u - 0.177,
          u + 0.177,
          lower + 0.036,
          upper - 0.036,
          tone.woodPanel,
          depth + 0.04,
        );
      }
    }
    if (lod > 1)
      fbox(
        out,
        'iron',
        front,
        center + 0.08,
        center + 0.13,
        lo + 1.02,
        lo + 1.1,
        depth,
        depth + 0.077,
        tone.iron,
      );
    return;
  }
  const pitch = lod < 2 ? 0.23 : 0.17;
  const paneInset = 0.012;
  const height = hi - lo - 2 * paneInset;
  const span = width - 2 * paneInset;
  for (const sign of [-1, 1]) {
    const X = (s) => (sign > 0 ? x0 + s : x1 - s) + sign * paneInset;
    for (let intercept = -height + pitch; intercept < span; intercept += pitch) {
      const a = Math.max(0, intercept),
        b = Math.min(span, intercept + height);
      if (b - a < 0.04) continue;
      const lower = lo + paneInset + a - intercept;
      const upper = lo + paneInset + b - intercept;
      const depth = -0.124;
      const half = 0.013;
      const q = [
        P(X(a) - half, lower, depth),
        P(X(a) + half, lower, depth),
        P(X(b) + half, upper, depth),
        P(X(b) - half, upper, depth),
      ];
      quad4(out, 'iron', ...q, tone.iron);
    }
  }
}

function circularOpening(out, lod) {
  const count = [12, 16, 24, 40][lod];
  const boxRadius = 1.06;
  const { P } = front;
  const ring = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + Math.PI / 4;
    return [Math.cos(a), Math.sin(a)];
  });
  const point = ([x, y], r, d) => P(cx + x * r, oculusY + y * r, d);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % count];
    const outer = (p) => point(p, boxRadius / Math.max(...p.map(Math.abs)), 0);
    quad4(out, 'plaster', point(a, hole, 0), outer(a), outer(b), point(b, hole, 0), tone.plaster);
    quad4(
      out,
      'marble',
      point(a, hole, 0.081),
      point(a, halo, 0.081),
      point(b, halo, 0.081),
      point(b, hole, 0.081),
      tone.marble,
    );
    quad4(
      out,
      'marble',
      point(a, hole, 0.081),
      point(b, hole, 0.081),
      point(b, hole, -0.255),
      point(a, hole, -0.255),
      tone.marbleEdge,
    );
    quad4(
      out,
      'marble',
      point(a, halo, 0),
      point(b, halo, 0),
      point(b, halo, 0.081),
      point(a, halo, 0.081),
      tone.marbleEdge,
    );
    tri(
      out,
      'iron',
      P(cx, oculusY, -0.255),
      point(a, hole, -0.255),
      point(b, hole, -0.255),
      tone.pane,
    );
  }
  if (lod === 0) return;
  const grid = lod < 2 ? [0] : [-0.091, 0.092];
  for (const shift of grid) {
    const edge = Math.sqrt(hole * hole - shift * shift) - 0.015;
    fbox(
      out,
      'marble',
      front,
      cx + shift - 0.018,
      cx + shift + 0.018,
      oculusY - edge,
      oculusY + edge,
      -0.232,
      -0.184,
      tone.marbleEdge,
    );
    fbox(
      out,
      'marble',
      front,
      cx - edge,
      cx + edge,
      oculusY + shift - 0.018,
      oculusY + shift + 0.018,
      -0.232,
      -0.171,
      tone.marbleEdge,
    );
  }
}

function mainFront(out, lod) {
  const side = 1.53;
  const room = [
    { u: side, width: 1.01, lo: 1.26, hi: 2.27 },
    { u: cx, width: 1.11, lo: threshold, hi: 2.69, door: true },
    { u: w - side, width: 1.01, lo: 1.26, hi: 2.27 },
  ];
  const band = 3.2;
  let cursor = 0;
  for (const { u, width, lo, hi, door } of room) {
    const x0 = u - width / 2,
      x1 = u + width / 2;
    plane(out, 'plaster', front, cursor, x0, site.base, band, tone.plaster);
    plane(out, 'plaster', front, x0, x1, site.base, lo, tone.plaster);
    plane(out, 'plaster', front, x0, x1, hi, band, tone.plaster);
    aperture(out, u, width, lo, hi, door, lod);
    cursor = x1;
  }
  plane(out, 'plaster', front, cursor, w, site.base, band, tone.plaster);
  const box = 1.06;
  // The plaster returns into the gable triangle just above the round opening.
  const gableY = (u) => eave + (ridge - eave) * (1 - Math.abs(u - cx) / cx);
  for (const [a, b] of [
    [0, cx - box],
    [cx + box, w],
  ]) {
    quad4(
      out,
      'plaster',
      front.P(a, band),
      front.P(b, band),
      front.P(b, gableY(b)),
      front.P(a, gableY(a)),
      tone.plaster,
    );
  }
  plane(out, 'plaster', front, cx - box, cx + box, band, oculusY - box, tone.plaster);
  fan(
    out,
    'plaster',
    [
      front.P(cx - box, oculusY + box),
      front.P(cx + box, oculusY + box),
      front.P(cx + box, gableY(cx + box)),
      front.P(cx, ridge),
      front.P(cx - box, gableY(cx - box)),
    ],
    tone.plaster,
  );
  circularOpening(out, lod);
  if (lod > 0)
    for (const s of [-1, 1]) {
      const u = cx + s * 1.69;
      quad4(
        out,
        'iron',
        front.P(u - 0.095, 6.48, 0.012),
        front.P(u + 0.013, 6.48, 0.012),
        front.P(u + 0.111, 6.92, 0.012),
        front.P(u + 0.003, 6.92, 0.012),
        tone.iron,
      );
    }
  fbox(
    out,
    'step',
    front,
    cx - 0.79,
    cx + 0.79,
    threshold - 0.49,
    threshold,
    -0.25,
    0.51,
    tone.step,
  );
}

function roof(out, lod) {
  const corners = [left, right, backRight, backLeft].map((p) => p.map((v) => v * 1.045));
  const [a, b, c, d] = corners;
  const up = (p, y) => [p[0], y, p[1]];
  const ridgeFront = mix(a, b, 0.5);
  const ridgeRear = mix(c, d, 0.5);
  const top = (y) => y + 0.14;
  const eaveBoard = 0.115;
  const planeUp = (a, b, c, d, color) => {
    const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (area > 0) [b, d] = [d, b];
    tri(out, 'roof', a, b, c, color);
    tri(out, 'roof', a, c, d, color);
  };
  for (const [start, end] of [
    [a, d],
    [c, b],
  ]) {
    const reverse = start === c;
    const innerStart = reverse ? ridgeRear : ridgeFront;
    const innerEnd = reverse ? ridgeFront : ridgeRear;
    const strips = [1, 4, 10, 16][lod];
    for (let i = 0; i < strips; i++) {
      const s = i / strips,
        t = (i + 1) / strips;
      const from = mix(start, innerStart, s),
        to = mix(end, innerEnd, s);
      const nextFrom = mix(start, innerStart, t),
        nextTo = mix(end, innerEnd, t);
      const y = top(eave + (ridge - eave) * s),
        nextY = top(eave + (ridge - eave) * t);
      planeUp(
        up(from, y),
        up(to, y),
        up(nextTo, nextY),
        up(nextFrom, nextY),
        i % 4 === 1 ? tone.tileAlt : tone.tile,
      );
    }
    quad4(
      out,
      'wood',
      up(end, eave - eaveBoard),
      up(start, eave - eaveBoard),
      up(start, top(eave)),
      up(end, top(eave)),
      tone.woodRebate,
    );
    quad4(
      out,
      'wood',
      up(innerEnd, ridge - 0.1),
      up(innerStart, ridge - 0.1),
      up(start, eave - eaveBoard),
      up(end, eave - eaveBoard),
      tone.woodRebate,
    );
  }
  for (const [start, mid, end] of [
    [a, ridgeFront, b],
    [c, ridgeRear, d],
  ]) {
    quad4(
      out,
      'roof',
      up(start, eave - eaveBoard),
      up(mid, ridge - 0.1),
      up(mid, top(ridge)),
      up(start, top(eave)),
      tone.tileAlt,
    );
    quad4(
      out,
      'roof',
      up(mid, ridge - 0.1),
      up(end, eave - eaveBoard),
      up(end, top(eave)),
      up(mid, top(ridge)),
      tone.tileAlt,
    );
  }
}

function build(out, lod) {
  mainFront(out, lod);
  for (const f of [
    wallFace(right, backRight),
    wallFace(backRight, backLeft),
    wallFace(backLeft, left),
  ]) {
    plane(out, 'plaster', f, 0, f.length, site.base, eave, tone.plaster);
  }
  const rear = wallFace(backRight, backLeft);
  tri(
    out,
    'plaster',
    rear.P(0, eave),
    rear.P(rear.length, eave),
    rear.P(rear.length / 2, ridge),
    tone.plaster,
  );
  roof(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
