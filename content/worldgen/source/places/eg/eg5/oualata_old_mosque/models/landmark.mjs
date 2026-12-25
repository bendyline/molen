import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.98 },
  earthenBase: { slot: 'foundation', graph: 'earth_adobe', roughness: 0.99 },
  clayTrim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'earth_rammed', roughness: 0.98 },
  boards: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
  poles: { slot: 'trim', graph: 'wood_log', roughness: 0.97 },
};

const { axis, front, shape } = site;
const { hall, tower } = shape;
// The walls go this far below their own ground line, so that they still reach the
// ground where the terrain falls away more steeply than the surveyed grade.
const FOOTING = 2.45;
const clay = rgb('a45737');
const blush = rgb('b66c48');
const dark = rgb('765139');
const shadedClay = rgb('66402a');
const roofClay = rgb('b09a7b');
const timber = rgb('805037');
const worn = rgb('965236');
const tint = (c, t) => c.map((r) => Math.max(0, Math.min(1, r + t)));
const dot = ([x, z], [a, b]) => x * a + z * b;
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const rect = (u, v, a, b) =>
  outwardRing([X([u - a, v - b]), X([u + a, v - b]), X([u + a, v + b]), X([u - a, v + b])]);

function facePanel(out, material, F, lo, hi, y0, y1, top, depth, tone) {
  quad4(
    out,
    material,
    F.P(lo, y0, depth),
    F.P(hi, y1, depth),
    F.P(hi, top, depth),
    F.P(lo, top, depth),
    tone,
  );
}

function recess(out, F, a, b, low, top, depth, wood, tier) {
  const inside = -depth;
  const tone = wood ? timber : shadedClay;
  facePanel(out, wood ? 'boards' : 'plaster', F, a, b, low, low, top, inside, tone);
  quad4(
    out,
    'clayTrim',
    F.P(a, low, 0),
    F.P(a, low, inside),
    F.P(a, top, inside),
    F.P(a, top, 0),
    worn,
  );
  quad4(
    out,
    'clayTrim',
    F.P(b, low, inside),
    F.P(b, low, 0),
    F.P(b, top, 0),
    F.P(b, top, inside),
    worn,
  );
  quad4(
    out,
    'clayTrim',
    F.P(a, low, 0),
    F.P(b, low, 0),
    F.P(b, low, inside),
    F.P(a, low, inside),
    blush,
  );
  quad4(
    out,
    'clayTrim',
    F.P(b, top, 0),
    F.P(a, top, 0),
    F.P(a, top, inside),
    F.P(b, top, inside),
    dark,
  );
  if (wood && tier > 1) {
    for (let i = 1; i < 4; i++) {
      const x = a + ((b - a) * i) / 4;
      facePanel(
        out,
        'boards',
        F,
        x - 0.008,
        x + 0.007,
        low + 0.03,
        low + 0.03,
        top - 0.028,
        inside + 0.012,
        tint(timber, -0.085),
      );
    }
    for (const h of [0.31, 1.21]) {
      fbox(
        out,
        'boards',
        F,
        a + 0.033,
        b - 0.031,
        low + h,
        low + h + 0.063,
        inside - 0.005,
        inside + 0.038,
        tint(timber, -0.031),
      );
    }
  }
}

