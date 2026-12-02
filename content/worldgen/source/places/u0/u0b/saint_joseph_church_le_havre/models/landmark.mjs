import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

const shared = (slot, graph, roughness = 0.91) => ({ slot, graph, roughness, tint: 'multiply' });
export const surfaces = {
  mass: shared('wall', 'concrete_panel'),
  ribs: shared('trim', 'concrete_plain'),
  roof: shared('roof', 'concrete_plain'),
  base: shared('foundation', 'concrete_plain'),
  portal: shared('door', 'wood_plain'),
  iron: shared('trim', 'metal_painted', 0.7),
  pane: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.12 },
};
const colors = {
  mass: rgb('b6ada0'),
  rib: rgb('ccc4b6'),
  roof: rgb('adaaa1'),
  base: rgb('a59e91'),
  timber: rgb('684b37'),
  iron: rgb('5d5d55'),
  dark: rgb('444949'),
  panels: ['5d6970', '657175', '66665d', '6b777a', '697275', '635e54'].map(rgb),
  shaftLights: ['849093', '8a9494', '92928b', '818c91', '898b87', '8c8980'].map(rgb),
};
const ground = (id) => Math.min(...site.foundationY[id]) - 0.42;
const mean = (ring) =>
  ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);
function scale(ring, amount) {
  const [x, z] = mean(ring);
  return ring.map(([a, b]) => [x + (a - x) * amount, z + (b - z) * amount]);
}
function eachFace(ring, visit) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const f = wallFace(r[i], r[(i + 1) % r.length]);
    if (f.length > 0.12) visit(f, i);
  }
}
function cap(out, slot, ring, yAt, color) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const points = ids.slice(i, i + 3).map((j) => [ring[j][0], yAt(ring[j]), ring[j][1]]);
    const [[x, , z], [p, , q], [a, , b]] = points;
    if ((q - z) * (a - x) - (p - x) * (b - z) < 0) points.reverse();
    tri(out, slot, ...points, color);
  }
}
// Match the panels to the same triangular fold surface that forms the roof.
function foldSampler(ring, yAt) {
  const indices = earcut(ring.flat()),
    planes = [];
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((index) => ring[index]);
    const [x, z] = a,
      ux = b[0] - x,
      uz = b[1] - z,
      vx = c[0] - x,
      vz = c[1] - z;
    planes.push({
      x,
      z,
      ux,
      uz,
      vx,
      vz,
      den: ux * vz - uz * vx,
      origin: yAt(a),
      dyU: yAt(b) - yAt(a),
      dyV: yAt(c) - yAt(a),
    });
  }
  return (x, z) => {
    for (const p of planes) {
      const dx = x - p.x,
        dz = z - p.z;
      const u = (dx * p.vz - dz * p.vx) / p.den,
        v = (p.ux * dz - p.uz * dx) / p.den;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) return p.origin + u * p.dyU + v * p.dyV;
    }
    throw new Error('Fold panel exceeds its mapped shoulder');
  };
}
function extrusion(out, slot, ring, y0, y1, color, closed = true) {
  extrude(out, slot, ring, y0, y1, color, { top: false });
  if (closed) cap(out, slot, ring, () => y1, color);
}
function face(out, slot, f, a, b, y0, y1, depth, color) {
  quad4(
    out,
    slot,
    f.P(a, y0, depth),
    f.P(b, y0, depth),
    f.P(b, y1, depth),
    f.P(a, y1, depth),
    color,
  );
}
function ledge(out, ring, y, overhang, height = 0.5) {
  extrusion(out, 'ribs', scale(ring, overhang), y, y + height, colors.rib);
}
function lowerFacade(out, ring, eaves, tier, tall) {
  eachFace(ring, (f, i) => {
    if (f.length < 3.2) return;
    const columns = Math.max(1, Math.round(f.length / (tall ? 5.1 : 6.25)));
    const step = f.length / columns;
    for (let j = 0; j < columns; j++) {
      const u = (j + 0.5) * step,
        y0 = tall ? 4.05 : 1.15,
        y1 = eaves - (tall ? 1.55 : 0.7);
      const screen = Math.min(step * 0.135, 0.72);
      face(
        out,
        'pane',
        f,
        u - screen,
        u + screen,
        y0,
        y1,
        0.032,
        colors.panels[(i + j) % colors.panels.length],
      );
      if (tier === 0) continue;
      fbox(out, 'ribs', f, j * step - 0.1, j * step + 0.1, 0.27, eaves, -0.09, 0.3, colors.rib);
      face(out, 'ribs', f, u - screen - 0.13, u - screen, y0, y1, 0.075, colors.rib);
      face(out, 'ribs', f, u + screen, u + screen + 0.13, y0, y1, 0.075, colors.rib);
      if (tier < 2) continue;
      const n = Math.max(2, Math.round((y1 - y0) / 0.63));
      for (let k = 1; k < n; k++) {
        const y = y0 + ((y1 - y0) * k) / n;
        face(out, 'ribs', f, u - screen, u + screen, y - 0.045, y + 0.045, 0.067, colors.rib);
      }
      if (tier > 2) face(out, 'ribs', f, u - 0.044, u + 0.044, y0, y1, 0.069, colors.rib);
    }
  });
}
function portal(out, tier) {
  let west;
  eachFace(site.body, (f) => {
    if (f.length > 10 && f.normal[0] < -0.7 && (!west || f.length > west.length)) west = f;
  });
  if (!west) throw Error('Main west portal face missing');
  const f = west,
    u = f.length / 2;
  face(out, 'portal', f, u - 2.65, u + 2.65, 0.11, 3.64, 0.065, colors.timber);
  for (const x of [u - 2.82, u + 2.82])
    fbox(out, 'ribs', f, x - 0.16, x + 0.16, 0.05, 4.25, -0.06, 0.38, colors.rib);
  fbox(out, 'ribs', f, u - 3.05, u + 3.05, 3.72, 4.3, -0.04, 0.94, colors.rib);
  if (tier > 1)
    for (const x of [-1.3, 0, 1.3])
      face(out, 'iron', f, u + x - 0.028, u + x + 0.028, 0.16, 3.57, 0.073, colors.iron);
}
function shaft(out, tier) {
  const ring = site.shaft;
  extrusion(out, 'mass', ring, 34.88, 79.1, colors.mass);
  const vertical = tier === 0 ? 1 : tier === 1 ? 7 : tier === 2 ? 16 : 19;
  const columns = tier < 2 ? 2 : 3;
  eachFace(ring, (f, k) => {
    for (let j = 0; j < columns; j++) {
      const cx = f.length * ((j + 0.5) / columns);
      const dx = (f.length / columns) * 0.32;
      for (let i = 0; i < vertical; i++) {
        const y0 = 36.4 + (i * 41.2) / vertical,
          y1 = 36.4 + ((i + 1) * 41.2) / vertical;
        const gap = tier === 0 ? 0 : (y1 - y0) * 0.18,
          d = 0.04;
        face(
          out,
          'pane',
          f,
          cx - dx,
          cx + dx,
          y0 + gap,
          y1 - gap,
          d,
          colors.shaftLights[(k + j + i) % colors.shaftLights.length],
        );
        if (tier > 1) {
          face(out, 'ribs', f, cx - 0.043, cx + 0.043, y0 + gap, y1 - gap, 0.08, colors.rib);
          const mid = (y0 + y1) / 2;
          face(out, 'ribs', f, cx - dx, cx + dx, mid - 0.047, mid + 0.047, 0.08, colors.rib);
        }
      }
    }
    if (tier > 0) fbox(out, 'ribs', f, -0.12, 0.15, 35.36, 79.3, -0.08, 0.27, colors.rib);
  });
  ledge(out, ring, 78.84, 1.075, 0.84);
}
function lantern(out, tier) {
  const [plinth, cage, capRing, spike] = site.stepped;
  extrusion(out, 'ribs', plinth, 79.5, 82.8, colors.rib);
  extrusion(out, 'mass', cage, 82.65, 92.3, colors.mass);
  eachFace(cage, (f, i) => {
    face(out, 'pane', f, f.length * 0.12, f.length * 0.88, 83.7, 91.0, 0.04, colors.dark);
    if (tier > 0) fbox(out, 'ribs', f, -0.11, 0.13, 82.7, 94, -0.06, 0.17, colors.rib);
    if (tier < 2) return;
    for (let q = 0; q < 9; q++) {
      const y = 84.04 + q * 0.79;
      face(out, 'iron', f, f.length * 0.12, f.length * 0.88, y, y + 0.12, 0.15, colors.iron);
    }
  });
  if (tier > 0)
    eachFace(plinth, (f) => {
      // The perimeter upright and overhang frame the recessed louvres.
      fbox(out, 'ribs', f, -0.105, 0.17, 82.6, 93.15, -0.17, 0.21, colors.rib);
      fbox(out, 'ribs', f, 0.04, f.length - 0.04, 91.6, 92, -0.1, 0.15, colors.rib);
    });
  extrusion(out, 'mass', capRing, 92, 99.85, colors.mass);
  eachFace(capRing, (f, i) => {
    face(
      out,
      'pane',
      f,
      f.length * 0.26,
      f.length * 0.74,
      93.2,
      98.18,
      0.043,
      colors.panels[i % colors.panels.length],
    );
    if (tier > 1)
      for (let j = 0; j < 6; j++) {
        const y = 93.4 + j * 0.8;
        face(out, 'iron', f, f.length * 0.23, f.length * 0.77, y, y + 0.1, 0.08, colors.iron);
      }
  });
  ledge(out, capRing, 99.28, 1.04, 0.54);
  extrusion(out, 'ribs', spike, 99.7, 104.45, colors.rib);
  const [x, z] = mean(spike);
  abox(out, 'iron', [x - 0.082, 104.34, z - 0.082], [x + 0.082, 107, z + 0.082], colors.iron);
  abox(out, 'iron', [x - 0.84, 105.81, z - 0.082], [x + 0.84, 105.98, z + 0.082], colors.iron);
}
function build(out, tier) {
  const body = site.body;
  extrusion(out, 'base', body, ground('35184442068250'), 0.65, colors.base, false);
  extrusion(out, 'mass', body, 0.65, 16.6, colors.mass, true);
  ledge(out, body, 16.5, 1.03, 0.61);
  lowerFacade(out, body, 16.4, tier, true);
  portal(out, tier);
  const ids = ['35184442068066', '35184442068080', '35184442068224'];
  for (const [i, ring] of site.wings.entries()) {
    extrusion(out, 'base', ring, ground(ids[i]), 0.45, colors.base, false);
    extrusion(out, 'mass', ring, 0.45, 4.77, colors.mass);
    ledge(out, ring, 4.72, 1.08, 0.32);
    lowerFacade(out, ring, 4.6, tier, false);
  }
  extrusion(out, 'mass', site.square, 16.59, 23.85, colors.mass);
  ledge(out, site.square, 23.51, 1.04, 0.61);
  eachFace(site.square, (f, i) => {
    const n = Math.max(1, Math.floor(f.length / 2.55));
    for (let j = 0; j < n; j++) {
      const cx = (f.length * (j + 0.5)) / n;
      face(
        out,
        'pane',
        f,
        cx - 0.43,
        cx + 0.43,
        19.07,
        22.55,
        0.046,
        colors.panels[(i + j) % colors.panels.length],
      );
      if (tier > 1) face(out, 'ribs', f, cx - 0.45, cx + 0.45, 20.74, 20.88, 0.082, colors.rib);
    }
  });
  const yAt = (p) =>
    site.shaft.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.36) ? 35.03 : 24.08;
  for (const ring of site.folds) cap(out, 'roof', ring, yAt, colors.roof);
  for (const [i, ring] of site.folds.entries()) {
    if (tier < 1 || ring.length !== 4) continue;
    const outer = ring.filter((p) => yAt(p) < 30);
    const inner = ring.filter((p) => yAt(p) > 30);
    if (outer.length !== 2 || inner.length !== 2) continue;
    const [a, b] = outer;
    const [c, d] =
      Math.hypot(a[0] - inner[0][0], a[1] - inner[0][1]) <
      Math.hypot(a[0] - inner[1][0], a[1] - inner[1][1])
        ? inner
        : [inner[1], inner[0]];
    const foldHeight = foldSampler(ring, yAt);
    function p(u, t) {
      const low = a.map((v, k) => v + (b[k] - v) * u),
        high = c.map((v, k) => v + (d[k] - v) * u);
      const [x, z] = low.map((v, k) => v + (high[k] - v) * t);
      return [x, foldHeight(x, z) + 0.22, z];
    }
    const rows = tier === 1 ? 2 : 4;
    for (let j = 0; j < rows; j++) {
      const t = 0.1 + (j * 0.75) / rows;
      const points = [p(0.18, t), p(0.82, t), p(0.82, t + 0.105), p(0.18, t + 0.105)];
      const [[x, , z], [xp, , zp], [xq, , zq]] = points;
      if ((zp - z) * (xq - x) - (xp - x) * (zq - z) < 0) points.reverse();
      quad4(out, 'pane', ...points, colors.panels[i % colors.panels.length]);
      if (tier > 1)
        for (let u = 0.29; u < 0.8; u += 0.115) {
          const pts = [p(u, t), p(u + 0.03, t), p(u + 0.03, t + 0.105), p(u, t + 0.105)].map(
            (k) => [k[0], k[1] + 0.022, k[2]],
          );
          const [[x, , z], [xp, , zp], [xq, , zq]] = pts;
          if ((zp - z) * (xq - x) - (xp - x) * (zq - z) < 0) pts.reverse();
          quad4(out, 'ribs', ...pts, colors.rib);
        }
    }
  }
  shaft(out, tier);
  lantern(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
