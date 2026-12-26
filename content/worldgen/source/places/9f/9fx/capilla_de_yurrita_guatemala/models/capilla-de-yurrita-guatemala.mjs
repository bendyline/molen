/**
 * Capilla de Yurrita: coral red walls, a tall square tower with round corner turrets and a long
 * openwork spire on the street corner, a curved gable over a deep arched portal, a bell turret
 * beside it, a domed chapel behind the tower and a striped tower over the choir.
 * +Z faces Ruta 6; the tower stands at the viewer's left. y 0 is the ground at the front.
 * Heights and places are read from an open photograph taken from a roof opposite; scale: the
 * tower is 3.4 m wide.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.9, metallic: 0 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark openings',
    roughness: 0.4,
    metallic: 0,
  },
};
const LAYERS = ['base', 'wall', 'roof', 'glass', 'trim'];
const red = rgb('ca6250'),
  redSide = rgb('c25b4a'),
  stone = rgb('a59b88'),
  stoneShade = rgb('8c8271'),
  lace = rgb('b8b2a6'),
  white = rgb('e8e3d8'),
  grey = rgb('8d897f'),
  darkGrey = rgb('5d5a55'),
  black = rgb('474543'),
  spireDark = rgb('55524e'),
  dome = rgb('b9b5ac'),
  flat = rgb('8f8a82'),
  dark = rgb('2b2c2f'),
  leaded = rgb('46525a');

const FOOT = -2.2;
const T = { x0: -6.3, x1: -2.9, z0: 2.4, z1: 5.75 };
const TOP = 21.7;
const lerp = (a, b, t) => a + (b - a) * t;

function make(out, detail) {
  const fine = detail === 2;
  const box = (slot, x0, y0, z0, x1, y1, z1, color, bottom = false) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
  /** Tooth or console on a wall: front, both ends and the lower side. */
  const lug = (slot, F, u0, u1, y0, y1, d, color) => {
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
    quad4(out, slot, F.P(u0, y0, 0), F.P(u0, y0, d), F.P(u0, y1, d), F.P(u0, y1, 0), color);
    quad4(out, slot, F.P(u1, y0, d), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, d), color);
    quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
  };
  /** Upright post between two rails: four sides only. */
  const post4 = (F, u0, u1, y0, y1, d0, d1, color) => {
    quad4(out, 'trim', F.P(u0, y0, d1), F.P(u1, y0, d1), F.P(u1, y1, d1), F.P(u0, y1, d1), color);
    quad4(out, 'trim', F.P(u1, y0, d0), F.P(u0, y0, d0), F.P(u0, y1, d0), F.P(u1, y1, d0), color);
    quad4(out, 'trim', F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
    quad4(out, 'trim', F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  };
  /** String course: a real ledge near by, a flat band at the middle level. */
  const ledge = (F, u0, u1, y0, y1, d, color) => {
    if (fine) {
      lug('trim', F, u0, u1, y0, y1, d, color);
      quad4(out, 'trim', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
    } else panel('trim', F, u0, u1, y0, y1, d * 0.5, color);
  };
  const panel = (slot, F, u0, u1, y0, y1, d, color) =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  const shape = (slot, F, pts, d, color) =>
    fan(
      out,
      slot,
      pts.map(([u, y]) => F.P(u, y, d)),
      color,
    );
  const circle = (u, y, r, n) =>
    Array.from({ length: n }, (_, k) => [u + r * Math.cos((k * 2 * Math.PI) / n), y + r * Math.sin((k * 2 * Math.PI) / n)]);
  const ringBand = (slot, F, u, y, r0, r1, d, color, n) => {
    const a = circle(u, y, r0, n),
      b = circle(u, y, r1, n);
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      quad4(out, slot, F.P(...a[k], d), F.P(...b[k], d), F.P(...b[j], d), F.P(...a[j], d), color);
      if (fine) quad4(out, slot, F.P(...b[k], d), F.P(...b[k], 0), F.P(...b[j], 0), F.P(...b[j], d), color);
    }
  };
  /** Dark corner strips with white joints up a wall edge. */
  const quoins = (F, u, width, y0, y1) => {
    if (detail === 0) return;
    panel('base', F, u, u + width, y0, y1, 0.04, black);
    if (!fine) return;
    const n = Math.round((y1 - y0) / 0.62);
    for (let k = 1; k < n; k++) {
      const y = lerp(y0, y1, k / n);
      panel('trim', F, u, u + width, y - 0.035, y + 0.035, 0.06, white);
      const m = u + width / 2;
      if (k % 2) panel('trim', F, m - 0.035, m + 0.035, y, y + (y1 - y0) / n, 0.07, white);
    }
  };
  /** Outline of a plain pointed opening, from its sill. */
  const pointed = (u, y, w, h) => [
    [u - w / 2, y],
    [u + w / 2, y],
    [u + w / 2, y + h - w * 0.8],
    [u + w * 0.3, y + h - w * 0.3],
    [u, y + h],
    [u - w * 0.3, y + h - w * 0.3],
    [u - w / 2, y + h - w * 0.8],
  ];
  const windowAt = (F, u, y, w, h, options = {}) => {
    if (detail === 0) {
      panel('glass', F, u - w / 2, u + w / 2, y, y + h * 0.92, 0.05, dark);
      return;
    }
    if (detail === 1) {
      shape('trim', F, pointed(u, y - 0.15, w + 0.32, h + 0.35), 0.06, options.frame ?? white);
      shape('glass', F, pointed(u, y, w, h), 0.09, options.glass ?? leaded);
      return;
    }
    // Glass, a raised surround with its outer edge, sill and tracery bars.
    const { glass = leaded, frame = white, frameWidth: fw = 0.16, frameDepth: fd = 0.14, sill = true, mullions = 0 } = options;
    const ring = pointed(u, y, w, h);
    const wide = pointed(u, y, w + 2 * fw, h + fw * 1.2);
    shape('glass', F, ring, 0.04, glass);
    for (let i = 1; i + 1 <= ring.length; i++) {
      const j = (i + 1) % ring.length;
      quad4(out, 'trim', F.P(...ring[j], fd), F.P(...ring[i], fd), F.P(...wide[i], fd), F.P(...wide[j], fd), frame);
      quad4(out, 'trim', F.P(...wide[j], fd), F.P(...wide[i], fd), F.P(...wide[i], 0), F.P(...wide[j], 0), frame);
    }
    if (sill) ledge(F, u - w / 2 - fw, u + w / 2 + fw, y - 0.18, y, fd + 0.08, frame);
    for (let k = 1; k <= mullions; k++) panel('trim', F, u - w / 2 + (w * k) / (mullions + 1) - 0.04, u - w / 2 + (w * k) / (mullions + 1) + 0.04, y, y + h * 0.75, 0.08, frame);
  };
  /** Two pointed lights under one hood, with a quatrefoil. */
  const pair = (F, u, y, w, h, hood = white) => {
    if (detail === 0) return windowAt(F, u, y, w, h);
    if (detail === 1) {
      shape('trim', F, pointed(u, y, w + 0.3, h + 0.15), 0.07, hood);
      for (const s of [-1, 1]) shape('glass', F, pointed(u + s * w * 0.235, y + 0.05, w * 0.36, h * 0.66), 0.1, dark);
      return;
    }
    opening(out, F, u, y, w, h, { head: 'pointed', glass: white, frame: hood, frameWidth: 0.2, frameDepth: 0.16, rise: w * 0.62 });
    for (const s of [-1, 1]) {
      const c = u + s * w * 0.235;
      opening(out, F, c, y + 0.05, w * 0.36, h * 0.66, { head: 'pointed', glass: dark, frameWidth: 0, d: 0.07 });
    }
    if (fine) shape('glass', F, circle(u, y + h * 0.77, w * 0.12, 8), 0.07, dark);
  };
  /** Rectangular balcony with a pierced parapet. */
  const balcony = (F, u0, u1, y, reach, color = grey) => {
    if (!fine) {
      fbox(out, 'trim', F, u0, u1, y - 0.2, y + 0.85, 0, reach, color, { bottom: true });
      return;
    }
    fbox(out, 'trim', F, u0, u1, y - 0.22, y, 0, reach, color, { bottom: true });
    const tapered = [
      F.P(u0 + 0.15, y - 0.55, 0),
      F.P(u1 - 0.15, y - 0.55, 0),
      F.P(u1, y - 0.22, reach),
      F.P(u0, y - 0.22, reach),
    ];
    quad4(out, 'trim', ...tapered, color);
    tri(out, 'trim', F.P(u0, y - 0.22, 0), F.P(u0 + 0.15, y - 0.55, 0), F.P(u0, y - 0.22, reach), color);
    tri(out, 'trim', F.P(u1 - 0.15, y - 0.55, 0), F.P(u1, y - 0.22, 0), F.P(u1, y - 0.22, reach), color);
    const rail = (a, b, along) => {
      const piece = (p, q, y0, y1) =>
        along
          ? fbox(out, 'trim', F, p, q, y0, y1, reach - 0.12, reach, color, { bottom: true })
          : fbox(out, 'trim', F, a, a + 0.12, y0, y1, p, q, color, { bottom: true });
      const [s, e] = along ? [a, b] : [0, reach - 0.12];
      piece(s, e, y + 0.82, y + 0.95);
      const stem = (p, q, y0, y1) => (along ? post4(F, p, q, y0, y1, reach - 0.12, reach, color) : post4(F, a, a + 0.12, y0, y1, p, q, color));
      const n = Math.max(2, Math.round((e - s) / 0.27));
      for (let k = 0; k <= n; k++) {
        const c = lerp(s + 0.05, e - 0.05, k / n);
        stem(c - 0.05, c + 0.05, y, y + 0.82);
      }
    };
    rail(u0, u1, true);
    rail(u0, u0, false);
    rail(u1 - 0.12, u1, false);
    if (fine)
      for (const u of [u0 + 0.06, u1 - 0.06]) lathe(out, 'trim', [F.P(u, 0, reach - 0.06)[0], F.P(u, 0, reach - 0.06)[2]], [[y + 0.95, 0.09, 0.09], [y + 1.3, 0, 0]], 4, color);
  };
  /** Round turret with a stone cup below and a lace parapet. */
  const cup = (cx, cz, y, r, drop, color, turn = 0) => {
    const n = fine ? 9 : 5;
    lathe(
      out,
      'trim',
      [cx, cz],
      [
        [y - drop, 0.12, 0.12],
        [y - drop * 0.55, r * 0.48, r * 0.48],
        [y - 0.15, r * 0.92, r * 0.92],
        [y, r, r],
      ],
      n,
      color,
      { capTop: true, capBottom: true, rotation: turn },
    );
    const wall = fine ? 0.12 : 0;
    if (fine) {
      lathe(out, 'trim', [cx, cz], [[y + 0.72, r - wall, r - wall], [y + 0.72, r, r], [y + 0.9, r, r], [y + 0.9, r - wall, r - wall], [y + 0.72, r - wall, r - wall]], n, color, { capTop: false, rotation: turn });
      for (let k = 0; k < n; k++) {
        const a = turn + ((k + 0.5) * 2 * Math.PI) / n;
        const [px, pz] = [cx + (r - 0.1) * Math.cos(a), cz + (r - 0.1) * Math.sin(a)];
        post4(facade([px, pz], [1, 0]), -0.06, 0.06, y, y + 0.75, -0.06, 0.06, color);
      }
    } else lathe(out, 'trim', [cx, cz], [[y, r, r], [y + 0.85, r, r]], n, color, { rotation: turn });
  };
  const cross = (x, y, z, h, color) => {
    box('trim', x - 0.08, y, z - 0.07, x + 0.08, y + h, z + 0.07, color);
    box('trim', x - h * 0.3, y + h * 0.58, z - 0.07, x + h * 0.3, y + h * 0.58 + 0.16, z + 0.07, color, true);
  };
  /** Corner points of an octagon and its eight faces as facades with their length. */
  const octagon = (x, z, r, turn) => {
    const pts = Array.from({ length: 8 }, (_, k) => [x + r * Math.cos(turn + (k * Math.PI) / 4), z + r * Math.sin(turn + (k * Math.PI) / 4)]);
    const ring = pts.slice().reverse();
    const faces = ring.map((a, k) => {
      const b = ring[(k + 1) % 8];
      return [facade(a, [b[0] - a[0], b[1] - a[1]]), Math.hypot(b[0] - a[0], b[1] - a[1])];
    });
    return { pts, faces };
  };
  /** Twisted shaft: a square column whose rings turn on the way up. */
  const twist = (x, z, y0, y1, r, color) => {
    const m = fine ? 6 : 1;
    const p = (j, i) => {
      const a = (i * Math.PI) / 2 + (fine ? j * 0.62 : 0.78);
      return [x + r * Math.cos(a), lerp(y0, y1, j / m), z + r * Math.sin(a)];
    };
    for (let j = 0; j < m; j++)
      for (let i = 0; i < 4; i++) {
        tri(out, 'trim', p(j, i), p(j + 1, i), p(j + 1, i + 1), color);
        tri(out, 'trim', p(j, i), p(j + 1, i + 1), p(j, i + 1), color);
      }
  };
  /** Dark stone blocks with white joints and a white cap at the foot of a wall. */
  const plinth = (H, u0, u1, y1) => {
    if (detail === 0) return;
    lug('base', H, u0, u1, FOOT, y1, 0.1, black);
    ledge(H, u0 - 0.04, u1 + 0.04, y1, y1 + 0.2, 0.16, white);
    if (!fine) return;
    const n = Math.max(1, Math.round((u1 - u0) / 0.75));
    for (let k = 1; k < n; k++) panel('trim', H, lerp(u0, u1, k / n) - 0.03, lerp(u0, u1, k / n) + 0.03, 0, y1, 0.12, white);
    panel('trim', H, u0, u1, y1 / 2 - 0.03, y1 / 2 + 0.03, 0.13, white);
  };

  // ---------------------------------------------------------------- tower
  box('wall', T.x0, FOOT, T.z0, T.x1, TOP, T.z1, red);
  const sides = [
    [facade([T.x0, T.z1], [1, 0]), 'front'],
    [facade([T.x0, T.z0], [0, 1]), 'corner'],
    [facade([T.x1, T.z1], [0, -1]), 'inner'],
    [facade([T.x1, T.z0], [-1, 0]), 'rear'],
  ];
  for (const [F, side] of sides) {
    const W = side === 'front' || side === 'rear' ? T.x1 - T.x0 : T.z1 - T.z0;
    const low = side === 'inner' ? 16 : side === 'rear' ? 11 : 0;
    quoins(F, 0, 0.46, low, 17.6);
    quoins(F, W - 0.46, 0.46, low, 17.6);
    if (detail > 0 && (side === 'front' || side === 'corner')) {
      ledge(F, -0.12, W + 0.12, 4.72, 5, 0.12, white);
      if (fine) for (let k = 0; k < 6; k++) shape('glass', F, circle(0.3 + (k * (W - 0.6)) / 5, 4.86, 0.07, 6), 0.14, darkGrey);
    }
    // Round flower window under the turrets, on all four sides.
    if (detail > 0) {
      ringBand('trim', F, W / 2, 19.4, 0.62, 0.98, 0.16, white, fine ? 12 : 8);
      shape('glass', F, circle(W / 2, 19.4, 0.62, fine ? 12 : 8), 0.05, dark);
    } else shape('glass', F, circle(W / 2, 19.4, 0.75, 5), 0.05, dark);
    if (side === 'front' || side === 'corner') {
      pair(F, W / 2, 12.85, 1.8, 3.25);
      balcony(F, 0.4, W - 0.4, 12.8, 0.8);
    }
    if (side === 'front') {
      windowAt(F, W / 2, 8.85, 0.85, 1.8, { frame: grey, glass: white });
      if (fine) panel('glass', F, W / 2 - 0.24, W / 2 + 0.24, 8.9, 9.85, 0.05, dark);
      balcony(F, 0.3, W - 0.3, 8.25, 0.9, lace);
    }
    if (side === 'corner') {
      pair(F, W / 2, 9.1, 1.35, 2.5);
      windowAt(F, W / 2, 7.15, 0.5, 1.35);
      windowAt(F, W / 2, 5.2, 0.85, 1.5, { mullions: 2 });
      windowAt(F, W / 2, 1.95, 0.85, 1.6, { mullions: 2 });
      plinth(F, -0.1, W + 0.1, 1.42);
    }
  }
  // Four ribbed turrets that hang on the corners.
  const nT = fine ? 11 : detail === 1 ? 8 : 5;
  for (const x of [T.x0 + 0.28, T.x1 - 0.28])
    for (const z of [T.z0 + 0.28, T.z1 - 0.28]) {
      lathe(
        out,
        'trim',
        [x, z],
        [
          [16.7, 0.1, 0.1],
          [17.1, 0.34, 0.34],
          [17.9, 0.34, 0.34],
          [18.05, 0.46, 0.46],
          [21.35, 1.06, 1.06],
          [21.6, 1.28, 1.28],
          [21.9, 1.28, 1.28],
        ].filter((_, i) => fine || ![1, 2, 3, 5].includes(i)),
        nT,
        grey,
        { capTop: true, capBottom: true },
      );
      if (fine)
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4 + Math.PI / 12;
          const p = (r, y, s) => [x + r * Math.cos(a) - s * 0.05 * Math.sin(a), y, z + r * Math.sin(a) + s * 0.05 * Math.cos(a)];
          tri(out, 'trim', p(0.49, 18.1, 1), p(0.49, 18.1, -1), p(1.09, 21.3, -1), white);
          tri(out, 'trim', p(0.49, 18.1, 1), p(1.09, 21.3, -1), p(1.09, 21.3, 1), white);
        }
      // Lace parapet: pointed crests round the platform.
      const crest = fine ? 11 : nT;
      for (let k = 0; k < crest; k++) {
        const [a, b] = [(k * 2 * Math.PI) / crest, ((k + 1) * 2 * Math.PI) / crest];
        const p = (t, y, r = 1.24) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
        const m = (a + b) / 2;
        const face = (r, flip) => {
          const pts = [p(a, 21.85, r), p(a, 22.45, r), p(m, 22.95, r * 0.97), p(b, 22.45, r), p(b, 21.85, r)];
          if (flip) pts.reverse();
          for (let i = 1; i + 1 < pts.length; i++) tri(out, 'trim', pts[0], pts[i], pts[i + 1], detail ? grey : darkGrey);
        };
        face(1.24, false);
        if (fine) face(1.16, true);
        else if (detail === 1) tri(out, 'trim', p(b, 21.85), p(m, 22.95), p(a, 21.85), grey);
      }
    }
  box('trim', T.x0 - 0.15, TOP, T.z0 - 0.15, T.x1 + 0.15, 21.95, T.z1 + 0.15, grey, true);
  // Openwork spire: eight ribs with crockets round a dark core, a ring gallery, ball and cross.
  const [cx, cz] = [(T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2];
  const spire = [
    [21.9, 1.72],
    [23.3, 1.52],
    [25.2, 1.28],
    [27.4, 1.06],
    [31.3, 0.7],
  ];
  const profile = detail === 0 ? [spire[0], spire[2], spire[4]] : spire;
  lathe(out, 'base', [cx, cz], profile.map(([y, r]) => [y, r, r]), 8, spireDark, { rotation: Math.PI / 8 });
  const radiusAt = (y) => {
    let i = 0;
    while (i + 2 < spire.length && y > spire[i + 1][0]) i++;
    return lerp(spire[i][1], spire[i + 1][1], (y - spire[i][0]) / (spire[i + 1][0] - spire[i][0]));
  };
  if (fine) {
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k * Math.PI) / 4;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const at = (r, y, w) => [cx + r * c - w * s, y, cz + r * s + w * c];
      for (let i = 0; i + 1 < spire.length; i++) {
        const [[y0, r0], [y1, r1]] = [spire[i], spire[i + 1]];
        const o = 0.15;
        quad4(out, 'trim', at(r0 + o, y0, 0.1), at(r0 + o, y0, -0.1), at(r1 + o, y1, -0.1), at(r1 + o, y1, 0.1), darkGrey);
        quad4(out, 'trim', at(r0 + o, y0, -0.1), at(r0 - 0.06, y0, -0.1), at(r1 - 0.06, y1, -0.1), at(r1 + o, y1, -0.1), darkGrey);
        quad4(out, 'trim', at(r0 - 0.06, y0, 0.1), at(r0 + o, y0, 0.1), at(r1 + o, y1, 0.1), at(r1 - 0.06, y1, 0.1), darkGrey);
      }
      for (let j = 0; j < 11; j++) {
        const y = 22.9 + j * 0.74;
        const r = radiusAt(y) + 0.13;
        const tip = at(r + 0.27, y + 0.18, 0);
        const [p, q, m, n] = [at(r, y - 0.1, 0.06), at(r, y - 0.1, -0.06), at(r, y + 0.12, -0.06), at(r, y + 0.12, 0.06)];
        tri(out, 'trim', p, q, tip, darkGrey);
        tri(out, 'trim', q, m, tip, darkGrey);
        tri(out, 'trim', m, n, tip, darkGrey);
        tri(out, 'trim', n, p, tip, darkGrey);
      }
    }
    // Openings and pale lace on the four main faces.
    for (let k = 0; k < 4; k++) {
      const b = (k * Math.PI) / 2;
      const at = (w, y, lift) => {
        const r = radiusAt(y) * Math.cos(Math.PI / 8) + lift;
        return [cx + r * Math.cos(b) - w * Math.sin(b), y, cz + r * Math.sin(b) + w * Math.cos(b)];
      };
      const plate = (slot, pts, lift, color) => fan(out, slot, pts.map(([w, y]) => at(-w, y, lift)), color);
      plate('glass', [[-0.32, 22.4], [0.32, 22.4], [0.32, 23.28], [-0.32, 23.28]], 0.04, dark);
      plate('trim', [[-0.42, 23.35], [0.42, 23.35], [0.4, 24.5], [0, 25.05], [-0.4, 24.5]], 0.05, stoneShade);
      for (const y of [23.6, 23.95, 24.3]) for (const w of [-0.22, 0, 0.22]) plate('glass', [[w - 0.07, y], [w + 0.07, y], [w + 0.07, y + 0.2], [w - 0.07, y + 0.2]], 0.08, dark);
      for (const [w, y, r] of [[-0.18, 26.1, 0.12], [0.18, 26.1, 0.12], [0, 26.65, 0.13]]) plate('trim', circle(w, y, r, 6), 0.05, dome);
      for (const w of [-0.18, -0.06, 0.06, 0.18]) plate('trim', [[w - 0.03, 28], [w + 0.03, 28], [w + 0.03, 28.9], [w - 0.03, 28.9]], 0.05, dome);
      plate('trim', [[-0.2, 30], [0.2, 30], [0.16, 30.6], [0, 31], [-0.16, 30.6]], 0.05, lace);
    }
  }
  lathe(
    out,
    'trim',
    [cx, cz],
    [
      [31.1, 0.68, 0.68],
      [31.45, 1.16, 1.16],
      [31.65, 1.24, 1.24],
    ].slice(detail === 0 ? 1 : 0),
    detail === 0 ? 6 : 8,
    darkGrey,
    { capBottom: true },
  );
  if (!fine) lathe(out, 'trim', [cx, cz], [[31.6, 1.2, 1.2], [32.65, 1.2, 1.2]], 6, darkGrey);
  else {
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const [px, pz] = [cx + 1.14 * Math.cos(a), cz + 1.14 * Math.sin(a)];
      box('trim', px - 0.09, 31.6, pz - 0.09, px + 0.09, 32.45, pz + 0.09, darkGrey);
    }
    lathe(out, 'trim', [cx, cz], [[32.35, 1.02, 1.02], [32.35, 1.26, 1.26], [32.65, 1.26, 1.26], [32.65, 1.02, 1.02], [32.35, 1.02, 1.02]], 8, darkGrey, { capTop: false });
  }
  lathe(
    out,
    'base',
    [cx, cz],
    [
      [31.6, 0.55, 0.55],
      [33.7, 0.22, 0.22],
      [34.15, 0.36, 0.36],
      [34.6, 0.2, 0.2],
      [34.95, 0.55, 0.55],
      [35.35, 0.6, 0.6],
      [35.8, 0.24, 0.24],
      [36.08, 0.55, 0.55],
      [36.6, 0.74, 0.74],
      [37.1, 0.55, 0.55],
      [37.35, 0, 0],
    ].filter((_, i) => detail > 0 || [0, 1, 8, 10].includes(i)),
    detail === 0 ? 5 : 8,
    spireDark,
  );
  box('trim', cx - 0.1, 37.2, cz - 0.08, cx + 0.1, 39.8, cz + 0.08, black);
  box('trim', cx - 0.95, 38.98, cz - 0.08, cx + 0.95, 39.2, cz + 0.08, black, true);

  // ---------------------------------------------------------------- nave with the curved gable
  const G0 = -2.9,
    G1 = 1.74,
    GZ = 5.5;
  box('wall', G0, FOOT, -7.5, G1, 13.2, GZ - 0.5, redSide);
  const F = facade([G0, GZ], [1, 0]);
  const L = G1 - G0;
  const steps = detail === 0 ? 4 : 10;
  const curve = (t) => 15.25 + 0.95 * Math.max(0, Math.sin((t * 1.16 - 0.08) * Math.PI)) ** 0.8;
  const outline = [
    [0, FOOT],
    [L, FOOT],
    ...Array.from({ length: steps + 1 }, (_, i) => [L * (1 - i / steps), curve(1 - i / steps)]),
  ];
  shape('wall', F, outline, 0, red);
  quad4(out, 'wall', F.P(L, 8, 0), F.P(L, 8, -0.5), F.P(L, 15.25, -0.5), F.P(L, 15.25, 0), redSide);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [i / steps, (i + 1) / steps];
    const [ua, ub, ya, yb] = [a * L, b * L, curve(a), curve(b)];
    // Back of the gable above the nave roof.
    quad4(out, 'wall', F.P(ub, 13, -0.5), F.P(ua, 13, -0.5), F.P(ua, ya, -0.5), F.P(ub, yb, -0.5), redSide);
    // Double cornice: white band, dark cap.
    const strip = (slot, lo, hi, d, color) => {
      quad4(out, slot, F.P(ua, ya + lo, d), F.P(ub, yb + lo, d), F.P(ub, yb + hi, d), F.P(ua, ya + hi, d), color);
      quad4(out, slot, F.P(ua, ya + lo, -0.6), F.P(ub, yb + lo, -0.6), F.P(ub, yb + lo, d), F.P(ua, ya + lo, d), color);
      quad4(out, slot, F.P(ua, ya + hi, d), F.P(ub, yb + hi, d), F.P(ub, yb + hi, -0.6), F.P(ua, ya + hi, -0.6), color);
      quad4(out, slot, F.P(ub, yb + lo, -0.6), F.P(ua, ya + lo, -0.6), F.P(ua, ya + hi, -0.6), F.P(ub, yb + hi, -0.6), color);
    };
    if (detail > 0) strip('trim', -0.14, 0.05, 0.12, white);
    strip('trim', 0.05, 0.38, 0.4, darkGrey);
  }
  cross(G0 + L / 2, 16.55, GZ - 0.1, 1.75, darkGrey);
  // Flat roof with a low parapet.
  box('roof', G0 + 0.05, 13.1, -7.45, G1 - 0.05, 13.3, GZ - 0.5, flat);
  const u0 = L / 2;
  if (fine) {
    // Cusped arch over a long balcony, with two round-headed twin windows and a pierced roundel.
    const arch = [
      [-1.5, 12.7],
      [-1.5, 13.7],
      [-1.18, 14.05],
      [-1.02, 14.65],
      [-0.55, 15.05],
      [0, 15.45],
      [0.55, 15.05],
      [1.02, 14.65],
      [1.18, 14.05],
      [1.5, 13.7],
      [1.5, 12.7],
    ].map(([u, y]) => [u0 + u, y]);
    for (let i = 0; i + 1 < arch.length; i++) {
      const [p, q] = [arch[i], arch[i + 1]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [nx, ny] = [(-(q[1] - p[1]) / l) * 0.15, ((q[0] - p[0]) / l) * 0.15];
      const o = [
        [p[0], p[1]],
        [q[0], q[1]],
        [q[0] + nx, q[1] + ny],
        [p[0] + nx, p[1] + ny],
      ];
      shape('trim', F, o, 0.14, white);
      quad4(out, 'trim', F.P(...o[3], 0.14), F.P(...o[2], 0.14), F.P(...o[2], 0), F.P(...o[3], 0), white);
      quad4(out, 'trim', F.P(...o[0], 0), F.P(...o[1], 0), F.P(...o[1], 0.14), F.P(...o[0], 0.14), white);
    }
    for (const s of [-1, 1]) {
      opening(out, F, u0 + s * 0.8, 12.75, 0.66, 1.1, { head: 'pointed', glass: white, frame: grey, frameWidth: 0.1, frameDepth: 0.12, sill: false });
      for (const d of [-0.14, 0.14]) opening(out, F, u0 + s * 0.8 + d, 12.8, 0.21, 0.66, { head: 'round', glass: dark, frameWidth: 0, d: 0.06 });
    }
    ringBand('trim', F, u0, 14.7, 0.2, 0.34, 0.1, grey, 8);
    shape('glass', F, circle(u0, 14.7, 0.2, 8), 0.04, dark);
    balcony(F, u0 - 1.78, u0 + 1.78, 12.1, 0.45);
    // Carved rosette.
    const n = 18;
    ringBand('trim', F, u0, 10.8, 0.86, 1.02, 0.16, stoneShade, n);
    shape('trim', F, circle(u0, 10.8, 0.86, n), 0.07, stone);
    ringBand('trim', F, u0, 10.8, 0.5, 0.6, 0.12, stoneShade, 12);
    ringBand('trim', F, u0, 10.8, 0.12, 0.24, 0.18, darkGrey, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + 0.2;
      shape('trim', F, circle(u0 + 0.73 * Math.cos(a), 10.8 + 0.73 * Math.sin(a), 0.09, 6), 0.1, stoneShade);
      shape('trim', F, circle(u0 + 0.37 * Math.cos(a), 10.8 + 0.37 * Math.sin(a), 0.07, 6), 0.1, stoneShade);
    }
  } else {
    if (detail > 0) {
      shape('trim', F, pointed(u0, 12.6, 3.2, 2.95), 0.1, white);
      shape('wall', F, pointed(u0, 12.6, 2.9, 2.75), 0.12, red);
      for (const s of [-1, 1]) shape('glass', F, pointed(u0 + s * 0.8, 12.75, 0.6, 1.1), 0.15, dark);
    }
    fbox(out, 'trim', F, u0 - 1.75, u0 + 1.75, 11.9, 12.85, 0, 0.45, grey, { bottom: true });
    shape('trim', F, circle(u0, 10.8, 1, detail ? 10 : 6), 0.08, stone);
  }
  // White string, a row of small figures under arches, two windows with round balconies.
  const figures = (H, a, b, y0, y1, count) => {
    if (detail === 0) return;
    ledge(H, a, b, y1 - 0.12, y1, 0.16, white);
    if (!fine) {
      panel('trim', H, a, b, y0, y1 - 0.12, 0.04, dome);
      return;
    }
    const step = (b - a) / count;
    for (let k = 0; k < count; k++) {
      const c = a + (k + 0.5) * step;
      const h = y1 - 0.12 - y0;
      // White spandrel with a small arch, a figure and its console.
      for (const s of [-1, 1]) {
        const pts = [[c + s * step * 0.5, y1 - 0.12], [c, y1 - 0.12], [c + s * step * 0.36, y1 - 0.12 - h * 0.3], [c + s * step * 0.5, y1 - 0.12 - h * 0.45]];
        shape('trim', H, s < 0 ? pts.reverse() : pts, 0.07, white);
      }
      ledge(H, c - step * 0.2, c + step * 0.2, y0 + 0.1, y0 + h * 0.72, 0.13, white);
      lug('trim', H, c - step * 0.09, c + step * 0.09, y0 + h * 0.72, y0 + h * 0.88, 0.12, white);
      lug('trim', H, c - step * 0.26, c + step * 0.26, y0, y0 + 0.1, 0.16, white);
    }
  };
  if (detail > 0) ledge(F, 0, L, 9.28, 9.5, 0.12, white);
  figures(F, 0.12, L - 0.12, 8.1, 8.95, 10);
  for (const u of [0.55, L - 0.55]) {
    windowAt(F, u, 5.85, 0.66, 1.95, { frame: grey, sill: false, glass: dark });
    if (fine) shape('trim', F, [[u - 0.3, 6.95], [u + 0.3, 6.95], [u + 0.22, 7.35], [u, 7.62], [u - 0.22, 7.35]], 0.07, lace);
    if (detail > 0) cup(F.P(u - 0.02, 0, 0)[0], GZ + 0.42, 5.2, 0.7, 0.95, lace);
  }

  // Deep arched portals: stepped arches on twisted columns under a striped ogee gable.
  const ogee = [
    [0, 1],
    [0.2, 0.86],
    [0.39, 0.77],
    [0.73, 0.55],
    [0.95, 0.27],
    [1, 0],
  ];
  const portal = (cxp, wallZ, o) => {
    const P = facade([cxp, wallZ], [1, 0]);
    const n = fine ? 12 : detail === 1 ? 6 : 4;
    const { reach, w, r0, r1, spring, rise0, rise1, tip, foot = 0.95 } = o;
    const S = fine ? o.steps : 1;
    const back = 0.05;
    const arc = (r, rise) => Array.from({ length: n + 1 }, (_, i) => [-r * Math.cos((i * Math.PI) / n), spring + rise * Math.sin((i * Math.PI) / n)]);
    const edge = arc(w, 1).map(([u]) => {
      const a = Math.abs(u) / w;
      let k = 0;
      while (k + 2 < ogee.length && a > ogee[k + 1][0]) k++;
      const t = (a - ogee[k][0]) / (ogee[k + 1][0] - ogee[k][0]);
      return [u, spring + (tip - spring) * lerp(ogee[k][1], ogee[k + 1][1], Math.min(1, t))];
    });
    const [front, top] = [reach, reach + 0.14];
    const outer = arc(r0, rise0);
    for (let i = 0; i < n; i++) {
      quad4(out, 'trim', P.P(...outer[i], front), P.P(...outer[i + 1], front), P.P(...edge[i + 1], front), P.P(...edge[i], front), stone);
      // Striped roof back to the wall, white rim in front.
      const cells = fine ? o.cells : 1;
      const up = ([u, y], d) => P.P(u, y + 0.2, d);
      for (let j = 0; j < cells; j++) {
        const [da, db] = [lerp(top, 0, j / cells), lerp(top, 0, (j + 1) / cells)];
        quad4(out, 'trim', up(edge[i], da), up(edge[i + 1], da), up(edge[i + 1], db), up(edge[i], db), detail > 0 && (i + j) % 2 ? black : white);
      }
      quad4(out, 'trim', P.P(...edge[i], top), P.P(...edge[i + 1], top), up(edge[i + 1], top), up(edge[i], top), fine && i % 2 ? stoneShade : lace);
      if (fine) quad4(out, 'trim', P.P(...edge[i], front - 0.02), P.P(...edge[i + 1], front - 0.02), P.P(...edge[i + 1], top), P.P(...edge[i], top), stoneShade);
    }
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-w, -r0] : [r0, w];
      panel('trim', P, a, b, FOOT, spring, front, stoneShade);
      const [p, q] = s < 0 ? [0, front] : [front, 0];
      quad4(out, 'trim', P.P(s * w, FOOT, p), P.P(s * w, FOOT, q), P.P(s * w, spring + 0.2, q), P.P(s * w, spring + 0.2, p), stoneShade);
    }
    const ringOf = (k) => [lerp(r0, r1, k / S), lerp(rise0, rise1, k / S), lerp(front, back, k / S)];
    for (let k = 0; k < S; k++) {
      const [ra, ya, da] = ringOf(k),
        [rb, yb, db] = ringOf(k + 1);
      const A = arc(ra, ya),
        B = arc(rb, yb);
      const [soffit, face] = k % 2 ? [stoneShade, stone] : [stone, stoneShade];
      for (let i = 0; i < n; i++) {
        quad4(out, 'trim', P.P(...A[i], db), P.P(...A[i + 1], db), P.P(...A[i + 1], da), P.P(...A[i], da), soffit);
        quad4(out, 'trim', P.P(...B[i], db), P.P(...B[i + 1], db), P.P(...A[i + 1], db), P.P(...A[i], db), face);
      }
      quad4(out, 'trim', P.P(-ra, FOOT, da), P.P(-ra, FOOT, db), P.P(-ra, spring, db), P.P(-ra, spring, da), soffit);
      quad4(out, 'trim', P.P(ra, FOOT, db), P.P(ra, FOOT, da), P.P(ra, spring, da), P.P(ra, spring, db), soffit);
      panel('trim', P, -ra, -rb, FOOT, spring, db, face);
      panel('trim', P, rb, ra, FOOT, spring, db, face);
    }
    // Door or blind niche.
    const inner = arc(r1, rise1);
    shape(o.door ? 'glass' : 'trim', P, [[-r1, 0.1], [r1, 0.1], ...inner.slice().reverse()], back + 0.01, o.door ? rgb('2c2a2a') : rgb('9f8d73'));
    if (fine && o.door) {
      panel('trim', P, -0.04, 0.04, 0.1, spring, back + 0.05, darkGrey);
      panel('trim', P, -r1, r1, spring - 0.06, spring + 0.06, back + 0.05, darkGrey);
      for (const y of [0.9, 1.7, 2.5]) for (const s of [-1, 1]) panel('trim', P, s * r1 * 0.5 - 0.22, s * r1 * 0.5 + 0.22, y, y + 0.05, back + 0.05, grey);
    }
    if (fine && !o.door) {
      ringBand('trim', P, 0, spring + 0.1, 0.26, 0.36, back + 0.08, stoneShade, 8);
      panel('trim', P, -0.05, 0.05, spring - 0.12, spring + 0.32, back + 0.07, white);
      panel('trim', P, -0.22, 0.22, spring + 0.05, spring + 0.15, back + 0.08, white);
      panel('trim', P, -0.18, 0.18, 1.3, 2.4, back + 0.03, stoneShade);
    }
    // Twisted columns on carved plinths, one row on each side.
    if (detail > 0)
      for (const s of [-1, 1])
        for (let k = 0; k < (fine ? S : 1); k++) {
          const [ra, , da] = ringOf(k);
          const outside = k ? ringOf(k - 1)[0] : w;
          const [px, , pz] = P.P((s * (ra + outside)) / 2, 0, da + 0.17);
          const r = Math.min(0.17, (outside - ra) * 0.45);
          box('trim', px - r - 0.05, FOOT, pz - r - 0.05, px + r + 0.05, foot, pz + r + 0.05, k % 2 ? stone : lace);
          if (fine) box('trim', px - r - 0.08, foot, pz - r - 0.08, px + r + 0.08, foot + 0.12, pz + r + 0.08, stoneShade);
          twist(px, pz, foot, spring - 0.35, r, stone);
          if (fine) box('trim', px - r - 0.04, spring - 0.35, pz - r - 0.04, px + r + 0.04, spring + 0.02, pz + r + 0.04, lace, true);
        }
    // Finial over the tip, statue and scrolls in the gable of the main portal.
    if (detail > 0) lathe(out, 'trim', [cxp, P.P(0, 0, top - 0.1)[2]], [[tip + 0.1, 0.12, 0.12], [tip + 0.35, 0.05, 0.05], [tip + 0.5, 0.12, 0.12], [tip + 0.85, 0, 0]].filter((_, i) => fine || i % 3 === 0), 4, lace);
    if (fine && o.door) {
      const y = spring + rise0;
      fbox(out, 'trim', P, -0.17, 0.17, y + 0.12, y + 0.75, front, front + 0.16, lace, { bottom: true });
      fbox(out, 'trim', P, -0.09, 0.09, y + 0.75, y + 0.95, front, front + 0.14, lace);
      for (const s of [-1, 1])
        for (const [u, dy, r] of [[0.55, -0.02, 0.24], [1.08, -0.5, 0.26], [1.55, -1.12, 0.22], [0.45, 0.5, 0.16]]) {
          ringBand('trim', P, s * u, y + dy + 0.15, r * 0.55, r, front + 0.05, lace, 6);
          shape('trim', P, circle(s * u, y + dy + 0.15, r * 0.55, 6), front + 0.02, stoneShade);
        }
      for (let k = 0; k < 6; k++) {
        const [px, , pz] = P.P(0, 0, lerp(0.15, reach - 0.35, k / 5));
        box('trim', px - 0.07, tip + 0.15, pz - 0.09, px + 0.07, tip + 0.42, pz + 0.09, white);
      }
    }
    box('base', cxp - w - 0.35, FOOT, wallZ, cxp + w + 0.35, 0.1, wallZ + reach + 0.6, flat);
  };
  const small = { reach: 0.95, w: 1.2, r0: 0.92, r1: 0.66, spring: 3.2, rise0: 1.12, rise1: 0.8, tip: 4.8, steps: 2, cells: 3 };
  if (detail > 0) portal(T.x0 + 1.9, T.z1, small);
  else for (const [x, z] of [[T.x0 + 1.9, T.z1], [5.15 - 1.6, GZ]]) box('trim', x - 1.1, FOOT, z, x + 1.1, 4.4, z + 0.9, stone);
  portal(G0 + L / 2, GZ, { reach: 1.8, w: 2.2, r0: 1.78, r1: 0.95, spring: 3.35, rise0: 1.95, rise1: 0.95, tip: 6.75, steps: 4, cells: 5, door: true });
  if (detail > 0) cross(G0 + L / 2, 7.3, GZ + 0.12, 0.95, stoneShade);

  // ---------------------------------------------------------------- bell turret on the right
  const B0 = 1.74,
    B1 = 5.15,
    BZ0 = 2.1;
  box('wall', B0, FOOT, BZ0, B1, 11.1, GZ, red);
  const R = facade([B0, GZ], [1, 0]),
    RS = facade([B1, GZ], [0, -1]);
  for (const [H, l] of [
    [R, B1 - B0],
    [RS, GZ - BZ0],
  ]) {
    quoins(H, 0.02, 0.42, H === R ? 0 : 0, 10.9);
    quoins(H, l - 0.44, 0.42, 0, 10.9);
    if (detail > 0) {
      ledge(H, -0.1, l + 0.1, 10.85, 11.02, 0.14, white);
      if (fine) for (let k = 0; k < 11; k++) lug('trim', H, 0.1 + (k * (l - 0.35)) / 10, 0.25 + (k * (l - 0.35)) / 10, 11.02, 11.18, 0.26, white);
      ledge(H, -0.15, l + 0.15, 4.72, 5, 0.1, white);
      if (H === R) figures(H, 0.62, l - 0.55, 9.2, 10.4, 5);
      else {
        windowAt(H, l / 2, 6.4, 0.9, 1.9);
        windowAt(H, l / 2, 1.9, 0.9, 1.8);
      }
    }
  }
  if (detail > 0) portal(B1 - 1.6, GZ, small);
  box('trim', B0 - 0.35, 11.15, BZ0 - 0.25, B1 + 0.4, 11.42, GZ + 0.45, darkGrey, true);
  {
    const [bx, bz, half, cut] = [(B0 + B1) / 2, 3.72, 1.68, 0.78];
    // Square bell room with cut corners: a wide arch on each side, narrow ones at the corners.
    const ring = [];
    for (let k = 0; k < 4; k++) {
      const [c, s] = [Math.round(Math.cos((k * Math.PI) / 2)), Math.round(Math.sin((k * Math.PI) / 2))];
      for (const t of [half - cut, -(half - cut)]) ring.push([bx + half * c + t * s, bz + half * s - t * c].map((v) => v));
    }
    extrude(out, 'wall', ring, 11.4, 15.4, red);
    const out8 = ring.slice().reverse();
    for (let k = 0; k < 8; k++) {
      const [a, b] = [out8[k], out8[(k + 1) % 8]];
      const H = facade(a, [b[0] - a[0], b[1] - a[1]]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const wide = l > 1.4;
      if (detail === 0) {
        if (wide) panel('glass', H, 0.3, l - 0.3, 12.2, 14.1, 0.05, dark);
        continue;
      }
      if (wide) {
        windowAt(H, l / 2, 12.15, 1.15, 2.25, { glass: dark, frame: white, frameWidth: 0.16, sill: false });
        if (fine) {
          shape('trim', H, [[l / 2 - 0.34, 12.6], [l / 2 + 0.34, 12.6], [l / 2 + 0.2, 12.95], [l / 2 + 0.14, 13.3], [l / 2 - 0.14, 13.3], [l / 2 - 0.2, 12.95]], 0.06, rgb('8f9a86'));
          balcony(H, 0.12, l - 0.12, 11.62, 0.2, lace);
        } else fbox(out, 'trim', H, 0.12, l - 0.12, 11.5, 12.4, 0, 0.18, lace);
      } else {
        windowAt(H, l / 2, 12.4, 0.5, 1.7, { glass: dark, frame: white, frameWidth: 0.12, sill: false });
        fbox(out, 'trim', H, l / 2 - 0.45, l / 2 + 0.45, 14.3, 14.45, 0, 0.3, lace, { bottom: true });
        fbox(out, 'trim', H, l / 2 - 0.42, l / 2 + 0.42, 12.2, 12.4, 0, 0.16, white, { bottom: true });
      }
      ledge(H, -0.05, l + 0.05, 15.15, 15.35, 0.12, white);
    }
    const wider = (d) => ring.map(([x, z]) => [bx + (x - bx) * d, bz + (z - bz) * d]);
    extrude(out, 'trim', wider(1.16), 15.35, 15.75, darkGrey, { bottom: true });
    const post = wider(1.05);
    if (detail > 0)
      for (let k = 0; k < 8; k++) {
        const [a, b] = [post[k], post[(k + 1) % 8]];
        lathe(out, 'trim', a, [[15.7, 0.17, 0.17], [16.7, 0.15, 0.15], [16.75, 0.2, 0.2], [17.95, 0, 0]].filter((_, i) => fine || i % 3 === 0), 4, lace);
        const H = facade(b, [a[0] - b[0], a[1] - b[1]]);
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (!fine) {
          panel('trim', H, 0, l, 15.75, 16.5, 0.05, grey);
          continue;
        }
        fbox(out, 'trim', H, 0.1, l - 0.1, 16.35, 16.5, -0.05, 0.05, grey, { bottom: true });
        const n = Math.round(l / 0.3);
        for (let j = 1; j < n; j++) post4(H, (j * l) / n - 0.05, (j * l) / n + 0.05, 15.75, 16.35, -0.04, 0.04, grey);
      }
    // Small striped spire in the middle.
    lathe(out, 'trim', [bx, bz], [[15.7, 0.85, 0.85], [17.1, 0.78, 0.78]], detail === 0 ? 4 : 8, lace, { rotation: Math.PI / 8 });
    const bands = fine ? 6 : detail === 1 ? 3 : 1;
    for (let k = 0; k < bands; k++) {
      const [a, b] = [k / bands, (k + 1) / bands];
      lathe(out, 'trim', [bx, bz], [[lerp(17.1, 19.6, a), 0.92 * (1 - a), 0.92 * (1 - a)], [lerp(17.1, 19.6, b), 0.92 * (1 - b), 0.92 * (1 - b)]], detail === 0 ? 4 : 8, k % 2 ? lace : darkGrey, { capTop: false, rotation: Math.PI / 8 });
    }
    if (fine)
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const H = facade([bx + 0.74 * Math.cos(a), bz + 0.74 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
        shape('glass', H, [[-0.14, 15.85], [0.14, 15.85], [0.14, 16.6], [0, 16.95], [-0.14, 16.6]], 0.08, dark);
      }
    lathe(out, 'trim', [bx, bz], [[19.45, 0.08, 0.08], [19.65, 0.13, 0.13], [20.05, 0, 0]], 4, lace);
  }

  // ---------------------------------------------------------------- domed chapel behind the tower
  {
    const [dx, dz, r] = [-3.8, 0.2, 3.9];
    const { pts, faces } = octagon(dx, dz, r, 0);
    extrude(out, 'wall', pts, FOOT, 7, redSide);
    for (const [H, l] of faces) {
      // Faces that look away from the nave.
      if (H.normal[0] > -0.2) continue;
      if (detail === 0) {
        shape('glass', H, circle(l / 2, 3.6, 0.6, 6), 0.05, leaded);
        continue;
      }
      plinth(H, 0, l, 1.7);
      ledge(H, -0.05, l + 0.05, 4.72, 5, 0.12, white);
      fbox(out, 'trim', H, -0.1, l + 0.1, 6.75, 7.05, 0, 0.28, white, { bottom: true });
      if (fine) for (let k = 0; k < 7; k++) lug('trim', H, ((k + 0.25) * l) / 7, ((k + 0.7) * l) / 7, 6.42, 6.75, 0.16, white);
      for (const u of [l * 0.27, l * 0.73]) {
        ringBand('trim', H, u, 3.65, 0.46, 0.64, 0.12, white, fine ? 14 : 8);
        shape('glass', H, circle(u, 3.65, 0.46, fine ? 14 : 8), 0.05, dark);
      }
    }
    const n = fine ? 16 : 8,
      m = fine ? 5 : 2 + detail;
    const R0 = 3.35;
    const layers = Array.from({ length: m + 1 }, (_, i) => {
      const a = (i * Math.PI) / 2 / m;
      const q = i === m ? 0 : R0 * Math.cos(a);
      return [7.05 + 3.5 * Math.sin(a), q, q];
    });
    lathe(out, 'roof', [dx, dz], layers, n, dome);
    if (detail > 0)
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        for (let i = 0; i < m; i++) {
          const p = (j, s) => {
            const q = layers[j][1] * 1.02;
            return [dx + q * Math.cos(a) - s * 0.11 * Math.sin(a), layers[j][0] + 0.05, dz + q * Math.sin(a) + s * 0.11 * Math.cos(a)];
          };
          if (i < m - 1) quad4(out, 'trim', p(i, 1), p(i, -1), p(i + 1, -1), p(i + 1, 1), redSide);
        }
      }
    if (detail > 0) lathe(out, 'trim', [dx, dz], [[10.45, 0.2, 0.2], [10.8, 0.26, 0.26], [11.5, 0, 0]], 6, white);
  }
  // Round balcony at the back corner of the tower.
  if (detail > 0) cup(T.x0 + 0.1, T.z0 + 0.1, 10.9, 0.72, 1.3, grey);

  // ---------------------------------------------------------------- wings, choir and its tower
  const wing = { x0: -6, x1: G0, z0: -9.5, z1: -2 };
  box('wall', wing.x0, FOOT, wing.z0, wing.x1, 8.9, wing.z1, redSide);
  const side = { x0: B0, x1: 6, z0: -7.4, z1: -0.6 };
  box('wall', side.x0, FOOT, side.z0, side.x1, 8, side.z1, redSide);
  const choir = { x0: -4.5, x1: 3.3, z0: -24.8, z1: -7.3 };
  box('wall', choir.x0, FOOT, choir.z0, choir.x1, 11, choir.z1, redSide);
  if (detail > 0) {
    // Low parapet round the flat roof of the choir.
    const [h0, h1, t] = [11, 11.35, 0.25];
    box('wall', choir.x0, h0, choir.z1 - t, choir.x1, h1, choir.z1, red);
    box('wall', choir.x0, h0, choir.z0, choir.x1, h1, choir.z0 + t, red);
    box('wall', choir.x0, h0, choir.z0 + t, choir.x0 + t, h1, choir.z1 - t, red);
    box('wall', choir.x1 - t, h0, choir.z0 + t, choir.x1, h1, choir.z1 - t, red);
    box('roof', choir.x0 + t, 10.9, choir.z0 + t, choir.x1 - t, 11.06, choir.z1 - t, flat);
    box('roof', wing.x0 + 0.1, 8.8, wing.z0, wing.x1, 8.96, wing.z1 - 0.1, dome);
    const crown = [
      [facade([wing.x0, wing.z0], [0, 1]), wing.z1 - wing.z0],
      [facade([wing.x0, wing.z1], [1, 0]), wing.x1 - wing.x0],
    ];
    for (const [H, l] of crown) {
      ledge(H, -0.12, l + 0.12, 8.5, 8.72, 0.16, white);
      const n = Math.round(l / 1.05);
      for (let k = 0; k < n; k++) if (fine || k % 2) fbox(out, 'trim', H, ((k + 0.2) * l) / n, ((k + 0.8) * l) / n, 8.9, 9.5, -0.3, 0.02, white);
    }
    const [C, D, E] = [facade([wing.x0, wing.z0], [0, 1]), facade([side.x1, side.z1], [0, -1]), facade([side.x0, side.z1], [1, 0])];
    for (const [H, l] of [
      [C, wing.z1 - wing.z0],
      [D, side.z1 - side.z0],
      [E, side.x1 - side.x0],
    ]) {
      ledge(H, -0.05, l + 0.05, 4.72, 5, 0.12, white);
      if (H !== C) ledge(H, -0.15, l + 0.15, 7.8, 8.15, 0.26, white);
      const n = H === E ? 1 : 3;
      // The domed chapel covers the front end of the left wing.
      const free = H === C ? l - 1 : l;
      for (let k = 0; k < n; k++) windowAt(H, H === E ? l - 1 : ((k + 0.5) * free) / n, 5.7, 0.8, 1.7);
    }
    // White corner pier with a pinnacle on the right-hand wing.
    box('trim', side.x1 - 0.2, FOOT, side.z1 - 0.3, side.x1 + 0.25, 8.6, side.z1 + 0.2, white);
    lathe(out, 'trim', [side.x1, side.z1 - 0.05], [[8.6, 0.2, 0.2], [9.7, 0, 0]], 4, lace);
    // Windows keep to the wall that the wings leave free.
    for (const [H, l, n] of [
      [facade([choir.x0, choir.z0], [0, 1]), wing.z0 - choir.z0, 3],
      [facade([choir.x1, choir.z1], [0, -1]), choir.z1 - choir.z0, 4],
    ]) {
      ledge(H, -0.05, l + (n === 3 ? 0 : 0.05), 4.72, 5, 0.12, white);
      for (let k = 0; k < n; k++) windowAt(H, ((k + 0.5) * l) / n, 6.2, 0.9, 2.3);
    }
  }
  {
    const [dx, dz, r] = [-0.58, -20.4, 3.3];
    const { pts, faces } = octagon(dx, dz, r, Math.PI / 8);
    const n = 8;
    extrude(out, 'wall', pts, 10.9, 17, red);
    const rot = { rotation: Math.PI / 8 };
    lathe(out, 'trim', [dx, dz], [[11.3, r + 0.05, r + 0.05], [11.75, r + 0.3, r + 0.3], [12.1, r + 0.3, r + 0.3]].slice(detail ? 0 : 1), n, darkGrey, { ...rot, capTop: detail > 0, capBottom: detail > 0 });
    for (const [H, l] of faces) {
      if (detail === 0) {
        shape('glass', H, pointed(l / 2, 12.4, 1.5, 4), 0.05, dark);
        continue;
      }
      if (fine) for (let k = 0; k < 5; k++) lug('trim', H, ((k + 0.25) * l) / 5, ((k + 0.7) * l) / 5, 11.4, 11.75, 0.27, white);
      ledge(H, 0, l, 12.1, 12.3, 0.16, white);
      if (fine) {
        // Round arch with dark and white voussoirs.
        const path = [[-0.72, 12.3], [-0.72, 13.4], [-0.72, 14.6], ...[0.83, 0.5, 0.17].map((t) => [-0.72 * Math.sin(t * Math.PI / 2), 15.3 + 0.72 * Math.cos(t * Math.PI / 2)])];
        const all = [...path, ...path.slice().reverse().map(([u, y]) => [-u, y])];
        shape('glass', H, all.filter(([, y]) => y < 12.4 || y > 14).reverse().map(([u, y]) => [l / 2 + u, y]), 0.05, dark);
        for (let k = 0; k + 1 < all.length; k++) {
          const [p, q] = [all[k], all[k + 1]];
          const wide = ([u, y]) => [u * 1.26, y > 15 ? 15.3 + (y - 15.3) * 1.26 : y];
          const [p2, q2] = [wide(p), wide(q)];
          const m = 2;
          for (let j = 0; j < m; j++) {
            const at = (a, b, t) => [l / 2 + lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
            const pts4 = [at(p, q, j / m), at(p, q, (j + 1) / m), at(p2, q2, (j + 1) / m), at(p2, q2, j / m)];
            shape('trim', H, pts4, 0.1, (k * m + j) % 2 ? white : black);
          }
        }
      } else {
        shape('trim', H, pointed(l / 2, 12.3, 1.75, 4.2), 0.06, grey);
        shape('glass', H, pointed(l / 2, 12.3, 1.4, 4), 0.09, dark);
      }
      ledge(H, -0.05, l + 0.05, 16.75, 17, 0.2, white);
    }
    if (detail > 0)
      pts.forEach(([x, z], k) => {
        const a = Math.PI / 8 + (k * Math.PI) / 4;
        for (const s of fine ? [-0.16, 0.16] : [0]) {
          const [px, pz] = [x + 0.06 * Math.cos(a) - s * Math.sin(a), z + 0.06 * Math.sin(a) + s * Math.cos(a)];
          lathe(out, 'trim', [px, pz], [[12.2, 0.13, 0.13], [16.5, 0.13, 0.13]], fine ? 5 : 3, white, { capTop: false });
        }
        if (fine) lathe(out, 'trim', [x, z], [[16.3, 0.22, 0.22], [16.8, 0.4, 0.4]], 4, darkGrey, { capTop: false });
        lathe(out, 'trim', [x + 0.05 * Math.cos(a), z + 0.05 * Math.sin(a)], [[17.4, 0.2, 0.2], [18.6, 0.18, 0.18], [18.65, 0.26, 0.26], [19.7, 0, 0]].filter((_, i) => fine || i % 3 === 0), 4, fine ? white : lace);
      });
    // Zigzag roof in dark and white courses.
    lathe(out, 'trim', [dx, dz], [[17, r + 0.2, r + 0.2], [17.4, r + 0.35, r + 0.35]], n, darkGrey, { ...rot, capTop: false, capBottom: true });
    const courses = fine ? 8 : detail === 1 ? 4 : 1;
    for (let k = 0; k < courses; k++) {
      const [a, b] = [k / courses, (k + 1) / courses];
      const R0 = (t) => lerp(r + 0.4, 1.05, t);
      lathe(out, 'trim', [dx, dz], [[lerp(17.35, 20.4, a), R0(a), R0(a)], [lerp(17.35, 20.4, b), R0(b), R0(b)]], n, detail === 0 ? grey : k % 2 ? white : black, { ...rot, capTop: false });
    }
    // Lantern with white shafts, a stepped cap and a cross.
    lathe(out, 'wall', [dx, dz], [[20.3, 0.78, 0.78], [22.9, 0.78, 0.78]], detail ? n : 5, red, rot);
    lathe(out, 'trim', [dx, dz], [[20.35, 1.05, 1.05], [20.6, 1.05, 1.05]], n, white, rot);
    if (detail > 0)
      for (let k = 0; k < 8; k++) {
        const a = Math.PI / 8 + (k * Math.PI) / 4;
        if (fine) lathe(out, 'trim', [dx + 0.86 * Math.cos(a), dz + 0.86 * Math.sin(a)], [[20.5, 0.1, 0.1], [22.5, 0.1, 0.1]], 4, white, { capTop: false });
        if (fine) lathe(out, 'trim', [dx + 0.92 * Math.cos(a), dz + 0.92 * Math.sin(a)], [[22.85, 0.09, 0.09], [23.5, 0, 0]], 4, white);
        if (fine) {
          const H = facade([dx + 0.72 * Math.cos(a - Math.PI / 8), dz + 0.72 * Math.sin(a - Math.PI / 8)], [Math.sin(a - Math.PI / 8), -Math.cos(a - Math.PI / 8)]);
          shape('glass', H, [[-0.15, 20.7], [0.15, 20.7], [0.15, 21.8], [0, 22.1], [-0.15, 21.8]], 0.03, dark);
        }
      }
    if (detail > 0) lathe(out, 'trim', [dx, dz], [[22.45, 0.9, 0.9], [22.6, 1.08, 1.08], [22.9, 1.08, 1.08]].slice(fine ? 0 : 1), n, darkGrey, { ...rot, capBottom: true });
    const cap = [
      [22.85, 0.95],
      [23.3, 0.72],
      [23.75, 0.46],
      [24.3, 0.14],
    ];
    if (detail > 0) for (let k = 0; k < 3; k++) lathe(out, 'trim', [dx, dz], [cap[k], cap[k + 1]].map(([y, q]) => [y, q, q]), n, k % 2 ? darkGrey : white, rot);
    else lathe(out, 'trim', [dx, dz], [[22.85, 0.95, 0.95], [24.3, 0, 0]], 6, white);
    if (detail > 0) lathe(out, 'trim', [dx, dz], [[24.25, 0.2, 0.2], [24.5, 0.2, 0.2], [24.65, 0, 0]], 6, white);
    if (detail > 0) cross(dx, 24.5, dz, 1.1, darkGrey);
  }
  box('base', G0 - 0.1, FOOT, -7.6, B1 + 0.1, 0.35, GZ + 0.12, darkGrey);
}
export const buildMaster = layered((out) => make(out, 2), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
