import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.87 },
  canopy: { graph: 'metal_painted', slot: 'roof', metallic: 0.12, roughness: 0.58 },
  frame: { localRef: 'palette:#ffffff', slot: 'trim', metallic: 0.12, roughness: 0.6 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark reflective glazing',
    slot: 'window',
    metallic: 0.16,
    roughness: 0.24,
  },
};

const stone = [0.6, 0.55, 0.45];
const canopy = [0.27, 0.262, 0.232];
const joint = [0.05, 0.05, 0.045];
const roofTop = [0.36, 0.35, 0.315];
const blade = [0.21, 0.165, 0.125];
const mullion = [0.045, 0.045, 0.043];
const column = [0.028, 0.028, 0.028];
const fin = [0.17, 0.17, 0.16];
const glassLow = [0.065, 0.095, 0.105];
const glassHigh = [0.075, 0.085, 0.088];
const slab = [0.27, 0.26, 0.215];
const door = [0.014, 0.016, 0.018];
// The mapped roof outline, meters in the model frame, from the stern along starboard to the bow.
const outline = [
  [-22.2, -62.5],
  [-13.2, -64.5],
  [-4.2, -65.6],
  [13.6, -65.6],
  [22.7, -64.6],
  [31.3, -62.5],
  [34.2, -54],
  [36.4, -45.5],
  [38.1, -34.1],
  [38.8, -22.7],
  [38.7, -11.4],
  [38.1, -0.1],
  [36.6, 10],
  [34.2, 22.4],
  [31.2, 33.3],
  [27.3, 44.2],
  [21.8, 57.2],
  [19.5, 60.8],
  [16.4, 63.5],
  [12.7, 65.2],
  [8.6, 65.6],
  [4.5, 65.2],
  [0.9, 63.6],
  [-8.9, 54.2],
  [-15.1, 46.3],
  [-21, 37.7],
  [-25.8, 28.7],
  [-30.4, 19.4],
  [-34, 10],
  [-36.4, 1.5],
  [-37.9, -6.8],
  [-38.6, -15.3],
  [-38.8, -24],
  [-38.1, -32.5],
  [-36.9, -41.1],
  [-34.8, -49.4],
  [-30.7, -59.8],
];
const plinthBottom = -4.5;
// 96 glazing bays of 3.6 m, each with a station in its middle for the tight curves.
const bays = 192;
const nose = 0.35;
const crown = 1.5;
/** Floor edges behind the glass, and the height where the louvers begin. */
const floors = [
  [4.4, 5.05],
  [9.45, 10.15],
];
const louversFrom = 11.5;

const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const clamp = (value) => Math.min(1, Math.max(0, value));
/** A value given at the stern, amidships and at the bow, joined by one smooth curve. */
const along = (stern, middle, bow, z) => {
  const t = z / 66;
  return middle + ((bow - stern) / 2) * t + ((bow + stern) / 2 - middle) * t * t;
};
// Fitted to two photographs whose cameras were solved against the mapped outline.
const edgeHeight = (z) => along(22.5, 23.6, 32.9, z);
const glassInset = (z) => along(3.8, 1.7, 5.9, z);
const glassDrop = (z) => along(4, 1.3, 3.6, z);
/** The walls rake: every mullion stands this far behind its head. */
const rake = (z) => {
  const t = clamp((z + 61.8) / 62);
  return 10.5 * t * t * (3 - 2 * t);
};
const narrow = (z) => mix(0.94, 0.9, clamp((z + 50) / 20));

/** Cut the corners of the mapped outline twice, then walk around it in equal steps from the bow. */
function walk() {
  let ring = outline;
  for (let pass = 0; pass < 2; pass++)
    ring = ring.flatMap((point, i) => {
      const next = ring[(i + 1) % ring.length];
      return [blend(point, next, 0.25), blend(point, next, 0.75)];
    });
  const bow = ring.reduce((best, point, i) => (point[1] > ring[best][1] ? i : best), 0);
  ring = [...ring.slice(bow), ...ring.slice(0, bow)];
  ring.push(ring[0]);
  const reach = [0];
  for (let i = 1; i < ring.length; i++)
    reach.push(
      reach[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]),
    );
  return Array.from({ length: bays }, (_, k) => {
    const at = (reach[reach.length - 1] * k) / bays;
    const i = Math.max(
      1,
      reach.findIndex((r) => r >= at - 1e-9),
    );
    return blend(ring[i - 1], ring[i], (at - reach[i - 1]) / (reach[i] - reach[i - 1]));
  });
}
const path = walk();
/** One vertical section every 1.8 m: roof edge, head and foot of the glass, outward direction. */
export const sections = path.map(([x, z], i) => {
  const [before, after] = [path[(i + bays - 1) % bays], path[(i + 1) % bays]];
  const length = Math.hypot(after[0] - before[0], after[1] - before[1]);
  const out = [(after[1] - before[1]) / length, 0, (before[0] - after[0]) / length];
  const inset = glassInset(z);
  const head = [x - out[0] * inset, edgeHeight(z) - glassDrop(z), z - out[2] * inset];
  const foot = [head[0] * narrow(head[2]), 0, head[2] - rake(head[2])];
  return { x, z, out, inset, head, foot };
});
/** A point on the glass at a height, moved outward by `proud`. */
const onGlass = ({ head, foot, out }, y, proud = 0) => {
  const point = blend(foot, head, y / head[1]);
  return point.map((value, i) => value + out[i] * proud);
};

