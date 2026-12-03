import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.38, metallic: 0.11 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.12 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.67, metallic: 0.23 },
  concrete: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.9 },
  finial: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.6, metallic: 0.29 },
};

const g = site.grade;
const F = facade(site.origin, site.axis);
const concrete = rgb('a99e89');
const pale = rgb('dad7ca');
const bronze = rgb('b59b77');
const glass = rgb('566b74');
const shade = rgb('455560');
const steel = rgb('82867c');
const lowGlass = rgb('718186');
const mix = (a, b, t) => a + (b - a) * t;
const vertex = (u, v, h) => F.P(u, g + h, v);
const point = ([x, z], y) => [x, y, z];

function rect(w, d) {
  return [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ].map(([u, v]) => vertex(u, v, 0).filter((_, i) => i !== 1));
}

function corner(w, d, r, i, n) {
  const start = (i * Math.PI) / 2;
  const cx = (i === 0 || i === 3 ? 1 : -1) * (w - r);
  const cz = (i <= 1 ? 1 : -1) * (d - r);
  return Array.from({ length: n + 1 }, (_, j) => {
    const a = start + (j * Math.PI * 0.5) / n;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  });
}

function envelope(w, d, r, n) {
  const uv = Array.from({ length: 4 }, (_, i) => corner(w, d, r, i, n)).flat();
  return outwardRing(uv.map(([u, v]) => vertex(u, v, 0).filter((_, i) => i !== 1)));
}

function curtain(out, W, h0, h1, tint, columns) {
  const a = 0,
    b = W.length;
  out.addQuad(
    'glass',
    'metric:uv',
    [W.P(a, g + h0), W.P(b, g + h0), W.P(b, g + h1), W.P(a, g + h1)],
    [W.normal[0], 0, W.normal[1]],
    [
      [0, h0 / 3.63],
      [columns, h0 / 3.63],
      [columns, h1 / 3.63],
      [0, h1 / 3.63],
    ],
    tint,
  );
}

function courses(out, ring, h0, h1, tint) {
  const outline = outwardRing(ring);
  for (let i = 0; i < outline.length; i++) {
    const W = wallFace(outline[i], outline[(i + 1) % outline.length]);
    curtain(out, W, h0, h1, tint, Math.max(1, Math.round(W.length / 2.71)));
  }
}

function face(p, v, i, h, w, d) {
  if (i === 0) return vertex(p * w, d + v, h);
  if (i === 1) return vertex(w + v, -p * d, h);
  if (i === 2) return vertex(-p * w, -d - v, h);
  return vertex(-w - v, p * d, h);
}

function bronzeFrames(out, halfWidth, halfDepth, level) {
  const band = (i, a, b, lo, hi, d) =>
    quad4(
      out,
      'bronze',
      face(a, d, i, lo, halfWidth, halfDepth),
      face(b, d, i, lo, halfWidth, halfDepth),
      face(b, d, i, hi, halfWidth, halfDepth),
      face(a, d, i, hi, halfWidth, halfDepth),
      bronze,
    );
  for (let i = 0; i < 4; i++) {
    band(i, -0.47, -0.35, 24.4, 289.3, 0.075);
    band(i, 0.35, 0.47, 24.4, 289.3, 0.075);
    for (const h of [90.05, 151.42, 217.93]) {
      band(i, -0.47, 0.47, h, h + (level ? 2.34 : 1.66), 0.081);
    }
    for (const [lo, hi, w] of [
      [289.28, 293.48, 0.47],
      [293.48, 297.63, 0.4],
      [297.63, 301.07, 0.32],
      [301.07, 303.54, 0.22],
    ]) {
      band(i, -w, w, lo, hi, 0.081);
    }
    if (level >= 2) {
      for (let y = 25.05; y < 294; y += level === 3 ? 10.88 : 21.76) {
        const P = (a, h, d) => face(a, d, i, h, halfWidth, halfDepth);
        for (const a of [-0.407, 0.407]) {
          const strip = 0.019;
          quad4(
            out,
            'trim',
            P(a - strip, y, 0.088),
            P(a + strip, y, 0.088),
            P(a + strip, y + 1.21, 0.088),
            P(a - strip, y + 1.21, 0.088),
            pale,
          );
        }
      }
    }
  }
}

function balconies(out, level) {
  if (!level) return;
  const { halfWidth: w, halfDepth: d, corner: r } = site.shaft;
  const n = level === 3 ? 6 : level === 2 ? 4 : 2;
  const spacing = level === 1 ? 14.52 : level === 2 ? 7.26 : 3.63;
  for (let i = 0; i < 4; i++) {
    const arc = corner(w + 0.74, d + 0.74, r + 1.28, i, n);
    for (let h = 30.8; h < 319; h += spacing) {
      for (let j = 1; j < arc.length; j++) {
        const [a, b] = arc[j - 1],
          [c, e] = arc[j];
        quad4(
          out,
          'trim',
          vertex(a, b, h),
          vertex(a, b, h + 0.32),
          vertex(c, e, h + 0.32),
          vertex(c, e, h),
          pale,
        );
        if (level >= 2) {
          const a1 = mix(a, 0, 0.056),
            b1 = mix(b, 0, 0.056),
            c1 = mix(c, 0, 0.056),
            e1 = mix(e, 0, 0.056);
          quad4(
            out,
            'concrete',
            vertex(c, e, h + 0.32),
            vertex(a, b, h + 0.32),
            vertex(a1, b1, h + 0.32),
            vertex(c1, e1, h + 0.32),
            concrete,
          );
        }
      }
    }
  }
}

