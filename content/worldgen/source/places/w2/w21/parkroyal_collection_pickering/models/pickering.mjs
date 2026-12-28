/** PARKROYAL's E-plan hotel wings, planted sky gardens and striated podium. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad, tube, tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  plinth: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  garden: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.22, roughness: 0.39 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.58 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0.06, roughness: 0.8 },
};

const stone = ['a39e94', 'c1bfb4', '777471', '9e9b93'].map(rgb);
const glass = ['415d72', '506a7c', '607b8c', '384e61'].map(rgb);
const foliage = ['60774a', '708556', '536940', '798c59', '667c4b'].map(rgb);
const leafShadow = rgb('4c5f3a');
const grey = rgb('97978a');
const slate = rgb('556667');
const water = rgb('456f72');
const shade = rgb('807d6b');

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function slab(out, detail, { x0, x1, low, high, back, front, wave, phase, slot = 'stone', tint }) {
  const n = detail.curve;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const x = x0 + t * (x1 - x0);
    const z =
      front +
      wave * (0.5 * Math.sin(t * Math.PI * 6 + phase) + 0.35 * Math.sin(t * Math.PI * 2 - 0.8));
    return [x, z];
  });
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    face(
      out,
      slot,
      [
        [a[0], low, a[1]],
        [b[0], low, b[1]],
        [b[0], high, b[1]],
        [a[0], high, a[1]],
      ],
      tint,
    );
    face(
      out,
      slot,
      [
        [a[0], high, back],
        [a[0], high, a[1]],
        [b[0], high, b[1]],
        [b[0], high, back],
      ],
      tint,
    );
    face(
        out,
        slot,
        [
          [b[0], low, back],
          [b[0], low, b[1]],
          [a[0], low, a[1]],
          [a[0], low, back],
        ],
        tint,
      );
  }
  for (const [side, [x, z]] of [
    [-1, points[0]],
    [1, points.at(-1)],
  ]) {
    const end = [
      [x, low, back],
      [x, low, z],
      [x, high, z],
      [x, high, back],
    ];
    if (side > 0) end.reverse();
    face(out, slot, end, tint);
  }
  box(out, slot, [x0, low, back - 0.2], [x1, high, back + 0.36], tint);
}

function plant(out, x, y, z, r, h, detail, variation) {
  const n = detail.plants > 20 ? 7 : 5;
  const leaf = (y, scale, off) =>
    radialRing(y, r * scale, Math.max(0.4, r * scale * 0.86), n, [x + off, z - off * 0.3]);
  loft(
    out,
    'garden',
    [
      leaf(y, 0.55, 0),
      leaf(y + h * 0.49, 1.14, r * 0.08),
      leaf(y + h * 0.91, 0.61, r * 0.18),
      leaf(y + h, 0.15, 0.1),
    ],
    foliage[variation % foliage.length],
    { cap: true },
  );
  if (h > 4 && detail.plants > 19)
    beam(out, 'metal', [x, y - 0.27, z], [x + r * 0.06, y + h * 0.45, z], 0.31, 0.34, shade);
}

// The pod of guestrooms occupies part of way 172271707. Leave the western end
// of the podium free of room blocks, as shown by OSM parts 393410563–565.
function base(out, detail) {
  loft(out, 'plinth', [
    chamferedRectangle(0, 0, 0.45, 155.5, 32.3, 2),
    chamferedRectangle(0, 0.42, 0.45, 155.5, 32.3, 2),
  ], grey);
  box(out, 'glass', [-76.8, 0.4, -15.6], [76.8, 10.1, 7], glass[0]);
  box(out, 'stone', [-76.5, 9.8, -15.4], [76.5, 25.8, 8.9], stone[2]);
  const n = detail.curve <= 5 ? 4 : detail.curve <= 10 ? 8 : 17;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y = 9.25 + t * 16.75;
    slab(out, detail, {
      x0: -77.5,
      x1: 77.6,
      low: y - 0.8,
      high: y,
      back: -15.7,
      front: 14.15 + 0.43 * Math.sin(t * 10),
      wave: 2.5,
      phase: t * 3.5,
      tint: stone[i % stone.length],
    });
  }
  for (const x of [-71, -50, -29, -8, 13, 34, 55, 72]) {
    tube(out, 'stone', [x, 0.4, 10.8], [x, 9, 10.8], 0.81, stone[1], detail.curve > 10 ? 12 : 6);
  }
  box(out, 'roof', [-77, 25.63, -15.6], [77, 26.14, 14.6], shade);
  if (detail.curve > 5) {
    box(out, 'garden', [-6, 26.13, 3.9], [19, 26.21, 11.5], water);
    for (let i = 0; i < 3; i++)
      box(out, 'plinth', [-10, i * 0.135, 16 + i * -0.4], [11, 0.135 * (i + 1), 17.3 - 0.36 * i], grey);
    for (const x of [-72, -52, -30, 22, 48, 70])
      plant(out, x, 26.05, 11.5, 2.4, 5.7, detail, Math.floor(Math.abs(x)));
  }
  if (detail.curve > 10) {
    // The wide lobby has a double-height glazed wall behind round columns.
    for (let x = -32; x <= 32; x += 4)
      box(out, 'metal', [x - 0.07, 0.42, 6.94], [x + 0.07, 8.63, 7.14], slate);
    for (const x of [-3, 3]) {
      box(out, 'glass', [x - 2.2, 0.42, 7.08], [x + 2.2, 3.8, 7.24], glass[3]);
      for (const dx of [-2.2, 0, 2.2])
        box(out, 'metal', [x + dx - 0.09, 0.42, 7.23], [x + dx + 0.09, 3.8, 7.46], shade);
      box(out, 'metal', [x - 2.33, 3.78, 7.06], [x + 2.33, 4.1, 7.52], stone[1]);
    }
    for (const [x, tint] of [[-2, rgb('ba8234')], [8, rgb('264467')]]) {
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        if (Math.cos(a) > 0.7) continue;
        const n = (y, r) => [x + Math.sin(a) * r, y, 13.25 + Math.cos(a) * r];
        tubePath(out, 'metal', [n(26.05, 1.4), n(28.1, 1.4), n(29.1, 0.44), n(29.7, 0.44)], 0.047, tint, 4);
      }
      tubePath(out, 'metal', radialRing(29.7, 0.44, 0.44, 16, [x, 13.25]), 0.052, tint, 4, true);
      box(out, 'stone', [x - 0.8, 26.12, 12.4], [x + 0.8, 26.67, 13.8], stone[1]);
    }
  }
}

function tower(out, detail, [x, width, depth, top], i) {
  const inner = chamferedRectangle(x, 33.6, 0.4, width, depth, 0.62);
  for (const px of [x - width * 0.39, x + width * 0.39])
    for (const pz of [-13, 1, 13])
      if (detail.curve > 5 || pz !== 1) tube(out, 'stone', [px, 25.94, pz], [px, 33.7, pz], 0.6, stone[1], detail.curve > 10 ? 10 : 5);
  const upper = inner.map(([x, , z]) => [x, top, z]);
  loft(out, 'glass', [inner, upper], glass[i % glass.length]);
  box(
    out,
    'roof',
    [x - width * 0.494, top - 0.35, 0.4 - depth * 0.49],
    [x + width * 0.494, top + 0.2, 0.4 + depth * 0.49],
    stone[2],
  );
  const ext = x + width * 0.5;
  const zNear = depth * 0.5 + 0.4;
  const zFar = -depth * 0.5 + 0.4;
  const tinted = detail.curve <= 5 ? 3 : detail.curve <= 10 ? 7 : detail.curve + 1;
  for (let col = 1; col <= tinted; col++) {
    const u = x - width * 0.5 + (col * width) / (tinted + 1);
    for (const [z, sign] of [
      [zNear, 1],
      [zFar, -1],
    ]) {
      const p = [
        [u - 0.24, 33.6, z + sign * 0.035],
        [u + 0.19, 33.6, z + sign * 0.035],
        [u + 0.19, top - 0.3, z + sign * 0.035],
        [u - 0.24, top - 0.3, z + sign * 0.035],
      ];
      if (sign < 0) p.reverse();
      face(out, 'metal', p, col % 4 === 0 ? stone[3] : slate);
    }
    if (detail.curve <= 10) continue;
    const z = -depth * 0.5 + 0.4 + (col * depth) / (tinted + 1);
    face(
      out,
      'metal',
      [
        [ext + 0.035, 33.6, z + 0.16],
        [ext + 0.035, 33.6, z],
        [ext + 0.035, top - 0.24, z],
        [ext + 0.035, top - 0.24, z + 0.16],
      ],
      slate,
    );
  }
  const dy = detail.curve <= 5 ? 17.6 : detail.curve <= 10 ? 8.0 : 4.45;
  for (let y = 36; y + 0.6 < top; y += dy) {
    box(
      out,
      'metal',
      [x - width / 2, y, zNear - 0.07],
      [x + width / 2, y + 0.12, zNear + 0.065],
      grey,
    );
    if (detail.curve > 10)
      box(
        out,
        'metal',
        [x - width / 2, y, zFar - 0.066],
        [x + width / 2, y + 0.12, zFar + 0.066],
        grey,
      );
  }
}

function gardens(out, detail) {
  // The mapped ledges sit at 33.6, 51.6 and 69.6 m. Break the planting
  // between wings so the glazing remains visible from above the park.
  for (const [left, right] of [[-61, -24], [-9, 28]]) {
    for (const [i, y] of [33.6, 51.6, 69.6].entries()) {
      const n = detail.curve < 10 ? 0 : detail.curve < 18 ? 5 : 8;
      const terrace = {
        x0: left,
        x1: right,
        low: y - 0.98,
        high: y,
        back: -1.95,
        front: 13.21,
        wave: 3.2,
        phase: 0.8 * i,
      };
      slab(out, detail, { ...terrace, tint: stone[0] });
      slab(out, detail, {
        ...terrace,
        low: y - 0.1,
        high: y + 0.28,
        front: 12.85,
        back: 0.8,
        tint: leafShadow,
        slot: 'garden',
      });
      for (let j = 0; j < n; j++) {
        const x = left + 3 + (right - left - 6) * j / (n - 1);
        const h = 2.4 + 2.3 * Math.abs(Math.sin(j * 7 + i));
        plant(out, x, y + 0.22, 8.9 + Math.sin(j + i), 2.4, h, detail, i * 5 + j);
      }
    }
  }
}

function build(out, detail) {
  base(out, detail);
  const towers = [
    [-68.6, 17, 32.6, 88.8],
    [-16.55, 16.9, 32.7, 88.8],
    [35.38, 17, 32.7, 88.8],
  ];
  for (const [a,b] of [[-60.22, -24.9], [-8.23, 26.98]]) {
    box(out, 'glass', [a, 33.58, -11.18], [b, 78.5, -1.6], glass[2]);
    box(out, 'roof', [a, 78.42, -11.21], [b, 78.6, -1.58], stone[2]);
  }
  towers.forEach((part, i) => tower(out, detail, part, i));
  gardens(out, detail);
}

export const buildSkyline = (out) => {
  box(out, 'stone', [-77, 0, -15.7], [77, 26, 16], stone[0]);
  box(out, 'garden', [-76.5, 25.9, -15.5], [76.5, 27, 15.8], foliage[1]);
  for (const x of [-68.6, -16.55, 35.38]) {
    box(out, 'glass', [x - 8.5, 33.6, -16], [x + 8.5, 89, 16.7], glass[0]);
    for (const px of [x - 6, x + 6])
      for (const z of [-12, 12]) box(out, 'stone', [px - 0.75, 26, z - 0.75], [px + 0.75, 34, z + 0.75], stone[1]);
  }
  for (const [left,right] of [[-60.2, -24.9], [-8.2, 27]]) {
    box(out, 'glass', [left, 33.6, -11.2], [right, 78.6, -1.5], glass[1]);
    for (const y of [33.6, 51.6, 69.6]) {
      box(out, 'stone', [left, y - 1.3, -1.7], [right, y, 14], stone[0]);
      box(out, 'garden', [left + 1, y - 0.1, 1.2], [right - 1, y + 2, 12.5], foliage[1]);
    }
  }
};
export const buildDistrict = (out) => build(out, { curve: 10, plants: 12 });
export const buildStreet = (out) => build(out, { curve: 18, plants: 22 });
export const buildCloseup = outward((out) => build(out, { curve: 34, plants: 31 }));