function panel(out, slot, points, outward, color) {
  const normal = normalFor(...points.slice(0, 3));
  const reverse = normal.reduce((total, n, i) => total + n * outward[i], 0) < 0;
  const vertices = reverse ? points.toReversed() : points;
  if (vertices.length === 4) quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      vertices,
      normalFor(...vertices),
      vertices.map(([x, , z]) => [x / 4, z / 4]),
      color,
    );
}
/** Four corners that do not lie in one plane, as two triangles. */
function twisted(out, slot, [a, b, c, d], outward, color) {
  panel(out, slot, [a, b, c], outward, color);
  panel(out, slot, [a, c, d], outward, color);
}

/** A bar across one bay that ends where the sloping roof cuts it off. */
function bar(out, a, b, y, draw) {
  const room = [a, b].map(({ head }) => head[1] - 0.2 - y);
  if (room[0] <= 0 && room[1] <= 0) return;
  let [from, to] = [0, 1];
  if (room[0] < 0) from = room[0] / (room[0] - room[1]);
  if (room[1] < 0) to = room[0] / (room[0] - room[1]);
  if (to - from < 0.12) return;
  const point = (t, height, proud) =>
    blend(onGlass(a, height, proud), onGlass(b, height, proud), t);
  draw(
    (height, proud) => point(from, height, proud),
    (height, proud) => point(to, height, proud),
  );
}

/** The leaning fin that parts the glass at the bow and carries on through the roof. */
function bowFin(out) {
  // Its line was triangulated from both photographs.
  const front = (y) => [mix(7.4, 9.1, y / 29.2), y, mix(50, 60.6, y / 29.2)];
  const side = (y, half, sign, back) => {
    const [x, , z] = front(y);
    return [x + sign * half, y, z - back];
  };
  const [low, high] = [-0.4, 36.6];
  const foot = [
    side(low, 0.65, -1, 0),
    side(low, 0.65, 1, 0),
    side(low, 0.65, 1, 2),
    side(low, 0.65, -1, 2),
  ];
  // The tip slants down to the roof behind it.
  const tip = [
    side(high, 0.3, -1, 0),
    side(high, 0.3, 1, 0),
    side(high - 2.4, 0.3, 1, 2.6),
    side(high - 2.4, 0.3, -1, 2.6),
  ];
  const outward = [
    [0, 0, 1],
    [1, 0, 0],
    [0, 0, -1],
    [-1, 0, 0],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    twisted(out, 'frame', [foot[i], foot[j], tip[j], tip[i]], outward[i], fin);
  }
  twisted(out, 'frame', tip, [0, 1, 0], fin);
}

