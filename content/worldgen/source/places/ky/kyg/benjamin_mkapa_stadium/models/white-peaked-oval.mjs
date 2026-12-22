/** Benjamin Mkapa Stadium's peaked white roof ring, oval bowl and red track. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.25, roughness: 0.62 },
  edge: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.65 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  pitch: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.95 },
  track: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.94 },
  seat: { graph: 'metal_painted', slot: 'wall', metallic: 0.03, roughness: 0.82 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'stadium entrance glass',
    slot: 'window',
    metallic: 0.18,
    roughness: 0.3,
  },
};
const white = [0.86, 0.86, 0.81],
  gray = [0.55, 0.57, 0.54],
  concrete = [0.66, 0.62, 0.53],
  trim = [0.64, 0.66, 0.62];
const lawn = [0.31, 0.46, 0.26],
  pitch = [0.28, 0.49, 0.25],
  track = [0.57, 0.28, 0.2];
const navy = [0.24, 0.41, 0.57],
  blue = [0.37, 0.54, 0.65],
  gold = [0.72, 0.6, 0.32],
  glass = [0.2, 0.31, 0.35];
const tau = 2 * Math.PI;
const ring = (a, rx, rz, y) => [rx * Math.cos(a), y, rz * Math.sin(a)];
const normal = (a) => [Math.cos(a), 0, Math.sin(a)];
const tint = (rgb, f) => rgb.map((x) => x * f);
function surface(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, z, i) => sum + z * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function shell(out, tier) {
  const divisions = [32, 52, 104][tier],
    modules = 26;
  const point = (a, r) => {
    const ridge = Math.abs(Math.sin((a * modules) / 2));
    const y = 29.8 + 5.5 * (1 - r) + 5.85 * ridge * Math.sin(Math.PI * (0.06 + 0.83 * r));
    return ring(a, 68.5 + 29.4 * r, 90.5 + 30.4 * r, y);
  };
  const n = tier === 0 ? 26 : divisions;
  const rows = tier === 0 ? 1 : tier === 1 ? 3 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      m = (a + b) / 2;
    const aa = tier === 0 ? [a, m, b] : [a, b];
    for (let k = 0; k < aa.length - 1; k++) {
      const [lo, hi] = [aa[k], aa[k + 1]];
      for (let j = 0; j < rows; j++) {
        const f = j / rows,
          g = (j + 1) / rows;
        const p = [point(lo, f), point(hi, f), point(hi, g), point(lo, g)];
        surface(out, 'roof', p, [0, 1, 0], tint(white, 0.96 + 0.015 * (i % 4)));
        const down = ([x, y, z]) => [x, y - 0.66, z];
        if (tier === 2) surface(out, 'roof', p.map(down), [0, -1, 0], tint(gray, 1.08));
        const d = normal((lo + hi) / 2);
        if (j === 0)
          surface(
            out,
            'edge',
            [p[0], p[1], down(p[1]), down(p[0])],
            d.map((x) => -x),
            trim,
          );
        if (j === rows - 1) surface(out, 'edge', [p[2], p[3], down(p[3]), down(p[2])], d, trim);
      }
    }
  }
}
function bowl(out, tier) {
  const n = [19, 38, 87][tier],
    rows = [2, 9, 20][tier];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      m = (a + b) / 2;
    const d = normal(m);
    const base = (t) => ring(t, 97.4, 117.7, 0),
      podium = (t) => ring(t, 98.5, 119.6, 4.6);
    const foot = (t) => ring(t, 92.9, 114, 4.6),
      cap = (t) => ring(t, 95.8, 117.7, 29.75);
    surface(out, 'concrete', [base(a), base(b), podium(b), podium(a)], d, concrete);
    surface(out, 'concrete', [podium(a), podium(b), foot(b), foot(a)], [0, 1, 0], concrete);
    surface(
      out,
      'glazing',
      [foot(a), foot(b), cap(b), cap(a)],
      d,
      tint(glass, 0.81 + 0.04 * (i % 5)),
    );
    if (tier > 0) {
      const k = a + 0.22 * (b - a),
        m = a + 0.39 * (b - a);
      const edge = (p, r, h) => ring(p, 92.99 + 2.85 * r, 114.19 + 3.53 * r, h);
      surface(
        out,
        'concrete',
        [edge(k, 0, 4.6), edge(m, 0, 4.6), edge(m, 1, 29.76), edge(k, 1, 29.76)],
        d,
        concrete,
      );
      for (const h of [10.3, 19.7, 25.1]) {
        const p = (t, y) => edge(t, (y - 4.6) / 25.2, y);
        surface(out, 'edge', [p(a, h), p(b, h), p(b, h + 0.35), p(a, h + 0.35)], d, trim);
      }
    }
    for (let j = 0; j < rows; j++) {
      const f = j / rows,
        g = (j + 1) / rows,
        y = 2.85 + 25.9 * g;
      const at = (t, r, h) => ring(t, 48.9 + 43.6 * r, 91.3 + 22.2 * r, h);
      const edge1 = at(a, f, y),
        edge2 = at(b, f, y),
        rear1 = at(a, g, y),
        rear2 = at(b, g, y);
      const low = ([x, h, z]) => [x, h - 25.9 / rows, z];
      const block = Math.floor((19 * (i + 0.5)) / n);
      const ink =
        block % 5 === 1 || (j / rows > 0.42 && j / rows < 0.58)
          ? gold
          : block % 4 === 1
            ? blue
            : navy;
      surface(
        out,
        'seat',
        [edge1, edge2, rear2, rear1],
        [0, 1, 0],
        tint(ink, 0.93 + 0.045 * (i % 3)),
      );
      surface(
        out,
        'concrete',
        [edge1, edge2, low(edge2), low(edge1)],
        d.map((v) => -v),
        gray,
      );
    }
  }
}
function runningTrack(out, tier) {
  const n = [9, 16, 32][tier];
  const capsule = (r, y) => {
    const points = [];
    for (const side of [1, -1])
      for (let i = 0; i <= n; i++) {
        const a = (side === 1 ? 0 : Math.PI) + (i * Math.PI) / n;
        points.push([r * Math.cos(a), y, side * 42.19 + r * Math.sin(a)]);
      }
    return points;
  };
  const ringStrip = (a, b, y, color) => {
    const inner = capsule(a, y),
      outer = capsule(b, y);
    for (let i = 0; i < inner.length; i++) {
      const j = (i + 1) % inner.length;
      surface(out, 'track', [inner[i], inner[j], outer[j], outer[i]], [0, 1, 0], color);
    }
  };
  box(out, 'pitch', [-48, 0, -89], [48, 2.5, 89], lawn);
  ringStrip(36.5, 46.28, 2.53, track);
  if (tier !== 0) {
    for (let i = 0; i <= 8; i++) {
      const radius = 36.5 + 1.22 * i;
      ringStrip(radius, radius + 0.074, 2.56, white);
    }
  }
  box(out, 'pitch', [-34, 2.5, -52.5], [34, 2.56, 52.5], pitch);
  if (tier === 0) return;
  const fieldLine = (x0, z0, x1, z1) => box(out, 'track', [x0, 2.56, z0], [x1, 2.575, z1], white);
  fieldLine(-34, -52.5, -33.9, 52.5);
  fieldLine(33.9, -52.5, 34, 52.5);
  fieldLine(-34, -52.5, 34, -52.4);
  fieldLine(-34, 52.4, 34, 52.5);
  fieldLine(-34, -0.052, 34, 0.052);
}
function build(out, tier) {
  bowl(out, tier);
  shell(out, tier);
  runningTrack(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2));
