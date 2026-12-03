import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.4, metallic: 0.09 },
  slab: { slot: 'roof', graph: 'concrete_panel', roughness: 0.95 },
  crown: { slot: 'roof', graph: 'metal_painted', roughness: 0.71, metallic: 0.22 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.74, metallic: 0.13 },
};

const g = site.grade;
const stone = ['b3aa98', 'b7af9e', 'b9b19f', 'aca593', 'aea391'].map(rgb);
const glass = ['50646a', '667d7d', '627372', '738079', '5b7275'].map(rgb);
const dark = rgb('58656a');
const slab = rgb('999995');
const green = rgb('6a7e76');
const ivory = rgb('c9c7b9');
const tau = Math.PI * 2;
const at = ([x, z], y) => [x, y, z];

function rectangle(out, slot, F, a, b, low, high, depth, color) {
  quad4(
    out,
    slot,
    F.P(a, low, depth),
    F.P(b, low, depth),
    F.P(b, high, depth),
    F.P(a, high, depth),
    color,
  );
}

function panes(out, F, y0, y1, level, seed) {
  const width = F.length;
  const podium = y1 <= g + 22.001;
  const stories = (y1 - y0) / 3.12;
  const meters = [4.45, 4.18, 3.78, 3.46][level];
  const cols = Math.max(1, Math.round(width / meters));
  const tint = podium ? dark : glass[seed % glass.length];
  const gap = (a, b, d, tint, first = 0, last = 1) => {
    const points = [F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d)];
    out.addQuad(
      'glazing',
      'metric:uv',
      points,
      [F.normal[0], 0, F.normal[1]],
      [
        [first, 0],
        [last, 0],
        [last, stories],
        [first, stories],
      ],
      tint,
    );
  };
  if (level < 3) {
    gap(0, width, 0, tint, 0, cols);
    if (!level) return;
    const n = level === 1 ? Math.ceil(cols / 2) : cols;
    const bay = width / n;
    for (let i = 0; i < n; i++) {
      const a = i * bay;
      const w = Math.min(i % 4 === 0 ? 0.49 : 0.235, bay * 0.25);
      rectangle(out, 'limestone', F, a, a + w, y0, y1, 0.066, stone[(seed + i) % 5]);
    }
    if (level === 2) {
      for (let y = y0 + 6.24; y < y1 - 0.39; y += 6.24) {
        rectangle(out, 'limestone', F, 0, width, y - 0.286, y + 0.19, 0.08, stone[seed % 5]);
      }
    }
    return;
  }
  const bay = width / cols;
  for (let i = 0; i < cols; i++) {
    const a = i * bay;
    const b = (i + 1) * bay;
    const feature = i % 4 === 0;
    const p = feature ? Math.min(0.45, bay * 0.235) : Math.min(0.18, bay * 0.145);
    const k = (seed + i * (podium ? 2 : 3)) % glass.length;
    gap(a + p, b - p, 0, podium ? dark : glass[k]);
    const line = seed % 3 === 0 ? stone[0] : stone[(seed + i) % 5];
    const outer = feature ? 0.18 : 0.095;
    fbox(out, 'limestone', F, a, a + p, y0, y1, -0.066, outer, line);
    fbox(out, 'limestone', F, b - p, b, y0, y1, -0.066, outer, line);
    if (podium && y0 < g + 1.9) {
      fbox(out, 'trim', F, a + p, b - p, y0, y0 + 0.22, -0.05, 0.14, slab);
      fbox(out, 'trim', F, a + p, b - p, y0 + 3.18, y0 + 3.34, -0.05, 0.14, slab);
    }
  }
  const spacing = 3.12;
  const depth = podium ? 0.24 : 0.145;
  for (let y = y0 + spacing; y < y1 - 0.39; y += spacing) {
    fbox(out, 'limestone', F, 0, width, y - 0.286, y + 0.19, 0.032, depth, stone[seed % 5]);
  }
}

