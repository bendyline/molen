import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  timber: { slot: 'window', graph: 'wood_vertical', roughness: 0.94 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
};

const white = rgb('ddd9cb');
const warm = rgb('c79177');
const shadow = rgb('c2beae');
const dark = rgb('413d37');
const rock = rgb('9f9989');
const gold = rgb('a59255');
const tile = {
  lead: rgb('566064'),
  charcoal: rgb('484949'),
  green: rgb('42664c'),
  copper: rgb('628078'),
};
const plan = ([x, , z]) => [x, z];
const point = ([x, z], y) => [x, y, z];
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const roofColor = (color) => tile[color] ?? tile.lead;

function cross(out, at, y, h, detail) {
  const f = facade(at, [1, 0]);
  const w = h * 0.046;
  fbox(out, 'iron', f, -w, w, y, y + h, -w, w, gold);
  fbox(out, 'iron', f, -h * 0.28, h * 0.28, y + h * 0.57, y + h * 0.57 + 2 * w, -w, w, gold);
  if (detail > 1) {
    fbox(out, 'iron', f, -h * 0.16, h * 0.16, y + h * 0.79, y + h * 0.79 + w, -w, w, gold);
    fbox(out, 'iron', f, -h * 0.22, h * 0.22, y + h * 0.205, y + h * 0.205 + w, -w, w, gold);
  }
}

function cupola(out, d, detail) {
  const { center, base, height, drum, radius, color, profile } = d;
  const slices = [8, 14, 20, 30][detail],
    r = radius;
  const neck = base + drum;
  tower(out, 'lime', center, r * 0.74, slices, base, neck, white);
  tower(out, 'stone', center, r * 0.81, slices, neck - 0.2, neck + 0.045, shadow);
  if (detail)
    for (let i = 0, n = detail > 1 ? 8 : 4; i < n; i++) {
      const a = ((2 * i + 1) * Math.PI) / n;
      const f = facade(center, [Math.cos(a), Math.sin(a)]);
      const f1 = facade(plan(f.P(0, 0, -r * 0.75)), [-f.along[0], -f.along[1]]);
      const w = Math.min(r * 0.34, 0.57);
      opening(out, f1, 0, base + drum * 0.28, w, drum * 0.5, {
        head: 'round',
        glassSlot: 'timber',
        frameSlot: 'lime',
        glass: dark,
        frame: white,
        d: 0.015,
        frameWidth: 0,
        sill: false,
      });
    }
  const shape =
    profile === 'helmet'
      ? [
          [0, 0.78],
          [0.23, 1],
          [0.46, 0.9],
          [0.66, 0.64],
          [0.84, 0.36],
          [1, 0.11],
        ]
      : [
          [0, 0.73],
          [0.23, 1],
          [0.43, 0.94],
          [0.62, 0.67],
          [0.83, 0.29],
          [1, 0.092],
        ];
  lathe(
    out,
    'roof',
    center,
    shape.map(([t, a]) => [neck + t * height, a * r, a * r]),
    slices,
    roofColor(color),
  );
  cross(out, center, neck + height, Math.max(0.63, r * 0.62), detail);
}

