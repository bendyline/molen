import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.93 },
  steel: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74, metallic: 0.18 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.67, metallic: 0.22 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.43 },
};

const g = site.grade;
const white = rgb('e2e0d1');
const pale = rgb('cfcdbd');
const gray = rgb('a39b8c');
const shadow = rgb('88867c');
const steel = rgb('859092');
const copper = rgb('b87457');
const wood = rgb('887059');
const glass = rgb('635a4d');
const E = facade(site.origin, site.axis);
const point = ([x, z], y) => [x, y, z];
const eave = 17.34;

function bayOpening(out, F, u, profile, level) {
  const [floor, width, height, arched] = profile;
  opening(out, F, u, g + floor, width, height, {
    head: arched ? 'round' : 'flat',
    glassSlot: 'glass',
    frameSlot: 'trim',
    glass,
    frame: floor < 5 ? gray : wood,
    frameWidth: level === 3 || (level === 2 && !arched) ? 0.165 : 0,
    frameDepth: 0.124,
    mullions: level >= 2 ? 1 : 0,
    transoms: level === 3 ? 1 : 0,
    sill: level >= 2,
    d: 0.026,
  });
}

function exterior(out, level) {
  if (!level) return;
  const ring = outwardRing(site.outline);
  const excluded = new Set(
    site.gallery.map((p) => [p.a.join(','), p.b.join(',')].sort().join('/')),
  );
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (excluded.has([a.join(','), b.join(',')].sort().join('/'))) continue;
    const F = wallFace(a, b),
      L = F.length;
    if (L < 1.07) continue;
    const n = Math.max(1, Math.round(L / [0, 7.2, 5.45, 4.09][level]));
    const bay = L / n;
    if (level >= 2) {
      for (const h of [4.76, 10.49, 16.87]) {
        fbox(out, 'trim', F, 0, L, g + h, g + h + 0.18, -0.12, 0.159, pale);
      }
    }
    for (let j = 0; j < n; j++) {
      const u = bay * (j + 0.5);
      const w = Math.min(L < 14 ? 1.52 : 1.19, bay * 0.52);
      const end = j === 0 || j === n - 1;
      const arch = level >= 2 && (L < 14 || end);
      for (const spec of [
        [1.07, w * 0.96, 2.53, level >= 2],
        [6.2, w, 2.76, false],
        [11.73, w * 1.14, 3.04, arch],
      ]) {
        bayOpening(out, F, u, spec, level);
      }
      if (level === 3 && bay > 2.4) {
        bayOpening(out, F, u, [15.28, Math.min(0.66, w * 0.61), 0.8, true], 2);
        if (end) {
          const v = j === 0 ? Math.min(0.42, L * 0.14) : L - Math.min(0.42, L * 0.14);
          fbox(out, 'trim', F, v - 0.15, v + 0.15, g + 5.01, g + 16.87, 0.028, 0.192, pale);
        }
      }
    }
  }
}

function gallery(out, data, level) {
  const F = wallFace(data.a, data.b),
    d = data.depth;
  const n = level ? data.bays : Math.ceil(data.bays / 2);
  const pitch = F.length / n;
  const floor = g + 0.24;
  const spring = g + 2.66;
  const w = Math.min(pitch * 0.418, level ? 2.05 : 2.7);
  const top = spring + w * 0.82;
  const h1 = g + 5.41;
  const h2 = g + 10.86;
  const h3 = g + 16.98;
  const [backX, , backZ] = F.P(0, 0, -d + 0.04);
  const back = facade([backX, backZ], F.along);
  const pier = (slot, a, b, lo, hi, depth, tint) => {
    if (level) fbox(out, slot, F, a, b, lo, hi, -0.8, depth, tint);
    else
      quad4(
        out,
        slot,
        F.P(a, lo, depth),
        F.P(b, lo, depth),
        F.P(b, hi, depth),
        F.P(a, hi, depth),
        tint,
      );
  };
  const slab = (lo, hi, slot) => {
    fbox(out, slot, F, 0, F.length, lo, hi, -d - 0.038, 0.025, pale, { bottom: level > 0 });
  };
  slab(h1 - 0.35, h1, 'trim');
  slab(h2 - 0.34, h2, 'trim');
  slab(h3, eave + g, 'trim');
  slab(top + 0.028, h1 - 0.35, 'foundation');
  fbox(out, 'wall', F, 0, F.length, floor, h3, -d - 0.063, -d + 0.025, shadow);
  for (let i = 0; i <= n; i++) {
    const u = i * pitch;
    const half = Math.min(0.35, (pitch - 2 * w) * 0.48);
    const a = Math.max(0, u - half),
      b = Math.min(F.length, u + half);
    pier('foundation', a, b, floor, top + 0.035, 0, gray);
    for (const [lo, hi] of [
      [h1, h2 - 0.33],
      [h2, h3],
    ]) {
      pier('wall', a + 0.021, b - 0.021, lo, hi, -0.091, white);
      if (level >= 2) {
        fbox(out, 'trim', F, a, b, lo, lo + 0.19, -0.72, 0.055, pale);
        fbox(out, 'trim', F, a, b, hi - 0.24, hi, -0.72, 0.029, pale);
      }
    }
    if (i === n) continue;
    const middle = u + pitch * 0.5;
    const steps = level === 3 ? 9 : level === 2 ? 7 : level === 1 ? 5 : 3;
    const arch = roundArch(w, steps).map(([a, h]) => [middle + a, spring + h * 0.82]);
    const fill = top + 0.033;
    for (let k = 1; k < arch.length; k++) {
      const [[a, y], [b, Y]] = arch.slice(k - 1, k + 1);
      const A = F.P(a, y, 0),
        B = F.P(b, Y, 0),
        C = F.P(b, Y, -0.81),
        D = F.P(a, y, -0.81);
      quad4(out, 'foundation', A, B, F.P(b, fill, 0), F.P(a, fill, 0), gray);
      if (level) quad4(out, 'trim', D, C, B, A, pale);
    }
    const left = middle - w,
      right = middle + w;
    pier('foundation', u + half, left, floor, fill, 0, gray);
    pier('foundation', right, u + pitch - half, floor, fill, 0, gray);
    if (level >= 2) {
      for (const base of [h1, h2]) {
        const rail = base + 0.73;
        fbox(out, 'trim', F, left, right, rail - 0.07, rail, -0.49, -0.31, pale);
        const bars = level === 3 ? 6 : 2;
        const spacing = (right - left) / bars;
        for (let j = 0; j <= bars; j++) {
          const v = left + j * spacing;
          fbox(out, 'trim', F, v - 0.041, v + 0.041, base + 0.03, rail, -0.48, -0.309, pale);
        }
        bayOpening(
          out,
          back,
          middle,
          [base - g + 0.81, Math.min(1.26, pitch * 0.31), 2.56, false],
          level,
        );
      }
    }
  }
}