function shell(out, data, level) {
  const low = g + data.bottom + (data.bottom > 0 ? 0 : 0.18);
  const high = g + data.top;
  for (const polygon of data.shell) {
    for (const [index, r] of polygon.entries()) {
      const ring = outwardRing(r);
      if (index) ring.reverse();
      for (let i = 0; i < ring.length; i++) {
        const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
        if (F.length < 0.09) continue;
        panes(out, F, low, high, level, i + data.bottom);
        if (level === 1) {
          rectangle(
            out,
            'limestone',
            F,
            0,
            F.length,
            high - 0.32,
            high + 0.026,
            0.079,
            stone[(i + 1) % 5],
          );
        } else if (level >= 2) {
          fbox(
            out,
            'limestone',
            F,
            0,
            F.length,
            high - 0.32,
            high + 0.028,
            -0.048,
            0.175,
            stone[(i + 1) % 5],
          );
        }
      }
    }
  }
  for (const [ring, ...holes] of data.terraces) {
    if (
      !out.addCap(
        'slab',
        'palette:#ffffff',
        ring,
        holes,
        () => high + 0.012,
        [0, 1, 0],
        (p) => p,
        slab,
      )
    ) {
      throw Error(`Cannot triangulate terrace at ${data.top} m`);
    }
    if (level >= 2 && data.top < 238) {
      const exterior = outwardRing(ring);
      for (let i = 0; i < exterior.length; i++) {
        const F = wallFace(exterior[i], exterior[(i + 1) % exterior.length]);
        if (F.length < 0.41) continue;
        fbox(out, 'limestone', F, 0, F.length, high + 0.012, high + 0.48, -0.24, -0.008, stone[0]);
        fbox(out, 'trim', F, 0, F.length, high + 0.47, high + 0.58, -0.26, 0.014, slab);
      }
    }
  }
}

function dome(out, level) {
  const c = site.crown;
  const [x, z] = c.center;
  const foot = c.radius * 0.935;
  const rise = c.top - c.low;
  const radial = (h, f = 1) => foot * f * Math.sqrt(Math.max(0, 1 - ((h - c.low) / rise) ** 2));
  const point = (a, h, r) => [x + Math.cos(a) * r, g + h, z + Math.sin(a) * r];
  const detail = [8, 16, 24, 36][level];
  const profile = Array.from({ length: level < 2 ? 8 : 12 }, (_, i) => {
    const h = c.low + (rise * i) / (level < 2 ? 7 : 11);
    const r = radial(h, 0.835);
    return [g + h, r, r];
  });
  lathe(out, 'crown', c.center, profile, detail, green, { capTop: false });
  if (level) {
    const rows = [0, 8, 16, 23][level];
    for (let i = 0; i < rows; i++) {
      const h = c.low + 0.12 + ((rise - 0.71) * i) / (rows - 1);
      const A = radial(h),
        B = radial(h + 0.105);
      for (let j = 0; j < detail; j++) {
        const a = (tau * j) / detail,
          b = (tau * (j + 1)) / detail;
        quad4(
          out,
          'crown',
          point(a, h, A),
          point(a, h + 0.105, B),
          point(b, h + 0.105, B),
          point(b, h, A),
          green,
        );
        if (level >= 2)
          quad4(
            out,
            'crown',
            point(b, h + 0.105, B),
            point(a, h + 0.105, B),
            point(a, h + 0.11, B - 0.28),
            point(b, h + 0.11, B - 0.28),
            green,
          );
      }
    }
  }
  for (const [i, id] of c.ribWays.entries()) {
    if (!level && i % 2) continue;
    const part = site.parts.find((p) => p.way === id);
    const a = part.ring.reduce((furthest, p) =>
      Math.hypot(p[0] - x, p[1] - z) > Math.hypot(furthest[0] - x, furthest[1] - z) ? p : furthest,
    );
    const angle = Math.atan2(a[1] - z, a[0] - x);
    const k = level >= 2 ? 9 : 5;
    const curve = Array.from({ length: k + 1 }, (_, j) => {
      const f = (j * Math.PI * 0.5) / k;
      return point(angle, c.low + rise * Math.sin(f), foot * Math.cos(f) + 0.065);
    });
    beamPath(out, 'limestone', curve, level === 3 ? 0.69 : 0.53, 0.39, ivory);
  }
  const r = outwardRing(c.spire.ring);
  const top = at(c.center, g + c.spire.high);
  for (let i = 0; i < r.length; i++) {
    tri(
      out,
      'trim',
      at(r[i], g + c.top - 0.16),
      at(r[(i + 1) % r.length], g + c.top - 0.16),
      top,
      ivory,
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'limestone', site.outline, site.foundation, g + 0.21, stone[1], {
    topSlot: 'slab',
    topColor: slab,
  });
  for (const band of site.bands) shell(mesh, band, level);
  dome(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