function hallWalls(out, tier) {
  const ring = outwardRing(hall.outline.map(X));
  const ground = (F, u) => {
    const [x, , z] = F.P(u, 0, 0);
    return hall.grade.base + dot([x, z], front) * hall.grade.v;
  };
  const roof = hall.roof;
  for (const [i, point] of ring.entries()) {
    const F = wallFace(point, ring[(i + 1) % ring.length]);
    const publicFace = F.length > 18 && dot(F.normal, front) > 0.97;
    const apertures = publicFace
      ? [...hall.doors, ...hall.windows].sort((a, b) => a.at - b.at)
      : [];
    const tone = tint(clay, (((i * 7) % 9) - 4) * 0.013);
    const segment = (a, b) => {
      const g0 = ground(F, a),
        g1 = ground(F, b);
      facePanel(
        out,
        'earthenBase',
        F,
        a,
        b,
        g0 - FOOTING,
        g1 - FOOTING,
        Math.max(g0, g1) + 0.24,
        -0.006,
        tint(worn, -0.021),
      );
      facePanel(out, 'plaster', F, a, b, g0 + 0.08, g1 + 0.08, roof, 0, tone);
      if (tier > 1 && b - a > 1.1) {
        for (let j = 0; j < Math.floor((b - a) / 0.74); j++) {
          const u = a + 0.228 + j * 0.74;
          const y = ground(F, u) + 0.12 + ((j * 29 + i * 13) % 9) * 0.059;
          const r = Math.min(b - 0.045, u + 0.2 + ((i + j) % 4) * 0.035);
          facePanel(
            out,
            'earthenBase',
            F,
            u,
            r,
            y,
            y + 0.021,
            y + 0.072,
            0.008,
            tint(worn, ((j % 5) - 2) * 0.018),
          );
        }
      }
    };
    let cursor = 0;
    for (const { at, w, y, h, wood } of apertures) {
      const u = F.length * at,
        a = u - w / 2,
        b = u + w / 2;
      const groundY = ground(F, u);
      const low = groundY + y,
        top = low + h;
      segment(cursor, a);
      facePanel(out, 'plaster', F, a, b, top, top, roof, 0, tone);
      // Below an opening the wall is the same as beside it: a worn foot, then plaster.
      const g0 = ground(F, a),
        g1 = ground(F, b),
        foot = Math.min(low, Math.max(g0, g1) + 0.24);
      facePanel(
        out,
        'earthenBase',
        F,
        a,
        b,
        g0 - FOOTING,
        g1 - FOOTING,
        foot,
        -0.006,
        tint(worn, -0.021),
      );
      if (low > foot) facePanel(out, 'plaster', F, a, b, g0 + 0.08, g1 + 0.08, low, 0, tone);
      recess(out, F, a, b, low, top, wood ? 0.31 : 0.26, wood, tier);
      cursor = b;
    }
    segment(cursor, F.length);
    if (tier > 0 && F.length > 5) {
      for (const a of publicFace ? [0.08, 0.194, 0.348, 0.497, 0.728, 0.91] : [0.36, 0.71]) {
        const u = a * F.length;
        fbox(out, 'poles', F, u - 0.079, u + 0.067, roof - 0.48, roof - 0.386, -0.03, 0.36, timber);
        if (tier > 2) {
          fbox(
            out,
            'clayTrim',
            F,
            u - 0.132,
            u + 0.125,
            roof - 0.508,
            roof - 0.351,
            -0.032,
            0.016,
            tint(tone, 0.066),
          );
          fbox(
            out,
            'poles',
            F,
            u + 0.014,
            u + 0.044,
            roof - 0.489,
            roof - 0.469,
            0.132,
            0.371,
            tint(timber, -0.081),
          );
        }
      }
    }
    if (tier > 1) {
      const widths = Math.max(1, Math.ceil(F.length / 3.6));
      for (let j = 0; j < widths; j++) {
        const a = (F.length * j) / widths,
          b = (F.length * (j + 1)) / widths;
        fbox(
          out,
          'plaster',
          F,
          a,
          b,
          roof - 0.068,
          roof + 0.065 + 0.042 * ((i * 3 + j) % 5),
          -0.12,
          0.014,
          tint(tone, 0.026 - (j % 3) * 0.021),
        );
      }
    }
  }
  extrude(out, 'plaster', ring, roof - 0.08, roof + 0.02, clay, {
    topSlot: 'roof',
    topColor: roofClay,
  });
}

