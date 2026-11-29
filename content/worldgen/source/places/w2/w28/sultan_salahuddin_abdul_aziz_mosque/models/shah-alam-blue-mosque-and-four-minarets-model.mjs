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
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  whiteTrim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.9 },
  pale: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  blue: { slot: 'roof', graph: 'tile_glazed', roughness: 0.81 },
  light: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  lattice: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.6 },
};
const y = site.grade;
const C = {
  body: rgb('e0dbce'),
  bright: rgb('ede8dd'),
  trim: rgb('cfc8bc'),
  blue: rgb('344f95'),
  deep: rgb('2c3a72'),
  terrace: rgb('a9a597'),
  cold: rgb('9fabaa'),
  glass: rgb('506b83'),
};
function pavilion(out, detail) {
  const { ring, head } = site.prayer;
  extrude(out, 'white', ring, y + 6.02, y + 34.2, C.body, { topSlot: 'light', topColor: C.cold });
  extrude(out, 'white', head, y + 32.5, y + 43.08, C.body, {
    topSlot: 'light',
    topColor: C.bright,
  });
  extrude(out, 'white', site.domeRing, y + 37.7, y + site.spring, C.body, {
    topSlot: 'light',
    topColor: C.bright,
  });
  if (!detail) return;
  for (const profile of [ring, head]) {
    const upper = outwardRing(profile);
    for (const [i, p] of upper.entries()) {
      const W = wallFace(p, upper[(i + 1) % upper.length]);
      const lower = profile === ring ? y + 15.34 : y + 35.18,
        higher = profile === ring ? y + 32.1 : y + 41.8;
      quad4(
        out,
        'glass',
        W.P(1.16, lower, 0.023),
        W.P(W.length - 1.16, lower, 0.023),
        W.P(W.length - 1.16, higher, 0.023),
        W.P(1.16, higher, 0.023),
        C.glass,
      );
      if (detail >= 2) {
        for (let k = 3.2; k < W.length - 2; k += 3.37)
          fbox(
            out,
            'whiteTrim',
            W,
            k - 0.22,
            k + 0.22,
            lower - 0.21,
            higher + 0.18,
            0.019,
            0.16,
            C.bright,
          );
      }
    }
  }
}
function dome(out, detail) {
  const r = site.radius,
    base = y + site.spring,
    h = site.crest - site.spring,
    n = [4, 7, 16, 25][detail],
    sides = [16, 26, 40, 64][detail];
  const surface = (t) => (t === 1 ? 0 : r * Math.sqrt(1 - t * t) * (1 + 0.085 * t));
  const rings = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * 0.5 * i) / n,
      t = Math.sin(a),
      w = surface(i === n ? 1 : t);
    return [base + h * t, w, w];
  });
  lathe(out, 'blue', site.dome, rings, sides, C.blue);
  if (!detail) return;
  const point = (angle, t) => {
    const radius = surface(t) + 0.067;
    return [
      site.dome[0] + Math.cos(angle) * radius,
      base + h * t,
      site.dome[1] + Math.sin(angle) * radius,
    ];
  };
  const lines = detail === 1 ? 10 : 22,
    steps = detail === 1 ? 9 : 32;
  for (const turn of [-1, 1]) {
    for (let j = 0; j < lines; j++) {
      const phase = (2 * Math.PI * j) / lines;
      for (let i = 0; i < steps; i++) {
        const t = (i * 0.984) / steps,
          u = ((i + 1) * 0.984) / steps;
        const a = phase + turn * 0.98 * t,
          b = phase + turn * 0.98 * u,
          w = detail === 1 ? 0.008 : 0.005;
        quad4(
          out,
          'lattice',
          point(a + w, t),
          point(a - w, t),
          point(b - w, u),
          point(b + w, u),
          C.bright,
        );
      }
    }
  }
}

function minaret(out, t, detail) {
  const n = [8, 8, 18, 24][detail],
    r = t.r,
    h = t.height;
  const profile = [
    [0, r],
    [12, r * 0.86],
    [16, r * 0.44],
    ...[0.37, 0.53, 0.69].flatMap((f) => [
      [h * f - 1.23, r * 0.4],
      [h * f - 0.58, r * 0.63],
      [h * f + 0.53, r * 0.63],
      [h * f + 1.06, r * 0.39],
    ]),
    [h - 27.1, r * 0.44],
    [h - 23.0, r * 0.61],
  ];
  const low = detail
    ? profile
    : [profile[0], profile[2], profile[6], profile[10], profile[14], profile.at(-1)];
  const rings = low.map(([level, w]) => [y + level, w, w]);
  lathe(out, 'white', t.center, rings, n, C.bright, { capTop: false });
  lathe(
    out,
    'blue',
    t.center,
    [
      [y + h - 23, r * 0.61, r * 0.61],
      [y + h - 18.04, r * 0.47, r * 0.47],
      [y + h - 4.18, r * 0.19, r * 0.19],
      [y + h, 0, 0],
    ],
    n,
    C.deep,
  );
  if (detail)
    for (const f of [0.37, 0.53, 0.69]) {
      lathe(
        out,
        'blue',
        t.center,
        [
          [y + h * f - 0.34, r * 0.655, r * 0.655],
          [y + h * f + 0.05, r * 0.655, r * 0.655],
        ],
        n,
        C.deep,
        { capTop: false },
      );
    }
}

function galleries(out, detail) {
  extrude(out, 'pale', site.outline, site.foundation, y + 5.99, C.terrace, {
    holes: site.standingCourts,
    topSlot: 'light',
    topColor: C.cold,
  });
  if (!detail) return;
  for (const p of site.regions) {
    if (detail === 1 && p.kind === 'canopy') continue;
    const h = p.kind === 'canopy' ? y + 10.24 : y + 12.62;
    extrude(
      out,
      p.kind === 'canopy' ? 'light' : 'white',
      p.ring,
      p.kind === 'canopy' ? h - 0.37 : y + 6.0,
      h,
      C.body,
    );
    if (detail >= 2 && p.kind === 'canopy') {
      const rim = outwardRing(p.ring);
      const w = wallFace(rim[0], rim[1]),
        u = w.length * 0.5;
      if (w.length > 0.85)
        fbox(out, 'whiteTrim', w, u - 0.13, u + 0.13, y + 5.99, h - 0.37, -0.27, -0.03, C.bright);
    }
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  galleries(out, detail);
  pavilion(out, detail);
  dome(out, detail);
  for (const t of site.towers) minaret(out, t, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
