/** Carved sandstone memorial hall and its adjacent Shiva temple. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  yellow: { slot: 'wall', graph: 'stone_sandstone', metallic: 0, roughness: 0.86 },
  dark: { slot: 'foundation', graph: 'stone_basalt', metallic: 0, roughness: 0.9 },
  roof: { slot: 'roof', graph: 'stone_sandstone', metallic: 0, roughness: 0.84 },
  trim: { slot: 'trim', graph: 'stone_sandstone', metallic: 0, roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.09, roughness: 0.5 },
  door: { slot: 'door', graph: 'wood_plain', metallic: 0, roughness: 0.89 },
};

const sand = rgb('bc9f5f');
const bright = rgb('cfb779');
const edge = rgb('a99057');
const basalt = rgb('77746a');
const shade = rgb('605b4c');
const oak = rgb('77634e');
const glass = ['5f6761', '72817c', '75978a', '9f835c'].map(rgb);
const height = 20.8;

function quadFace(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function bay(out, frame, center, y, width, top, detail, isDoor = false) {
  const [end, sign, plane] = frame;
  const point = (u, v, d = 0) => (end ? [u, v, plane + sign * d] : [plane + sign * d, v, u]);
  const front = (slot, corners, color) =>
    quadFace(out, slot, end === sign > 0 ? corners : [...corners].reverse(), color);
  const n = detail.curves;
  if (n === 0) {
    const opening = [
      point(center - width, y - 2.2, -0.6),
      point(center + width, y - 2.2, -0.6),
      point(center + width, y, -0.6),
      point(center, top, -0.6),
      point(center - width, y, -0.6),
    ];
    if (end !== sign > 0) opening.reverse();
    out.addConvexPolygon(
      'glass',
      'palette:#ffffff',
      opening,
      normalFor(...opening.slice(0, 3)),
      (p) => [p[0], p[1]],
      glass[0],
    );
    return;
  }
  const arch = (i, inset) => {
    const t = (Math.PI * i) / n;
    return [
      center - (width - inset) * Math.cos(t),
      y + (top - y - inset * 0.72) * Math.sin(t) ** 0.76,
    ];
  };
  const lintel = top + 0.38;
  for (let i = 0; i < n; i++) {
    const a = arch(i, 0);
    const b = arch(i + 1, 0);
    const c = arch(i, 0.19);
    const d = arch(i + 1, 0.19);
    front(
      'yellow',
      [point(a[0], a[1]), point(b[0], b[1]), point(b[0], lintel), point(a[0], lintel)],
      sand,
    );
    front(
      'trim',
      [
        point(c[0], c[1], 0.105),
        point(d[0], d[1], 0.105),
        point(b[0], b[1], 0.12),
        point(a[0], a[1], 0.12),
      ],
      bright,
    );
    const corners = [
      point(c[0], y - 0.015, -0.7),
      point(d[0], y - 0.015, -0.7),
      point(d[0], d[1] + 0.02, -0.7),
      point(c[0], c[1] + 0.02, -0.7),
    ];
    // The endpoints of the glazing meet at the spring line.
    if (i > 0 && i < n - 1) front('glass', corners, glass[i % glass.length]);
  }
  const lintelBox = (u0, u1, low, hi, b, f, slot, tint) => {
    const p = point(u0, low, b);
    const q = point(u1, hi, f);
    const min = p.map((value, axis) => Math.min(value, q[axis]));
    const max = p.map((value, axis) => Math.max(value, q[axis]));
    box(out, slot, min, max, tint);
  };
  const bottom = y - (isDoor ? 3.51 : 2.15);
  lintelBox(
    center - width - 0.07,
    center - width + 0.24,
    bottom - 0.17,
    y + 0.04,
    -0.84,
    0.16,
    'trim',
    bright,
  );
  lintelBox(
    center + width - 0.24,
    center + width + 0.07,
    bottom - 0.17,
    y + 0.04,
    -0.84,
    0.16,
    'trim',
    bright,
  );
  lintelBox(
    center - width + 0.22,
    center + width - 0.22,
    bottom,
    y + 0.015,
    -0.75,
    -0.69,
    isDoor ? 'door' : 'glass',
    isDoor ? oak : glass[0],
  );
  if (detail.accent) {
    lintelBox(
      center - width + 0.19,
      center + width - 0.19,
      bottom + 1.08,
      bottom + 1.16,
      -0.72,
      -0.6,
      'trim',
      edge,
    );
    lintelBox(center - 0.038, center + 0.038, bottom, y + 0.24, -0.69, -0.6, 'trim', bright);
  }
}

function finial(out, x, z, base, h, detail) {
  const center = [x, z];
  const n = detail.accent ? 8 : 5;
  const ring = (t, r) => radialRing(base + t * h, h * r, h * r, n, center);
  loft(
    out,
    'roof',
    [ring(0, 0.38), ring(0.16, 0.39), ring(0.68, 0.25), ring(0.9, 0.08), ring(1, 0.023)],
    bright,
  );
}

function hall(out, detail) {
  const cx = -4.5;
  const x0 = cx - 8.2;
  const x1 = cx + 8.2;
  box(out, 'dark', [x0 - 0.85, 0, -7.75], [x1 + 0.85, 1.32, 7.3], basalt);
  box(out, 'yellow', [x0 + 0.86, 1.15, -6.27], [x1 - 0.86, 14.8, 5.88], sand);
  box(out, 'dark', [x0 - 0.19, 1.28, -7.16], [x1 + 0.21, 1.82, 6.77], basalt);
  for (let i = 0; i < detail.steps; i++) {
    const t = i / detail.steps;
    box(
      out,
      'dark',
      [cx - 3.71 + 0.23 * t, 0.06, 6.56],
      [cx + 3.71 - 0.23 * t, 0.21 + 1.68 * t, 10.32 - 3.22 * t],
      i % 2 ? basalt : edge,
    );
  }
  for (const [lo, hi, stretch, tint] of [
    [6.8, 7.17, 0.28, bright],
    [7.24, 7.64, 0.44, sand],
    [13.48, 13.83, 0.29, bright],
    [14.77, 15.31, 0.56, bright],
    [15.42, 15.68, 0.4, edge],
    [16.18, 16.65, 0.47, bright],
  ]) {
    box(out, 'trim', [x0 - stretch, lo, -6.98 - stretch], [x1 + stretch, hi, 6.74 + stretch], tint);
  }
  box(out, 'roof', [x0 + 0.12, 15.05, -6.55], [x1 - 0.15, 16.17, 6.45], edge);
  for (const z of [-7.06, 6.77]) {
    const sign = Math.sign(z);
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * 2.9;
      const door = i === 0 && sign > 0;
      bay(out, [true, sign, z], x, door ? 5.36 : 5.0, door ? 1.21 : 1.03, 6.54, detail, door);
      bay(out, [true, sign, z], x, 11.32, 1.02, 12.92, detail);
      if (detail.accent)
        box(out, 'trim', [x - 0.57, 13.85, z - 0.14], [x + 0.57, 14.45, z + 0.15], bright);
    }
  }
  for (const x of [x0 - 0.05, x1 + 0.05]) {
    const sign = x < cx ? -1 : 1;
    for (let i = -1; i <= 1; i++) {
      const z = i * 3.34 - 0.24;
      bay(out, [false, sign, x], z, 5.0, 1.06, 6.53, detail);
      bay(out, [false, sign, x], z, 11.43, 1.06, 13.08, detail);
    }
  }
  for (const z of [-6.46, 6.15]) {
    for (const x of [x0 + 0.55, x1 - 0.55]) finial(out, x, z, 16.32, 3.0, detail);
    if (detail.accent)
      for (let i = -2; i <= 2; i++)
        finial(out, cx + i * 2.35, z, 16.35, i === 0 ? 1.61 : 1.09, detail);
  }
}

function temple(out, detail) {
  const cx = 8.1;
  const z = -1.01;
  box(out, 'dark', [cx - 5.75, 0, -7.11], [cx + 5.65, 1.69, 5.05], basalt);
  box(out, 'yellow', [cx - 5.3, 1.57, -6.8], [cx + 5.27, 7.41, 3.98], sand);
  box(out, 'trim', [cx - 5.56, 7.18, -7.05], [cx + 5.51, 7.81, 4.74], bright);
  bay(out, [true, 1, 4.75], cx, 5.65, 1.29, 7.22, detail, true);
  const n = detail.curves > 8 ? 12 : 8;
  const main = [
    [7.76, 4.55],
    [8.81, 4.61],
    [11.05, 4.25],
    [13.1, 3.7],
    [15.3, 3.02],
    [17.3, 2.2],
    [18.6, 1.33],
    [19.12, 0.61],
  ];
  loft(
    out,
    'roof',
    main.map(([y, r]) => radialRing(y, r, r * 1.08, n, [cx, z], Math.PI / n)),
    sand,
  );
  finial(out, cx, z, 18.98, height - 18.98, detail);
  for (const x of [cx - 3.54, cx + 3.54])
    for (const cz of [-4.88, 2.67]) {
      finial(out, x, cz, 7.54, 4.66, detail);
      if (!detail.accent) continue;
      beam(out, 'trim', [x, 1.52, cz], [x, 7.51, cz], 0.26, 0.31, bright);
    }
  if (!detail.accent) return;
  main.slice(2, -1).forEach(([y, r]) => {
    loft(
      out,
      'trim',
      [
        radialRing(y - 0.12, r + 0.12, (r + 0.12) * 1.08, n, [cx, z], Math.PI / n),
        radialRing(y + 0.11, r + 0.12, (r + 0.12) * 1.08, n, [cx, z], Math.PI / n),
      ],
      bright,
      { cap: false },
    );
  });
}

function build(out, detail) {
  hall(out, detail);
  temple(out, detail);
}

export const buildSkyline = (out) => build(out, { steps: 2, curves: 0, accent: false });
export const buildDistrict = (out) => build(out, { steps: 5, curves: 6, accent: false });
export const buildStreet = (out) => build(out, { steps: 8, curves: 9, accent: true });
export const buildCloseup = (out) => build(out, { steps: 11, curves: 14, accent: true });
