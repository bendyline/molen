import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  bark: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.98 },
  edge: { slot: 'trim', graph: 'wood_shou_sugi_ban', roughness: 0.93 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.87 },
  red: { slot: 'trim', graph: 'wood_plain', roughness: 0.84 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  sand: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
};
const C = {
  bark: rgb('4e3e37'),
  edge: rgb('4a3026'),
  timber: rgb('735340'),
  red: rgb('bb583e'),
  darkRed: rgb('934b38'),
  stone: rgb('90918a'),
  pale: rgb('beb19c'),
  sand: rgb('cfbea0'),
};
const lerp = (a, b, t) => a + (b - a) * t;

function modelFrame(h) {
  const P = (u, v) => [
    h.center[0] + h.axis[0] * u + h.cross[0] * v,
    h.center[1] + h.axis[1] * u + h.cross[1] * v,
  ];
  const boxRing = (a, b, c, d) => [P(a, b), P(c, b), P(c, d), P(a, d)];
  return { P, boxRing };
}

function roof(out, h, frame, detail) {
  const { P } = frame;
  const [[a, b], [c, d]] = h.extent;
  const g = h.grade,
    mid = (c + d) / 2,
    asymmetric = h.kind === 'sanctuary';
  const overhang = h.kind === 'towerGate' ? 0.83 : h.kind === 'wash' ? 0.28 : 0.47;
  const ridgeV = asymmetric ? lerp(c, d, 0.35) : mid;
  const height = h.height - h.eave,
    span = b - a;
  const layers =
    detail === 0
      ? [
          [0, 0],
          [1, 1],
        ]
      : detail === 1
        ? [
            [0, 0],
            [0.43, 0.31],
            [1, 1],
          ]
        : [
            [0, 0],
            [0.23, 0.105],
            [0.52, 0.4],
            [0.76, 0.65],
            [1, 1],
          ];
  const rings = layers.map(([t, f]) => {
    const l = lerp(a - overhang, a + span * 0.122, t),
      r = lerp(b + overhang, b - span * 0.122, t);
    const inner = lerp(c - overhang, ridgeV - 0.075, t),
      outer = lerp(d + overhang * (asymmetric ? 1.55 : 1), ridgeV + 0.075, t);
    const lift = (1 - t) * (detail || h.kind === 'towerGate' ? Math.min(0.33, 0.052 * span) : 0),
      y = g + h.eave + f * height;
    return [
      [l, outer],
      [r, outer],
      [r, inner],
      [l, inner],
    ].map(([u, v]) => {
      const [x, z] = P(u, v);
      return [x, y + lift, z];
    });
  });
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4,
        r = rings[j - 1],
        s = rings[j];
      quad4(out, 'bark', r[i], r[n], s[n], s[i], C.bark);
    }
  }
  const ridge = rings.at(-1);
  quad4(out, 'edge', ...ridge, C.edge);
  if (!detail && h.kind !== 'towerGate') return;
  const eaves = rings[0];
  const thickness = h.kind === 'towerGate' ? 0.53 : 0.39;
  const underside = eaves.map(([x, y, z]) => [x, y - thickness, z]);
  quad4(out, 'edge', ...underside.slice().reverse(), C.edge);
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad4(out, 'edge', underside[i], underside[n], eaves[n], eaves[i], C.edge);
  }
}

