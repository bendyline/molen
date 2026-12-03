import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  opening: { slot: 'window', localRef: 'palette:#342e28', roughness: 0.94 },
};
const tones = { warm: rgb('aaa08c'), sand: rgb('b8aa8d'), grey: rgb('a89f8b') };
const light = rgb('c1b8a0'),
  dark = rgb('463e32'),
  low = rgb('8e8777'),
  slate = rgb('666863');
const xyz = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
const sample = ([a, b], [x, z], f) => [a + (x - a) * f, b + (z - b) * f];
const across = (p, o, v) => (p[0] - o[0]) * v[0] + (p[1] - o[1]) * v[1];
const rings = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const cap = (out, slot, r, holes, fy, color) =>
  out.addCap(slot, 'metric:uv', r, holes, fy, [0, 1, 0], (p) => p, color);

function nave(out, s, level, tone) {
  const { origin, cross, min, max, mid, eave, rise } = s.naveRoof;
  const H = (p) => {
    const v = across(p, origin, cross);
    return eave + rise * Math.max(0, 1 - Math.abs(v - mid) / Math.max(mid - min, max - mid));
  };
  for (const [r, ...holes] of s.body) {
    extrude(out, 'stone', r, s.foundation, eave, tone, { holes, top: false });
    const boundary = outwardRing(r);
    for (const [i, p] of boundary.entries()) {
      const q = boundary[(i + 1) % boundary.length],
        f = wallFace(p, q);
      const a = across(p, origin, cross),
        b = across(q, origin, cross),
        t = (mid - a) / (b - a);
      const cuts = t > 0.0001 && t < 0.9999 ? [p, sample(p, q, t), q] : [p, q];
      for (let j = 0; j < cuts.length - 1; j++) {
        const a = cuts[j],
          b = cuts[j + 1];
        const A = xyz(a, eave),
          B = xyz(b, eave),
          aH = xyz(a, H(a)),
          bH = xyz(b, H(b));
        if (bH[1] - B[1] > 0.0001) tri(out, 'stone', A, B, bH, tone);
        if (aH[1] - A[1] > 0.0001) tri(out, 'stone', A, bH, aH, tone);
      }
      if (!level || f.length < 4.15) continue;
      fbox(out, 'trim', f, 0.01, f.length - 0.01, eave - 0.39, eave - 0.16, -0.047, 0.088, light);
      const n = Math.max(1, Math.round(f.length / (level > 1 ? 4.04 : 6.1)));
      for (let j = 0; j < n; j++) {
        const u = (f.length * (j + 0.5)) / n;
        const door = j === 0 && Math.abs(f.normal[0] + s.naveRoof.axis[0]) < 0.21;
        opening(
          out,
          f,
          u,
          s.grade + (door ? 0.015 : 2.55),
          door ? 1.35 : 0.56,
          door ? 2.26 : 1.86,
          {
            head: 'round',
            glassSlot: 'opening',
            glass: dark,
            frame: light,
            frameWidth: level > 1 ? 0.14 : 0,
            frameDepth: 0.15,
            sill: !door && level > 1,
          },
        );
      }
    }
    if (level > 1) {
      for (const f of rings(r)) {
        if (f.length > 4)
          fbox(
            out,
            'base',
            f,
            0.025,
            f.length - 0.025,
            s.foundation,
            s.grade + 0.47,
            -0.05,
            0.05,
            low,
          );
      }
    }
  }
  for (const [r, ...holes] of s.roof) cap(out, 'roof', r, holes, H, slate);
}

function apse(out, p, s, level, tone) {
  const r = outwardRing(p.ring);
  const ring = r.map((q) => q.slice());
  extrude(out, 'stone', ring, s.foundation, p.eave, tone, {
    holes: p.holes,
    top: true,
    topSlot: 'roof',
    topColor: slate,
  });
  const tip = xyz(p.roofPeak, p.eave + p.rise);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    tri(out, 'roof', xyz(a, p.eave + 0.02), xyz(b, p.eave + 0.02), tip, slate);
    const f = wallFace(a, b);
    if (!level || f.length < 0.54) continue;
    fbox(
      out,
      'trim',
      f,
      0.016,
      f.length - 0.016,
      p.eave - 0.31,
      p.eave - 0.11,
      -0.019,
      0.073,
      light,
    );
    if (i % 2 === 0 && level > 1 && f.length > 1.03) {
      const w = Math.min(0.5, f.length * 0.48);
      opening(out, f, f.length * 0.5, p.eave - 2.44, w, 1.63, {
        head: 'round',
        glassSlot: 'opening',
        glass: dark,
        frame: light,
        d: 0.032,
        frameWidth: 0.091,
        frameDepth: 0.09,
        sill: false,
      });
    }
  }
}

function archPanel(out, f, u, w, low, high, level, tone, { bottom = 0.06, thickness = 0.48 } = {}) {
  const l = u - w * 0.5,
    r = u + w * 0.5,
    step = low + bottom,
    spring = high - w * 0.5 - 0.18;
  const points = roundArch(w * 0.5, level > 1 ? 7 : 3).map(([x, y]) => [u + x, spring + y]);
  fbox(out, 'stone', f, l, r, low, step, -thickness, 0, tone);
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = points[i],
      [c, d] = points[i + 1];
    quad4(out, 'stone', f.P(a, b), f.P(c, d), f.P(c, high), f.P(a, high), tone);
    quad4(out, 'trim', f.P(c, d), f.P(a, b), f.P(a, b, -thickness), f.P(c, d, -thickness), light);
  }
  quad4(
    out,
    'stone',
    f.P(l, step, -thickness),
    f.P(l, step),
    f.P(l, spring),
    f.P(l, spring, -thickness),
    tone,
  );
  quad4(
    out,
    'stone',
    f.P(r, step),
    f.P(r, step, -thickness),
    f.P(r, spring, -thickness),
    f.P(r, spring),
    tone,
  );
}