function podium(out, level) {
  const ring = outwardRing(site.outline);
  extrude(out, 'concrete', ring, site.foundation, g + 0.24, concrete);
  courses(out, ring, 0.21, site.podium.roof, lowGlass);
  const roof = site.podium.roof;
  if (
    !out.addCap(
      'concrete',
      'palette:#ffffff',
      ring,
      [],
      () => g + roof,
      [0, 1, 0],
      (p) => p,
      concrete,
    )
  ) {
    throw Error('Cannot close Elite Residence podium');
  }
  if (!level) return;
  for (let i = 0; i < ring.length; i++) {
    const W = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const L = W.length;
    const n = Math.max(1, Math.round(L / (level === 1 ? 4.54 : 2.71)));
    for (let j = 0; j <= n; j++) {
      const u = (L * j) / n;
      fbox(
        out,
        'bronze',
        W,
        Math.max(0, u - 0.13),
        Math.min(L, u + 0.13),
        g + 0.21,
        g + roof - 0.04,
        0.022,
        0.19,
        bronze,
      );
    }
    fbox(
      out,
      'trim',
      W,
      0,
      L,
      g + site.podium.floor - 0.13,
      g + site.podium.floor + 0.27,
      0.012,
      0.218,
      pale,
    );
  }
}

function crown(out, level) {
  const c = site.crown;
  const n = level >= 2 ? 7 : level === 1 ? 5 : 3;
  const height = (t) => mix(c.bottom, c.deck, t);
  const extents = (t) => c.base.map((w, i) => c.top[i] + (w - c.top[i]) * Math.pow(1 - t, 2.14));
  const p = (i, u, t, d = 0) => {
    const [w, r] = extents(t);
    return face(u, d, i, height(t), w, r);
  };
  for (let i = 0; i < 4; i++) {
    const corner = Array.from({ length: n + 1 }, (_, j) => p(i, 1, j / n));
    corner.push(face(1, 0.13, i, c.frameTop, c.top[0], c.top[1]));
    beamPath(out, 'trim', corner, level ? 0.72 : 0.56, 0.59, pale);
    const arch = Array.from({ length: n + 1 }, (_, j) => {
      const u = (2 * j) / n - 1;
      return face(
        u,
        0.05,
        i,
        c.bottom + 5.42 * Math.sqrt(Math.max(0, 1 - u * u)),
        c.base[0],
        c.base[1],
      );
    });
    beamPath(out, 'trim', arch, level ? 0.62 : 0.54, 0.44, pale);
    if (level) {
      for (let row = 1; row <= n; row++) {
        const low = 0.11 + (0.84 * (row - 1)) / n,
          high = 0.11 + (0.84 * row) / n;
        const steps = level === 3 ? 6 : level === 2 ? 4 : 3;
        for (let j = 0; j < steps; j++) {
          const a = (2 * j) / steps - 1,
            b = (2 * (j + 1)) / steps - 1;
          beam(out, 'trim', p(i, a, low), p(i, b, high), 0.34, 0.29, pale);
          beam(out, 'trim', p(i, b, low), p(i, a, high), 0.34, 0.29, pale);
        }
      }
    } else {
      beam(out, 'trim', p(i, -0.91, 0.16), p(i, 0.91, 0.89), 0.32, 0.27, pale);
      beam(out, 'trim', p(i, 0.91, 0.16), p(i, -0.91, 0.89), 0.32, 0.27, pale);
    }
  }
  const inner = c.top.map((w) => w * 0.69);
  courses(out, rect(...inner), c.bottom + 0.2, c.deck + 0.03, shade);
  const footprint = rect(...c.top);
  extrude(out, 'trim', footprint, g + c.deck - 0.33, g + c.deck + 0.52, pale);
  extrude(out, 'trim', footprint, g + c.deck - 4.7, g + c.deck - 4.22, pale, { top: false });
  const C = c.finial;
  const globe = [
    [c.deck + 0.46, 0.62],
    [c.deck + 1.23, 1.52],
    [c.deck + 2.11, 1.73],
    [c.deck + 3.04, 1.48],
    [c.deck + 3.79, 0.55],
  ];
  const layers = globe.map(([h, r]) => [g + h, r, r]);
  lathe(out, 'finial', C, layers, level >= 2 ? 16 : 8, steel);
  lathe(
    out,
    'finial',
    C,
    [
      [g + c.deck + 3.6, 0.31, 0.31],
      [g + c.deck + 4.38, 0.51, 0.51],
      [g + c.deck + 5.04, 0.68, 0.68],
      [g + c.deck + 5.63, 0.34, 0.34],
    ],
    8,
    steel,
  );
  lathe(
    out,
    'finial',
    C,
    [
      [g + c.deck + 5.48, 0.18, 0.18],
      [g + 377.97, 0.076, 0.076],
      [g + c.peak, 0.036, 0.036],
    ],
    8,
    steel,
  );
}

function build(out, level) {
  const model = withFootprintCaps(out);
  const s = site.shaft;
  const shaftFootprint = envelope(s.halfWidth, s.halfDepth, s.corner, level >= 2 ? 4 : 2);
  podium(model, level);
  courses(model, shaftFootprint, s.low, s.high, glass);
  model.addCap(
    'concrete',
    'palette:#ffffff',
    shaftFootprint,
    [],
    () => g + s.high - 0.08,
    [0, 1, 0],
    (p) => p,
    shade,
  );
  bronzeFrames(model, s.halfWidth, s.halfDepth, level);
  balconies(model, level);
  crown(model, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