function minaret(out, tier) {
  const {
    center: [u, v],
    half: r,
    height,
    base,
  } = tower;
  const at = (r) => rect(u, v, r, r);
  const body = at(r),
    shoulder = height - 2.36;
  const upper = at(r - 0.28);
  const courses = [
    { ring: body, start: base - 0.54, end: base + shoulder, upper: false },
    { ring: upper, start: base + shoulder - 0.06, end: base + height, upper: true },
  ];
  for (const { ring, start, end, upper } of courses) {
    const foot = upper ? start : base - FOOTING;
    for (const [i, p] of ring.entries()) {
      const F = wallFace(p, ring[(i + 1) % ring.length]);
      const tone = tint(clay, (((i * 7) % 9) - 4) * 0.015 + (upper ? 0.041 : 0.005));
      const publicFace = dot(F.normal, front) > 0.96;
      const openings =
        tier && publicFace
          ? upper
            ? [[0.77, 0.58, 0.45, 1.2, true]]
            : [[0.65, 0.65, 4.38, 1.12, true]]
          : [];
      let cursor = 0;
      for (const [f, w, h, rise, wood] of openings) {
        const center = F.length * f,
          a = center - w / 2,
          b = center + w / 2,
          y = start + h,
          top = y + rise;
        facePanel(out, 'plaster', F, cursor, a, foot, foot, end, 0, tone);
        facePanel(out, 'plaster', F, a, b, foot, foot, y, 0, tone);
        facePanel(out, 'plaster', F, a, b, top, top, end, 0, tone);
        recess(out, F, a, b, y, top, 0.213, wood, tier);
        cursor = b;
      }
      facePanel(out, 'plaster', F, cursor, F.length, foot, foot, end, 0, tone);
      if (tier > 1 && !upper) {
        for (const [f, h] of [
          [0.16, 4.94],
          [0.18, 6.4],
          [0.84, 6.28],
          [0.88, 4.86],
        ]) {
          const x = F.length * f,
            y = start + h;
          facePanel(
            out,
            'clayTrim',
            F,
            x - 0.077,
            x + 0.088,
            y,
            y + 0.007,
            y + 0.101,
            0.004,
            tint(shadedClay, -0.034),
          );
        }
      }
    }
  }
  if (tier > 1) {
    // Two bare poles stand out of the walls, one on each side of the front.
    const F = wallFace(X([u - r, v + r]), X([u + r, v + r]));
    fbox(out, 'poles', F, 2 * r, 2 * r + 0.62, base + 5.9, base + 5.97, -0.62, -0.55, timber, {
      bottom: true,
    });
    fbox(out, 'poles', F, -0.42, 0.29, base + height - 0.62, base + height - 0.55, -0.7, -0.63, timber, {
      bottom: true,
    });
  }
  extrude(
    out,
    'clayTrim',
    at(r + 0.085),
    base + shoulder - 0.35,
    base + shoulder - 0.18,
    tint(worn, 0.028),
  );
  extrude(out, 'clayTrim', at(r + 0.228), base + shoulder - 0.18, base + shoulder + 0.016, blush);
  extrude(out, 'plaster', at(r + 0.131), base + shoulder + 0.014, base + shoulder + 0.13, clay);
  extrude(out, 'plaster', upper, base + height - 0.51, base + height - 0.19, clay, {
    topSlot: 'roof',
    topColor: shadeForRoof,
  });
  const inner = at(r - 0.53);
  extrude(out, 'clayTrim', upper, base + height - 0.23, base + height + 0.022, blush, {
    holes: [inner],
    topSlot: 'clayTrim',
  });
  for (const du of [-1, 1])
    for (const dv of [-1, 1]) {
      const x = u + (r - 0.45) * du,
        z = v + (r - 0.45) * dv;
      extrude(
        out,
        'plaster',
        rect(x, z, 0.187, 0.186),
        base + height - 0.11,
        base + height + 0.186,
        blush,
      );
      if (tier > 0) {
        const foot = rect(x, z, 0.181, 0.177);
        const cap = rect(x + 0.02 * du, z + 0.012 * dv, 0.048, 0.044);
        const low = base + height + 0.182,
          top = base + height + 0.447;
        const position = ([x, z], y) => [x, y, z];
        for (const [i, p] of foot.entries()) {
          const j = (i + 1) % foot.length;
          quad4(
            out,
            'clayTrim',
            position(p, low),
            position(foot[j], low),
            position(cap[j], top),
            position(cap[i], top),
            tint(blush, -0.018),
          );
        }
        extrude(out, 'clayTrim', cap, top - 0.005, top + 0.027, blush);
      }
    }
}
const shadeForRoof = tint(roofClay, -0.088);

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  hallWalls(out, tier);
  minaret(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