function tiledVolume(out, b, detail) {
  const y = b.eaves;
  extrude(out, 'lime', b.ring, b.base, y, b.wallColor === 'warm' ? warm : white, { top: false });
  const edges = faces(b.ring);
  for (const f of edges) {
    const l = f.length;
    if (l < 1.84) continue;
    if (detail) fbox(out, 'stone', f, 0, l, b.base + 0.05, b.base + 0.49, -0.018, 0.062, rock);
    if (l > 3 && detail)
      fbox(out, 'lime', f, 0.07, l - 0.07, y - 0.25, y - 0.03, -0.013, 0.093, shadow);
    if (!detail || l < 2.6) continue;
    const isFront = b.entrance && f.normal.reduce((sum, x, i) => sum + x * b.entrance[i], 0) > 0.87;
    const windows = Math.max(1, Math.round(l / (detail === 1 ? 6.4 : 3.85)));
    for (let i = 0; i < windows; i++) {
      const u = (l * (i + 0.5)) / windows;
      if (isFront && i === Math.floor(windows * 0.5))
        opening(
          out,
          f,
          u,
          b.base + 0.67,
          Math.min(1.54, l * 0.44),
          Math.min(2.79, (y - b.base) * 0.56),
          {
            head: 'round',
            glassSlot: 'timber',
            frameSlot: 'stone',
            glass: dark,
            frame: shadow,
            frameWidth: detail > 1 ? 0.11 : 0,
            sill: false,
          },
        );
      else
        opening(out, f, u, y - 2.39, Math.min(0.69, l * 0.25), 1.48, {
          head: 'round',
          glassSlot: 'timber',
          frameSlot: 'lime',
          glass: dark,
          frame: shadow,
          frameWidth: 0,
          sill: false,
        });
      if (detail > 1 && b.relief && l > 4.5) {
        const rib = Math.min(0.19, l / 34);
        for (const edge of [u - l / (windows * 2) + 0.13, u + l / (windows * 2) - 0.13])
          fbox(
            out,
            'lime',
            f,
            edge - rib * 0.5,
            edge + rib * 0.5,
            b.base + 0.55,
            y - 0.25,
            -0.01,
            0.17,
            shadow,
          );
      }
    }
  }
  for (const p of b.roofPanels) {
    const yAt = ([x, z]) => {
      const t = (x - b.roofOrigin[0]) * b.roofNormal[0] + (z - b.roofOrigin[1]) * b.roofNormal[1];
      return y + b.rise * Math.max(0, 1 - Math.abs(t - b.ridge) / b.half);
    };
    const ring = outwardRing(p);
    if (!out.addCap('roof', '', ring, [], yAt, [0, 1, 0], (p) => p, roofColor(b.color)))
      throw Error('Pskov roof cut failed');
    for (const f of faces(ring)) {
      // The roof halves meet at the ridge, where there is no exposed gable edge.
      const A = f.origin,
        B = plan(f.P(f.length, 0)),
        ya = yAt(A),
        yb = yAt(B);
      if (Math.min(ya, yb) > y + b.rise - 0.008) continue;
      if (ya > y + 0.005 && yb > y + 0.005)
        quad4(out, 'lime', point(A, y), point(B, y), point(B, yb), point(A, ya), white);
      else if (ya > y + 0.005) tri(out, 'lime', point(A, y), point(B, y), point(A, ya), white);
      else if (yb > y + 0.005) tri(out, 'lime', point(A, y), point(B, y), point(B, yb), white);
    }
  }
  if (b.scallops)
    for (const f of edges) {
      if (
        f.length < 7.5 ||
        Math.abs(f.normal[0] * b.entrance[0] + f.normal[1] * b.entrance[1]) < 0.79
      )
        continue;
      const stride = f.length / b.scallops;
      const arc = roundArch(stride * 0.456, detail > 1 ? 8 : 4);
      for (let i = 0; i < b.scallops; i++)
        for (let j = 0; j + 1 < arc.length; j++) {
          const u = (i + 0.5) * stride;
          const [a, p] = arc[j],
            [r, q] = arc[j + 1];
          const x = u + a,
            z = u + r,
            h = y + p * 0.54,
            k = y + q * 0.54;
          if (h > y + 0.005 && k > y + 0.005)
            quad4(
              out,
              'lime',
              f.P(x, y - 0.076, 0.027),
              f.P(z, y - 0.076, 0.027),
              f.P(z, k, 0.027),
              f.P(x, h, 0.027),
              white,
            );
          else if (h > y + 0.005)
            tri(out, 'lime', f.P(x, y, 0.027), f.P(z, y, 0.027), f.P(x, h, 0.027), white);
          else if (k > y + 0.005)
            tri(out, 'lime', f.P(x, y, 0.027), f.P(z, y, 0.027), f.P(z, k, 0.027), white);
          quad4(
            out,
            'roof',
            f.P(x, h, 0.12),
            f.P(z, k, 0.12),
            f.P(z, k, -0.29),
            f.P(x, h, -0.29),
            roofColor(b.color),
          );
        }
    }
}