function campanile(out, t, level, tone) {
  const eave = t.top - t.rise;
  const bottom = t.floor + (eave - t.floor) * (t.stages > 4 ? 0.22 : 0.42);
  const outside = rings(t.foot),
    step = (eave - bottom) / t.stages;
  if (!level) {
    extrude(out, 'stone', t.foot, t.bottom, eave, tone);
  } else {
    extrude(out, 'stone', t.foot, t.bottom, bottom, tone);
    for (let i = 0; i < t.stages; i++) {
      const low = bottom + i * step,
        high = low + step * 0.89;
      for (const f of outside) {
        if (f.length < 1.72) {
          fbox(out, 'stone', f, 0, f.length, low, high, -0.46, 0, tone);
          continue;
        }
        const n = t.stages > 4 && i > 0 && f.length > 2.32 ? 2 : 1,
          w = Math.min((f.length / (n + 1)) * 0.65, step * 0.43);
        const span = f.length / n;
        for (let b = 0; b < n; b++) {
          const u = b * span,
            C = u + span * 0.5;
          fbox(out, 'stone', f, u, C - w * 0.5, low, high, -0.49, 0, tone);
          fbox(out, 'stone', f, C + w * 0.5, u + span, low, high, -0.49, 0, tone);
          archPanel(out, f, C, w, low, high, level, tone);
        }
      }
      extrude(out, 'trim', t.foot, high - 0.039, low + step + 0.015, light);
    }
    if (level > 1) {
      for (const f of outside) {
        if (f.length < 2.1) continue;
        opening(out, f, f.length * 0.5, t.floor + 1.73, 0.47, 1.39, {
          head: 'round',
          glassSlot: 'opening',
          glass: dark,
          frame: light,
          frameWidth: 0.08,
          frameDepth: 0.1,
          sill: false,
        });
      }
    }
  }
  const roof = outwardRing(t.roof),
    top = xyz(t.center, t.top);
  cap(out, 'roof', roof, [], () => eave, slate);
  for (const [i, p] of roof.entries())
    tri(out, 'roof', xyz(p, eave), xyz(roof[(i + 1) % roof.length], eave), top, slate);
}

function porch(out, p, level, tone) {
  for (const [r, ...holes] of p.roof) cap(out, 'roof', r, holes, () => p.top, slate);
  const [a, , b] = p.box,
    length = b - a;
  const south = p.facadeSide === 'south';
  const f = facade(
      p.corner,
      p.axis.map((v) => v * (south ? 1 : -1)),
    ),
    n = level ? Math.max(2, Math.round(length / 3.65)) : 2;
  const scale = Math.max(1.25, length / n);
  for (let i = 0; i < n; i++) {
    const u = (south ? 0 : -length) + ((i + 0.5) * length) / n,
      w = Math.min(scale * 0.71, 2.64),
      l = u - (length / n) * 0.5,
      h = u + (length / n) * 0.5;
    fbox(out, 'stone', f, l, u - w * 0.5, p.floor - 0.55, p.top, -0.62, 0, tone);
    fbox(out, 'stone', f, u + w * 0.5, h, p.floor - 0.55, p.top, -0.62, 0, tone);
    archPanel(out, f, u, w, p.floor, p.top, level, tone, { thickness: 0.62 });
  }
}

function bellGable(out, p, level, tone) {
  const f = facade(p.origin, p.along),
    l = -p.width * 0.5,
    h = p.width * 0.5;
  const low = p.low - 0.15,
    top = p.top - 0.52,
    step = p.width / p.bays;
  for (let i = 0; i < p.bays; i++) {
    const u = l + (i + 0.5) * step,
      w = step * 0.68;
    fbox(out, 'stone', f, l + i * step, u - w * 0.5, low, top, -0.39, 0.08, tone);
    fbox(out, 'stone', f, u + w * 0.5, l + (i + 1) * step, low, top, -0.39, 0.08, tone);
    archPanel(out, f, u, w, low, top, level, tone, { thickness: 0.39 });
  }
  tri(out, 'stone', f.P(l, top, 0.04), f.P(h, top, 0.04), f.P(0, p.top, 0.04), tone);
  quad4(
    out,
    'roof',
    f.P(l, top, 0.13),
    f.P(0, p.top, 0.13),
    f.P(0, p.top, -0.53),
    f.P(l, top, -0.53),
    slate,
  );
  quad4(
    out,
    'roof',
    f.P(0, p.top, 0.13),
    f.P(h, top, 0.13),
    f.P(h, top, -0.53),
    f.P(0, p.top, -0.53),
    slate,
  );
}

export function buildChurch(mesh, site, level) {
  const out = withFootprintCaps(mesh),
    tone = tones[site.tone];
  nave(out, site, level, tone);
  for (const p of site.apses) apse(out, p, site, level, tone);
  if (site.tower) campanile(out, site.tower, level, tone);
  if (site.porch) porch(out, site.porch, level, tone);
  if (site.bell) bellGable(out, site.bell, level, tone);
}