function hall(out, h, detail) {
  const frame = modelFrame(h),
    { boxRing } = frame,
    [[a, b], [c, d]] = h.extent;
  const g = h.grade,
    red = ['towerGate', 'middleGate', 'sanctuary'].includes(h.kind),
    slot = red ? 'red' : 'timber';
  const color = red ? C.red : C.timber,
    floor = g + (h.kind === 'sanctuary' ? 0.3 : 0.15);
  const gate = h.kind === 'towerGate' || h.kind === 'middleGate';
  const open = gate || ['wash', 'bridgeHall', 'hosodono'].includes(h.kind);
  const cap = g + h.eave;
  roof(out, h, frame, detail);
  if (!open) {
    extrude(out, 'stone', h.ring, g - 0.7, floor, C.stone);
    extrude(
      out,
      h.kind === 'sanctuary' ? 'plaster' : 'timber',
      h.ring,
      floor,
      cap - 0.035,
      h.kind === 'sanctuary' ? C.pale : color,
    );
    if (detail >= 1) {
      const ring = outwardRing(h.ring);
      for (const [i, p] of ring.entries()) {
        const face = wallFace(p, ring[(i + 1) % ring.length]);
        const n = Math.max(2, Math.round(face.length / 2.25));
        for (let j = 1; j < n; j++) {
          const u = (j * face.length) / n,
            half = Math.min(0.115, face.length * 0.08);
          fbox(out, slot, face, u - half, u + half, floor, cap - 0.06, -0.012, 0.095, color);
        }
      }
      const u = (a + b) / 2;
      extrude(
        out,
        slot,
        boxRing(u - (b - a) * 0.22, d - 0.12, u + (b - a) * 0.22, d + 0.1),
        floor,
        cap - 0.16,
        red ? C.darkRed : C.edge,
      );
    }
    return;
  }
  const beamY = g + (h.kind === 'towerGate' ? 3.68 : h.eave * 0.82);
  if (h.kind === 'towerGate') {
    extrude(out, 'red', h.ring, beamY, cap + 0.09, C.darkRed);
    if (detail) {
      const upper = outwardRing(h.ring);
      for (const [i, p] of upper.entries()) {
        const face = wallFace(p, upper[(i + 1) % upper.length]);
        const n = Math.max(1, Math.round(face.length / 2.05));
        for (let j = 0; j < n; j++) {
          const u = (face.length * (j + 0.5)) / n;
          const w = Math.min(0.26, face.length / (n * 4));
          fbox(out, 'red', face, u - w, u + w, beamY + 0.17, cap - 0.47, -0.02, 0.32, C.red);
          fbox(
            out,
            'red',
            face,
            u - w * 1.25,
            u + w * 1.25,
            cap - 0.48,
            cap + 0.05,
            -0.02,
            0.57,
            C.red,
          );
          if (detail >= 2) {
            fbox(
              out,
              'stone',
              face,
              u - w * 0.39,
              u + w * 0.39,
              cap - 0.37,
              cap - 0.21,
              0.57,
              0.59,
              C.pale,
            );
          }
        }
      }
    }
    extrude(
      out,
      'timber',
      boxRing(a - 0.19, c - 0.19, b + 0.19, d + 0.19),
      beamY - 0.26,
      beamY,
      C.edge,
    );
  } else if (detail || gate || h.kind === 'hosodono') {
    extrude(out, slot, h.ring, beamY, cap - 0.035, color);
  }
  if (!gate) {
    extrude(out, 'stone', h.ring, g - 0.54, floor, C.stone);
  }
  const span = b - a,
    len = d - c;
  const sections = gate ? 3 : detail >= 2 ? 4 : 2;
  for (const v of [c + len * 0.12, d - len * 0.12]) {
    for (let i = 0; i <= sections; i++) {
      const u = lerp(a + span * 0.1, b - span * 0.1, i / sections);
      const w = gate ? span * 0.04 : Math.min(0.24, span * 0.05);
      extrude(out, slot, boxRing(u - w, v - w, u + w, v + w), floor - 0.13, beamY + 0.035, color, {
        top: false,
      });
      if (detail >= 2) {
        extrude(
          out,
          'stone',
          boxRing(u - w - 0.08, v - w - 0.08, u + w + 0.08, v + w + 0.08),
          floor - 0.16,
          floor + 0.15,
          C.stone,
        );
        extrude(
          out,
          slot,
          boxRing(u - w - 0.12, v - w - 0.12, u + w + 0.12, v + w + 0.12),
          beamY - 0.17,
          beamY + 0.045,
          color,
          { top: false },
        );
      }
    }
  }
  if (h.kind !== 'towerGate' || !detail) return;
  const gallery = outwardRing(boxRing(a - 0.19, c - 0.19, b + 0.19, d + 0.19));
  for (const [i, p] of gallery.entries()) {
    const face = wallFace(p, gallery[(i + 1) % gallery.length]);
    for (const height of [0.19, 0.91]) {
      fbox(
        out,
        'red',
        face,
        0,
        face.length,
        beamY + height,
        beamY + height + 0.1,
        0.02,
        0.125,
        C.red,
      );
    }
    if (detail >= 2) {
      const n = Math.max(1, Math.round(face.length / 0.93));
      for (let j = 1; j < n; j++) {
        const u = (j * face.length) / n;
        fbox(out, 'red', face, u - 0.056, u + 0.056, beamY + 0.15, beamY + 0.96, 0.04, 0.1, C.red);
      }
    }
  }
}

function footbridge(out, detail) {
  const {
    path: [a, b],
    width,
    deckHeights: [y0, y1],
    length,
  } = site.bridge;
  const x = (b[0] - a[0]) / length,
    z = (b[1] - a[1]) / length;
  const deckY = (t) => lerp(y0, y1, t) + 0.54 * 4 * t * (1 - t);
  const point = (t, h, w) => [
    lerp(a[0], b[0], t) - w * z,
    deckY(t) + h,
    lerp(a[1], b[1], t) + w * x,
  ];
  const w = width / 2,
    n = detail >= 2 ? 10 : 4;
  const rail = (t, u, side, low, high, half) => {
    const t0 = point(t, low, side - half),
      t1 = point(t, low, side + half);
    const u0 = point(u, low, side - half),
      u1 = point(u, low, side + half);
    const a = point(t, high, side - half),
      b = point(t, high, side + half);
    const c = point(u, high, side - half),
      d = point(u, high, side + half);
    quad4(out, 'red', t0, u0, c, a, C.red);
    quad4(out, 'red', u1, t1, b, d, C.red);
    quad4(out, 'red', b, a, c, d, C.red);
  };
  for (let j = 0; j < n; j++) {
    const t = j / n,
      u = (j + 1) / n;
    quad4(
      out,
      'timber',
      point(t, 0, w),
      point(u, 0, w),
      point(u, 0, -w),
      point(t, 0, -w),
      C.timber,
    );
    for (const s of [-1, 1]) {
      const side = w * s;
      quad4(
        out,
        'red',
        point(t, -0.26, side),
        point(u, -0.26, side),
        point(u, 0, side),
        point(t, 0, side),
        C.red,
      );
      if (detail) {
        rail(t, u, side, 0.71, 0.82, 0.082);
        rail(t, u, side, 0.29, 0.37, 0.053);
      } else {
        rail(t, u, side, 0.7, 0.82, 0.067);
      }
    }
  }
  for (let j = 0; j <= 4; j++) {
    for (const s of [-1, 1]) {
      const t = j / 4,
        side = w * s;
      const p = point(t, 0, side);
      lathe(
        out,
        'red',
        [p[0], p[2]],
        [
          [p[1] - 0.24, 0.085, 0.085],
          [p[1] + 0.93, 0.085, 0.085],
        ],
        4,
        C.red,
      );
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const h of site.halls) hall(out, h, detail);
  footbridge(out, detail);
  for (const cone of site.cones) {
    lathe(
      out,
      'sand',
      cone.center,
      [
        [cone.y, 0.81, 0.81],
        [cone.y + 1.19, 0, 0],
      ],
      detail >= 2 ? 16 : 8,
      C.sand,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
