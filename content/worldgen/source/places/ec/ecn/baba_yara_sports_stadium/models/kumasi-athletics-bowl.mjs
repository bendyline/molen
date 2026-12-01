/** Open stadium, striped seating, athletics lanes and covered Baba Yara grandstand. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  ground: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.92, metallic: 0 },
  wall: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.87, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.68, metallic: 0.17 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.16 },
  seats: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.83, metallic: 0 },
  field: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.9, metallic: 0 },
  windows: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.09 },
};
const concrete = [0.531, 0.511, 0.465],
  zinc = [0.54, 0.57, 0.546],
  pitch = [0.245, 0.403, 0.144],
  terracotta = [0.58, 0.29, 0.226];
const seatColors = [
  [0.595, 0.144, 0.103],
  [0.793, 0.611, 0.14],
  [0.237, 0.479, 0.211],
];
const whiting = [0.84, 0.808, 0.71],
  smoke = [0.164, 0.248, 0.252];
const tint = (rgb, k) => rgb.map((v) => v * k);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

function oval(r, y, curve, straight) {
  const values = [];
  for (const sign of [1, -1]) {
    for (let i = 0; i <= curve; i++) {
      const t = Math.PI * (i / curve - 0.5);
      values.push([sign * (42.2 + r * Math.cos(t)), y, -sign * r * Math.sin(t)]);
    }
    for (let i = 1; i < straight; i++)
      values.push([sign * (42.2 - (84.4 * i) / straight), y, -sign * r]);
  }
  return values;
}
function band(out, slot, a, b, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const p = [a[i], b[i], b[j], a[j]];
    face(out, slot, p, typeof color === 'function' ? color(i) : color);
  }
}
function track(out, tier, curve, straight) {
  box(out, 'field', [-55, 0, -35], [55, 0.23, 35], tint(pitch, 0.91));
  const inset = oval(36.6, 0.221, curve, 1);
  out.addConvexPolygon(
    'field',
    'palette:#ffffff',
    inset,
    [0, 1, 0],
    ([x, , z]) => [x, z],
    tint(pitch, 0.96),
  );
  band(
    out,
    'field',
    oval(36.55, 0.24, curve, straight),
    oval(47.7, 0.24, curve, straight),
    terracotta,
  );
  band(
    out,
    'ground',
    oval(47.7, 0.25, curve, straight),
    oval(50.1, 0.25, curve, straight),
    tint(concrete, 0.91),
  );
  const n = tier === 'skyline' ? 2 : tier === 'district' ? 4 : 8;
  for (let i = 0; i <= n; i++) {
    const a = 37.6 + (9.76 * i) / n;
    band(
      out,
      'field',
      oval(a, 0.27, curve, straight),
      oval(a + 0.067, 0.27, curve, straight),
      whiting,
    );
  }
  for (let i = 0; i < 10; i++) {
    const a = -52.5 + i * 10.5;
    box(
      out,
      'field',
      [a, 0.24, -33.98],
      [a + 10.48, 0.245, 33.98],
      tint(pitch, i % 2 ? 1.02 : 0.93),
    );
  }
  const line = (x, z, a, b) => box(out, 'field', [x, 0.25, z], [a, 0.255, b], whiting);
  for (const s of [-1, 1]) {
    const z = s * 34;
    line(-52.55, z - 0.05, 52.55, z + 0.05);
    const x = s * 52.5;
    line(x - 0.05, -34, x + 0.05, 34);
    const a = x - s * 16.5;
    line(a - 0.05, -20.16, a + 0.05, 20.16);
    for (const y of [-20.16, 20.16]) line(Math.min(x, a), y - 0.05, Math.max(x, a), y + 0.05);
  }
  line(-0.05, -34, 0.05, 34);
  if (tier !== 'skyline')
    for (let i = 0; i < 24; i++) {
      const t = (2 * Math.PI * i) / 24,
        u = (2 * Math.PI * (i + 1)) / 24;
      const point = (phi, r) => [r * Math.cos(phi), 0.257, r * Math.sin(phi)];
      face(out, 'field', [point(t, 9.1), point(u, 9.1), point(u, 9.2), point(t, 9.2)], whiting);
    }
}
function bowl(out, tier, curve, straight) {
  const inner = 50.1,
    outer = 74.8;
  loft(
    out,
    'wall',
    [oval(outer, 0, curve, straight), oval(outer, 12.6, curve, straight)],
    concrete,
    { cap: false },
  );
  band(
    out,
    'ground',
    oval(outer - 1.3, 12.6, curve, straight),
    oval(outer, 12.6, curve, straight),
    tint(concrete, 1.14),
  );
  const rows = tier === 'master' ? 30 : tier === 'district' ? 10 : 4;
  for (let i = 0; i < rows; i++) {
    const a = inner + ((outer - inner - 1.3) * i) / rows,
      b = inner + ((outer - inner - 1.3) * (i + 1)) / rows;
    const y = 1 + (11.6 * (i + 1)) / rows,
      down = 1 + (11.6 * i) / rows;
    const color = seatColors[Math.min(2, Math.floor(((i + 0.5) * 3) / rows))];
    const r = (z) => oval(z, y, curve, straight);
    band(out, 'wall', oval(a, down, curve, straight), r(a), tint(concrete, 0.65));
    band(out, 'seats', r(a), r(b), (k) => {
      const stair = k % Math.max(4, straight / 2) === 0 && tier !== 'skyline';
      const frontStraight = curve + 1 + k >= curve * 2 + straight * 2 && k > curve * 2 + straight;
      const middle = Math.abs(k - (curve * 2 + straight * 1.5));
      const star =
        frontStraight &&
        middle < 1 + (1 - Math.abs((i + 0.5) / rows - 0.49) * 9) * 2 &&
        Math.abs((i + 0.5) / rows - 0.49) < 0.12;
      return stair
        ? tint(concrete, 0.83)
        : star
          ? [0.09, 0.091, 0.075]
          : tint(color, 0.86 + (k % 5) * 0.039);
    });
  }
}
function stand(out, tier) {
  box(out, 'wall', [-51, 0, 70], [51, 4.3, 80.75], tint(concrete, 0.98));
  box(out, 'windows', [-49.7, 4.28, 70.2], [49.7, 11.25, 80], tint(smoke, 0.88));
  box(out, 'wall', [-50.5, 11.25, 70], [50.5, 12.72, 80.65], tint(concrete, 1.04));
  const n = tier === 'master' ? 17 : tier === 'district' ? 9 : 4;
  for (let i = 0; i < n; i++) {
    const a = -49 + (98 * i) / n;
    box(out, 'wall', [a, 0, 79.75], [a + 0.46, 19.2, 80.5], tint(concrete, 0.96));
    if (tier !== 'skyline')
      beam(
        out,
        'trim',
        [a + 0.25, 19.46, 80.15],
        [a + 0.25, 22.25, 50.72],
        0.27,
        0.52,
        tint(zinc, 0.74),
      );
  }
  for (let i = 0; i < n; i++) {
    const a = -52 + (104 * i) / n,
      b = -52 + (104 * (i + 1)) / n;
    face(
      out,
      'roof',
      [
        [a, 22.89, 49],
        [a, 20.17, 82],
        [b, 20.17, 82],
        [b, 22.89, 49],
      ],
      tint(zinc, 0.94 + (i % 5) * 0.04),
    );
    face(
      out,
      'roof',
      [
        [a, 22.31, 49],
        [b, 22.31, 49],
        [b, 19.6, 82],
        [a, 19.6, 82],
      ],
      tint(zinc, 0.78),
    );
  }
  beam(out, 'trim', [-52, 22.55, 49], [52, 22.55, 49], 0.4, 0.57, tint(zinc, 0.95));
  if (tier === 'skyline') return;
  for (let i = 0; i < 5; i++) {
    const z = 81.2 + 1.33 * i;
    box(
      out,
      'ground',
      [-33, 0, z],
      [33, 1.9 - 0.34 * i, z + 1.33],
      tint(concrete, 0.92 + 0.018 * i),
    );
  }
}
function lights(out, tier) {
  for (const x of [-88, 88])
    for (const z of [-63, 63]) {
      box(out, 'wall', [x - 1.1, 0, z - 1.1], [x + 1.1, 1.2, z + 1.1], concrete);
      box(out, 'trim', [x - 0.36, 1.2, z - 0.36], [x + 0.36, 35.1, z + 0.36], tint(zinc, 0.84));
      const inside = z + Math.sign(z) * -0.47;
      box(
        out,
        'trim',
        [x - 3.22, 33.15, inside - 0.27],
        [x + 3.22, 36.6, inside + 0.27],
        tint(zinc, 0.69),
      );
      if (tier !== 'skyline')
        for (let i = 0; i < 5; i++) {
          const a = x - 2.76 + 1.09 * i,
            b = z + Math.sign(z) * -0.75;
          box(
            out,
            'windows',
            [a, 33.49, b - 0.08],
            [a + 0.78, 36.23, b + 0.08],
            tint(whiting, 0.73),
          );
        }
    }
}
function build(out, tier) {
  const curve = tier === 'master' ? 28 : tier === 'district' ? 14 : 8,
    straight = tier === 'master' ? 18 : tier === 'district' ? 8 : 5;
  if (tier === 'skyline') {
    box(out, 'field', [-52.5, 0, -34], [52.5, 0.24, 34], pitch);
    const inside = oval(36.56, 0.218, curve, 1);
    out.addConvexPolygon(
      'field',
      'palette:#ffffff',
      inside,
      [0, 1, 0],
      ([x, , z]) => [x, z],
      tint(pitch, 0.94),
    );
    band(
      out,
      'field',
      oval(36.55, 0.22, curve, straight),
      oval(47.7, 0.22, curve, straight),
      terracotta,
    );
  } else track(out, tier, curve, straight);
  bowl(out, tier, curve, straight);
  stand(out, tier);
  lights(out, tier);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