function opera(out, detail) {
  // Farther levels leave out stations, but keep the tight curves of the bow and the stern corners.
  const step = [8, 4, 2][detail];
  const kept = sections
    .map((section, i) => ({ ...section, i }))
    .filter(({ i, x, z }) => {
      const tight = z > 54 || (z < -56 && Math.abs(x) > 24);
      return i % step === 0 || (tight && i % (step / 2) === 0);
    });
  prism(
    out,
    'limestone',
    kept.map(({ foot, out: [x, , z] }) => [foot[0] + x * 0.7, foot[2] + z * 0.7]).toReversed(),
    // Carry the base down to the rendered waterfront grade; the glass meets the plaza at zero.
    plinthBottom,
    0.12,
    stone,
  );
  const levels = detail
    ? [
        [0.05, floors[0][0], glassLow],
        [floors[0][0], floors[0][1], slab],
        [floors[0][1], floors[1][0], glassLow],
        [floors[1][0], floors[1][1], slab],
        [floors[1][1], Infinity, glassHigh],
      ]
    : [
        [0.05, floors[1][1], glassLow],
        [floors[1][1], Infinity, [0.115, 0.105, 0.092]],
      ];
  const soffit = [[0, 0.2, 0.22, 0.6, 1], [0, 0.5, 1], [0, 1]][2 - detail];
  const rings = detail ? [1, 0.68, 0.36, 0] : [1, 0.5, 0];
  /** The underside bulges from the head of the glass to the roof edge. */
  const under = ({ x, z, out: dir, inset }, t) => {
    const back = inset * (1 - t);
    const fall = (glassDrop(z) - nose) * (1 - t) ** 0.75;
    return [x - dir[0] * back, edgeHeight(z) - nose - fall, z - dir[2] * back];
  };
  const roof = ({ x, z }, s) => [x * s, edgeHeight(z * s) + crown * (1 - s * s), z * s];
  const up = [0, 1, 0];
  for (let k = 0; k < kept.length; k++) {
    const [a, b] = [kept[k], kept[(k + 1) % kept.length]];
    const outward = [a.out[0] + b.out[0], 0, a.out[2] + b.out[2]];
    for (const [base, top, color] of levels) {
      const [ya, yb] = [a, b].map(({ head }) => Math.min(top, head[1]));
      twisted(
        out,
        'glass',
        [onGlass(a, base), onGlass(b, base), onGlass(b, yb), onGlass(a, ya)],
        outward,
        color,
      );
    }
    const below = [outward[0], -1, outward[2]];
    for (let i = 1; i < soffit.length; i++) {
      const [s, t] = [soffit[i - 1], soffit[i]];
      const line = detail > 1 && i === 2 && a.z > 0 && b.z > 0;
      twisted(
        out,
        'canopy',
        [under(a, s), under(b, s), under(b, t), under(a, t)],
        below,
        line ? joint : canopy,
      );
    }
    panel(out, 'canopy', [under(a, 1), under(b, 1), roof(b, 1), roof(a, 1)], outward, canopy);
    for (let i = 1; i < rings.length; i++) {
      const [s, t] = [rings[i - 1], rings[i]];
      if (t) twisted(out, 'canopy', [roof(a, s), roof(b, s), roof(b, t), roof(a, t)], up, roofTop);
      else panel(out, 'canopy', [roof(a, s), roof(b, s), roof(a, 0)], up, roofTop);
    }
    if (!detail) continue;

    // Transoms of the clear glass, then the louvers that stand before it.
    const strip = (height, half, proud, color) =>
      bar(out, a, b, height, (from, to) =>
        twisted(
          out,
          'frame',
          [
            from(height - half, proud),
            to(height - half, proud),
            to(height + half, proud),
            from(height + half, proud),
          ],
          outward,
          color,
        ),
      );
    if (detail > 1) for (const y of [1.3, 2.75, 6.2, 7.3, 8.4]) strip(y, 0.05, 0.05, mullion);
    const pitch = detail > 1 ? 0.75 : 2.25;
    for (let row = 0; row < 26; row++) {
      const y = louversFrom + row * pitch;
      if (detail === 1) {
        strip(y, 0.32, 0.3, blade);
        continue;
      }
      bar(out, a, b, y, (from, to) => {
        const [tipA, tipB] = [from(y + 0.05, 0.45), to(y + 0.05, 0.45)];
        const face = [from(y - 0.13, 0.03), to(y - 0.13, 0.03), tipB, tipA];
        twisted(out, 'frame', face, below, blade);
        twisted(out, 'frame', [tipA, tipB, to(y + 0.05, 0.03), from(y + 0.05, 0.03)], up, blade);
      });
    }
  }
  if (detail > 1)
    for (const section of sections.filter((_, i) => i % 2 === 0))
      tube(
        out,
        'frame',
        onGlass(section, 0.1, 0.06),
        onGlass(section, section.head[1] - 0.05, 0.06),
        0.09,
        mullion,
        4,
      );
  // Every third mullion is a dark column. The bow fin takes the place of the first one.
  for (let i = 6; i < bays; i += 6) {
    const k = kept.findLastIndex((section) => section.i <= i);
    const [a, b] = [kept[k], kept[(k + 1) % kept.length]];
    const span = (b.i || bays) - a.i;
    const wide = 0.2;
    const t = Math.min(1 - wide / span, Math.max(wide / span, (i - a.i) / span));
    const edge = (at, y) => blend(onGlass(a, y, 0.09), onGlass(b, y, 0.09), at);
    const top = mix(a.head[1], b.head[1], t) - 0.35;
    if (detail)
      twisted(
        out,
        'frame',
        [
          edge(t - wide / span, 0.1),
          edge(t + wide / span, 0.1),
          edge(t + wide / span, top),
          edge(t - wide / span, top),
        ],
        a.out,
        column,
      );
  }
  if (detail) {
    // Entrances toward the lake and toward the plaza, below a shallow canopy.
    for (const i of [178, 180, 10, 12]) {
      const k = kept.findLastIndex((section) => section.i <= i);
      const [a, b] = [kept[k], kept[(k + 1) % kept.length]];
      const point = (t, y, proud) => blend(onGlass(a, y, proud), onGlass(b, y, proud), t);
      const [from, to] = [0.12, 0.88];
      twisted(
        out,
        'glass',
        [point(from, 0.15, 0.14), point(to, 0.15, 0.14), point(to, 2.5, 0.14), point(from, 2.5, 0.14)],
        a.out,
        door,
      );
    }
  }
  bowFin(out);
}

export const buildSkyline = (out) => opera(out, 0);
export const buildDistrict = (out) => opera(out, 1);
export const buildMaster = (out) => opera(out, 2);
