import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.97 },
  wash: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  cover: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.89, metallic: 0.12 },
  dust: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
};
const color = {
  foundation: rgb('a89a81'),
  brick: ['a5917c', 'ab9277', '9f8974', 'a38e78', 'b49c82', 'ad967c'].map(rgb),
  wash: rgb('b4aa94'),
  grit: rgb('aa9e87'),
  steel: rgb('8b9587'),
  sheet: rgb('8f968f'),
  floor: rgb('b3a693'),
};
const at = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const project = ([x, , z]) => [x, z];

function masonry(out, a, b, width, height, level, seed) {
  const F = wallFace(a.slice(0, 2), b.slice(0, 2));
  const L = F.length;
  if (L < 0.033) return;
  const W = width * 0.5;
  const n = level >= 2 ? Math.max(1, Math.ceil(L / (level === 3 ? 2.93 : 4.1))) : 1;
  const profile = (k) => 1 + (level >= 2 ? 0.087 : 0.03) * Math.sin(seed * 2.21 + k * 3.34);
  const P = (k, h, v) => F.P((L * k) / n, a[2] + ((b[2] - a[2]) * k) / n + h, v);
  for (let k = 0; k < n; k++) {
    const H = height * profile(k),
      G = height * profile(k + 1);
    const c = color.brick[(seed + k) % color.brick.length];
    const near = (j, y) => P(j, y, W),
      far = (j, y) => P(j, y, -W);
    quad4(out, 'brick', near(k, -0.33), near(k + 1, -0.33), near(k + 1, G), near(k, H), c);
    quad4(out, 'brick', far(k + 1, -0.33), far(k, -0.33), far(k, H), far(k + 1, G), c);
    quad4(
      out,
      'rubble',
      near(k, H),
      near(k + 1, G),
      far(k + 1, G - 0.025),
      far(k, H - 0.025),
      color.grit,
    );
    if (level >= 2) {
      const j = k + ((seed + k) % 3) * 0.069 + 0.18,
        u = (j * L) / n,
        w = Math.min(0.72, (L / n) * 0.27);
      const end = a[2] + ((b[2] - a[2]) * j) / n;
      const y = height * (0.24 + ((k + seed) % 5) * 0.065);
      const g = end + y;
      const d = -0.012 + (seed % 3) * 0.004;
      fbox(
        out,
        'wash',
        F,
        u,
        u + w,
        g,
        g + Math.min(0.23, height * 0.225),
        W + d,
        W + d + 0.021,
        color.wash,
      );
    }
    if (level >= 3 && (seed + k) % 4 === 0) {
      const u = (L * (k + 0.48)) / n,
        d = (seed % 2 ? -1 : 1) * W * 1.19;
      const g = a[2] + ((b[2] - a[2]) * (k + 0.48)) / n;
      fbox(
        out,
        'rubble',
        F,
        u - 0.11,
        u + 0.24,
        g - 0.075,
        g + 0.19,
        d - 0.093,
        d + 0.093,
        color.foundation,
      );
    }
  }
  const head = (j, reverse) => {
    const H = height * profile(j),
      quad = [P(j, -0.33, -W), P(j, -0.33, W), P(j, H - 0.025, W), P(j, H - 0.025, -W)];
    if (reverse) quad.reverse();
    quad4(out, 'rubble', ...quad, color.foundation);
  };
  if (level) {
    head(0, false);
    head(n, true);
  }
}

function trace(out, line, width, height, level, seed) {
  for (let i = 1; i < line.length; i++)
    masonry(out, line[i - 1], line[i], width, height, level, seed + i);
}