function hip(out, wing, level) {
  const [a, b, c, d] = wing.corners.map((p) => point(p, g + eave));
  const [r, s] = wing.ridge.map((p) => point(p, g + 23.03));
  const longX = wing.name === 'Courtyard range';
  if (longX) {
    quad4(out, 'steel', b, a, r, s, steel);
    quad4(out, 'steel', d, c, s, r, steel);
    tri(out, 'steel', a, d, r, steel);
    tri(out, 'steel', c, b, s, steel);
  } else {
    quad4(out, 'steel', a, d, s, r, steel);
    quad4(out, 'steel', c, b, r, s, steel);
    tri(out, 'steel', b, a, r, steel);
    tri(out, 'steel', d, c, s, steel);
  }
  if (!level) return;
  const ring = outwardRing(wing.corners);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    fbox(out, 'trim', F, 0, F.length, g + eave - 0.26, g + eave + 0.025, -0.16, 0.16, pale);
  }
}

function cupola(out, center, level) {
  const F = facade(center, site.axis);
  const ring = (w, d, bevel, y) =>
    [
      [-w + bevel, -d],
      [-w, -d + bevel],
      [-w, d - bevel],
      [-w + bevel, d],
      [w - bevel, d],
      [w, d - bevel],
      [w, -d + bevel],
      [w - bevel, -d],
    ].map(([u, v]) => F.P(u, g + y, v));
  const plinth = ring(6.55, 6.42, 0.19, 23.1).map(([x, , z]) => [x, z]);
  extrude(out, 'wall', plinth, g + eave - 0.21, g + 25.84, white);
  const profile = [
    [6.85, 6.7, 0.26, 25.74],
    [6.78, 6.63, 0.31, 27.03],
    [6.37, 6.22, 0.46, 28.46],
    [5.45, 5.15, 0.64, 29.67],
    [3.7, 3.5, 0.52, 30.52],
    [2.33, 2.22, 0.26, 30.75],
  ];
  const steps = (level ? profile : [profile[0], profile[2], profile[4], profile[5]]).map((p) =>
    ring(...p),
  );
  for (let i = 1; i < steps.length; i++) {
    const a = steps[i - 1],
      b = steps[i];
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length;
      quad4(out, 'copper', a[j], a[k], b[k], b[j], copper);
    }
  }
  const top = steps.at(-1).map(([x, , z]) => [x, z]);
  extrude(out, 'copper', top, g + 30.69, g + 31.24, copper);
}

function roof(out, level) {
  for (const p of site.wings) hip(out, p, level);
  const top = E.P(1.74, g + 22.24, 3.29);
  const ring = outwardRing(site.belvedere);
  for (let i = 0; i < ring.length; i++) {
    tri(
      out,
      'steel',
      point(ring[i], g + eave),
      point(ring[(i + 1) % ring.length], g + eave),
      top,
      steel,
    );
  }
  for (const p of site.cups) cupola(out, p.center, level);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'foundation', site.outline, site.foundation, g + 0.25, gray);
  extrude(mesh, 'foundation', site.core, g + 0.22, g + 4.79, gray, { top: false });
  extrude(mesh, 'wall', site.core, g + 4.78, g + eave, white);
  for (const p of site.gallery) gallery(mesh, p, level);
  exterior(mesh, level);
  roof(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