function belfryWall(out, f, start, end, y, top, near, far, openings, detail) {
  const n = openings,
    stride = (end - start) / n,
    span = stride * 0.65;
  const arc = roundArch(span * 0.5, detail > 1 ? 8 : 5);
  const spring = top - span * 0.67;
  for (let i = 0; i < n; i++) {
    const at = start + stride * (i + 0.5),
      l = at - span * 0.5,
      r = at + span * 0.5;
    if (i === 0) fbox(out, 'lime', f, start, l, y, top, near, far, white);
    fbox(out, 'lime', f, r, i + 1 === n ? end : at + stride - span * 0.5, y, top, near, far, white);
    for (let j = 0; j + 1 < arc.length; j++) {
      const [u, a] = arc[j],
        [v, b] = arc[j + 1];
      const ax = at + u,
        bx = at + v,
        ay = spring + a,
        by = spring + b;
      quad4(
        out,
        'lime',
        f.P(ax, ay, far),
        f.P(bx, by, far),
        f.P(bx, top, far),
        f.P(ax, top, far),
        white,
      );
      quad4(
        out,
        'lime',
        f.P(bx, by, near),
        f.P(ax, ay, near),
        f.P(ax, top, near),
        f.P(bx, top, near),
        shadow,
      );
      quad4(
        out,
        'stone',
        f.P(ax, ay, near),
        f.P(bx, by, near),
        f.P(bx, by, far),
        f.P(ax, ay, far),
        shadow,
      );
      quad4(
        out,
        'lime',
        f.P(ax, top, far),
        f.P(bx, top, far),
        f.P(bx, top, near),
        f.P(ax, top, near),
        white,
      );
    }
    if (detail > 1) {
      const center = plan(f.P(at, 0, (near + far) * 0.5)),
        m = span * 0.235;
      lathe(
        out,
        'iron',
        center,
        [
          [spring - 0.33, m, m],
          [spring - 0.16, m * 0.82, m * 0.82],
          [spring + 0.3, m * 0.52, m * 0.52],
        ],
        8,
        rock,
        { capBottom: true },
      );
    }
  }
}

function belfry(out, b, detail) {
  if (b.kind === 'screen') {
    const f = facade(b.origin, b.axis);
    fbox(out, 'lime', f, -b.half, b.half, b.base, b.openBase, -b.depth, b.depth, white);
    belfryWall(out, f, -b.half, b.half, b.openBase, b.top, -b.depth, b.depth, b.bays, detail);
    fbox(
      out,
      'roof',
      f,
      -b.half - 0.19,
      b.half + 0.19,
      b.top - 0.015,
      b.top + 0.29,
      -b.depth - 0.13,
      b.depth + 0.13,
      roofColor(b.color),
    );
    return;
  }
  extrude(out, 'lime', b.ring, b.base, b.openBase, white);
  for (const f of faces(b.openRing ?? b.ring)) {
    if (f.length < 1.9) continue;
    belfryWall(out, f, 0, f.length, b.openBase, b.top, -0.41, 0, 1, detail);
    fbox(out, 'stone', f, 0, f.length, b.openBase - 0.41, b.openBase - 0.19, -0.015, 0.14, shadow);
  }
  extrude(out, 'lime', b.ring, b.top - 0.015, b.top + 0.29, white);
  if (b.spireHeight) {
    const roof = outwardRing(b.openRing);
    const apex = point(b.center, b.top + b.spireHeight);
    for (let i = 0; i < roof.length; i++) {
      const a = point(roof[i], b.top + 0.25),
        c = point(roof[(i + 1) % roof.length], b.top + 0.25);
      tri(out, 'roof', a, c, apex, roofColor(b.color));
    }
    cross(out, b.center, apex[1], 0.72, detail);
  }
}

export function buildPskov(target, s, detail) {
  const out = withFootprintCaps(target);
  for (const b of s.volumes) tiledVolume(out, b, detail);
  for (const d of s.domes) cupola(out, d, detail);
  for (const b of s.belfries) belfry(out, b, detail);
  for (const w of s.walls) {
    const f = wallFace(w.a, w.b);
    fbox(out, 'stone', f, 0, f.length, w.y, w.y + w.h, -w.width * 0.5, w.width * 0.5, rock);
  }
}