function canopy(out, p, F, level) {
  const w = p.w + 0.68,
    d = p.d + 0.76;
  const h = p.canopy.eave,
    Y = h + p.canopy.rise;
  const A = F.P(-w, h, d),
    B = F.P(w, h, d),
    C = F.P(w, h, -d),
    D = F.P(-w, h, -d);
  const a = F.P(-w, Y, 0),
    b = F.P(w, Y, 0);
  quad4(out, 'cover', A, B, b, a, color.sheet);
  quad4(out, 'cover', C, D, a, b, color.sheet);
  if (level) {
    quad4(out, 'cover', a, b, B, A, color.sheet);
    quad4(out, 'cover', b, a, D, C, color.sheet);
  }
  const n = level === 0 ? 2 : level === 1 ? 3 : 6;
  for (let i = 0; i <= n; i++) {
    const u = -w + (2 * w * i) / n;
    if (n === 2 && i === 1) continue;
    const isEnd = i === 0 || i === n;
    const G = p.grade - 0.81;
    for (const v of [-d, d]) {
      beam(out, 'steel', F.P(u, G, v), F.P(u, h, v), 0.12, 0.14, color.steel);
      if (level >= 2 && isEnd) {
        const V = v * 0.966;
        beam(out, 'steel', F.P(u, G, V), F.P(u, h, V), 0.068, 0.069, color.steel);
        const spans = Math.ceil((h - G) / 1.27);
        for (let j = 1; j <= spans; j++) {
          const H = G + ((h - G) * j) / spans,
            y = G + ((h - G) * (j - 1)) / spans;
          beam(out, 'steel', F.P(u, y, v), F.P(u, H, V), 0.055, 0.055, color.steel);
        }
      }
    }
    const truss = (v, Y) => F.P(u, Y, v);
    beam(out, 'steel', truss(-d, h), truss(0, Y), 0.097, 0.12, color.steel);
    beam(out, 'steel', truss(0, Y), truss(d, h), 0.097, 0.12, color.steel);
    if (!level) continue;
    beam(out, 'steel', truss(-d, h - 0.29), truss(d, h - 0.29), 0.082, 0.106, color.steel);
    const braces = level >= 2 ? 10 : 4;
    for (let j = 1; j <= braces; j++) {
      const V = -d + (2 * d * j) / braces,
        v = -d + (2 * d * (j - 1)) / braces;
      const pHeight = h + (Y - h) * (1 - Math.abs(V / d));
      beam(out, 'steel', truss(v, h - 0.27), truss(V, pHeight - 0.06), 0.056, 0.061, color.steel);
    }
  }
  if (level)
    for (const v of [-d, d]) {
      beam(out, 'steel', F.P(-w, h - 0.22, v), F.P(w, h - 0.22, v), 0.102, 0.12, color.steel);
    }
}

function compound(out, mesh, p, level, seed) {
  const F = facade(p.center, p.axis);
  const r = p.perimeter;
  const above = p.style !== 'foundation';
  let open = above;
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    const lateral = Math.abs((b[0] - a[0]) * F.along[0] + (b[1] - a[1]) * F.along[1]);
    if (open && lateral < 1.25) {
      masonry(out, a, mix(a, b, 0.4), p.wallWidth, p.height, level, seed + i);
      masonry(out, mix(a, b, 0.6), b, p.wallWidth, p.height, level, seed + i + 4);
      open = false;
    } else {
      masonry(
        out,
        a,
        b,
        p.wallWidth,
        p.height * (above && i % 2 === 1 ? 0.87 : 1),
        level,
        seed + i,
      );
    }
  }
  if (!above) return;
  const base = (q) => {
    const weights = r.map(([x, z]) => 1 / Math.max(0.045, (x - q[0]) ** 2 + (z - q[1]) ** 2));
    return (
      r.reduce((a, p, i) => a + p[2] * weights[i], 0) / weights.reduce((a, v) => a + v, 0) + 0.076
    );
  };
  if (!mesh.addCap('dust', 'palette:#ffffff', p.ring, [], base, [0, 1, 0], (q) => q, color.floor))
    throw Error(`Cannot floor ${p.name}`);
  for (const v of [-p.d * 0.47, p.d * 0.47]) {
    for (const u of [-p.w * 0.62, -p.w * 0.21, p.w * 0.21, p.w * 0.62]) {
      const H = base(project(F.P(u, 0, v)));
      const width = p.style === 'cathedral' ? 0.95 : 0.74;
      fbox(
        out,
        'brick',
        F,
        u - width * 0.5,
        u + width * 0.5,
        H - 0.21,
        H + 0.54,
        v - width * 0.5,
        v + width * 0.5,
        color.brick[seed % 6],
      );
      if (level >= 2)
        fbox(
          out,
          'rubble',
          F,
          u - width * 0.48,
          u + width * 0.48,
          H + 0.54,
          H + 0.63,
          v - width * 0.49,
          v + width * 0.49,
          color.foundation,
        );
    }
  }
  canopy(out, p, F, level);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const [i, p] of site.complexes.entries()) compound(out, mesh, p, level, 2 + i * 5);
  for (const [i, p] of site.wallTraces.entries()) {
    if (!level && p.path.length < 3) continue;
    const detail = level === 3 ? 3 : level === 2 && p.kind === 'foundry' ? 2 : 0;
    trace(out, p.path, p.width, p.height, detail, 1 + i * 5);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -6, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -6 });
export const buildStreet = outward((out) => build(out, 2), { grade: -6 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -6 });
export const buildMaster = buildCloseup;
