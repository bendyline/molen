/**
 * The original 2015 assembly seat: a tall domed rotunda between two curved wings round open courts.
 * Storeys, columns, windows and colors follow the open photographs of 2013 listed in
 * reference-rights/open-review.md; the outlines are OSM relation 7647149.
 */
import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';

export const surfaces = {
  outer: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  edge: { slot: 'trim', graph: 'stone_marble', roughness: 0.69 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.24, roughness: 0.73 },
  cap: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.43 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
};
const clay = rgb('c98d7f');
const shade = rgb('c48878');
const copper = rgb('c88d80');
const cream = rgb('e6dcc6');
const pale = rgb('eee6d3');
const step = rgb('a59d8b');
const roof = rgb('686b62');
const pane = rgb('38494c');
const rings = [
  [
    [-60.768, -57.085],
    [-60.768, -19.279],
    [-72.903, -19.541],
    [-72.987, -11.131],
    [-78.763, -11.137],
    [-78.763, -7.691],
    [-83.213, -7.783],
    [-83.357, -0.275],
    [-78.738, -0.191],
    [-78.727, 4.256],
    [-73.039, 4.242],
    [-73.05, 10.873],
    [-60.823, 10.852],
    [-60.883, 43.83],
    [-41.645, 43.872],
    [-40.706, 11.182],
    [-39.237, 11.22],
    [-39.055, 3.737],
    [-29.919, 3.961],
    [-28.421, 8.299],
    [-25.767, 15.842],
    [-19.181, 23.18],
    [-10.599, 28.03],
    [-0.907, 29.865],
    [8.864, 28.494],
    [17.681, 24.075],
    [24.611, 17.05],
    [28.932, 8.186],
    [46.756, 7.882],
    [46.958, 19.41],
    [67.875, 19.05],
    [67.21, -13.023],
    [60.638, -32.442],
    [48.811, -47.033],
    [35.788, -56.766],
    [18.734, -63.447],
    [-0.012, -65.758],
    [-17.942, -63.782],
    [-30.944, -57.857],
    [-41.777, -50.605],
    [-41.489, -57.087],
  ],
  [
    [-39.322, -4.556],
    [-29.48, -4.283],
    [-28.259, -10.433],
    [-23.612, -18.475],
    [-16.725, -24.706],
    [-8.256, -28.503],
    [-5.532, -28.812],
    [-4.923, -49.947],
    [-15.964, -47.157],
    [-24.073, -42.664],
    [-31.266, -37.05],
    [-38.765, -29.156],
  ],
  [
    [47.497, -1.376],
    [28.614, -2.06],
    [28.326, -7.817],
    [24.448, -16.256],
    [18.15, -23.089],
    [10.071, -27.66],
    [0.97, -29.524],
    [1.239, -50.186],
    [10.154, -49.27],
    [19.577, -46.83],
    [27.799, -42.582],
    [35.431, -36.699],
    [42.491, -29.491],
    [47.767, -20.303],
    [48.22, -10.617],
  ],
];
const lowFoot = -7;
const deckY = 0.74;
const roofY = 22.45;
const parapet = 23.75;
const topDome = 70.5;

function sheet(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}
function mass(out, slot, levels, vertices, tint) {
  loft(
    out,
    slot,
    levels.map(([y, r]) => radialRing(y, r, r, vertices)),
    tint,
  );
}
const radial = (angle, radius, y) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];
function cap(out, slot, outer, holes, y, color) {
  const mesh = new MeshBufferBuilder(),
    up = [0, 1, 0],
    ref = 'palette:#ffffff';
  if (
    !mesh.addCap(
      'roof',
      ref,
      outer,
      holes,
      () => y,
      up,
      ([x, z]) => [x, z],
      color,
    )
  )
    throw new Error('Could not triangulate the wing roof around the two courtyards');
  const { indices, positions } = mesh.finalize();
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = Array.from(indices.slice(i, i + 3), (j) =>
      Array.from(positions.slice(j * 3, j * 3 + 3)),
    );
    out.addTriangle(
      slot,
      ref,
      triangle,
      up,
      triangle.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function windows(out, level, pts, band, outward, center) {
  const [a, b] = pts;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (d < 4.2) return;
  const n = Math.max(1, Math.round(d / (level === 1 ? 8.6 : 4.7)));
  const ux = (b[0] - a[0]) / d,
    uz = (b[1] - a[1]) / d;
  const vertical = (y) => [y, y + band[1]];
  const point = (dist, y, extra = 0) => [
    a[0] + ux * dist + outward[0] * (0.09 + extra),
    y,
    a[1] + uz * dist + outward[1] * (0.09 + extra),
  ];
  for (let i = 0; i < n; i++) {
    const x = (d * (i + 0.5)) / n;
    const w = center ? 0.8 : Math.min(0.95, (d / n) * 0.26);
    const [y, h] = vertical(band[0]);
    const points = [point(x - w, y), point(x + w, y), point(x + w, h), point(x - w, h)];
    sheet(out, 'glass', points, pane);
    if (level === 3)
      beamPath(
        out,
        'edge',
        [
          point(x - w, y, 0.018),
          point(x - w, h, 0.018),
          point(x + w, h, 0.018),
          point(x + w, y, 0.018),
        ],
        0.19,
        0.13,
        cream,
      );
    if (level === 2) {
      for (const [a, b] of [
        [x - w - 0.095, x - w + 0.03],
        [x + w - 0.03, x + w + 0.095],
      ])
        sheet(
          out,
          'edge',
          [point(a, y, 0.04), point(b, y, 0.04), point(b, h, 0.04), point(a, h, 0.04)],
          cream,
        );
      sheet(
        out,
        'edge',
        [
          point(x - w - 0.092, h - 0.035, 0.04),
          point(x + w + 0.092, h - 0.035, 0.04),
          point(x + w + 0.092, h + 0.095, 0.04),
          point(x - w - 0.092, h + 0.095, 0.04),
        ],
        cream,
      );
    }
  }
}

function wings(out, detail) {
  const [outline, ...courts] = rings;
  for (const [ri, source] of rings.entries()) {
    const signed = source.reduce((sum, [x, z], i) => {
      const b = source[(i + 1) % source.length];
      return sum + x * b[1] - z * b[0];
    }, 0);
    const forward = signed < 0 === (ri === 0);
    for (let i = 0; i < source.length; i++) {
      const pair = [source[i], source[(i + 1) % source.length]];
      const [a, b] = forward ? pair : [...pair].reverse();
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const outward = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      const surface = (h, point, shift = 0) => [
        point[0] + outward[0] * shift,
        h,
        point[1] + outward[1] * shift,
      ];
      const panel = (lo, hi, slot, color, shift = 0) =>
        sheet(
          out,
          slot,
          [
            surface(lo, a, shift),
            surface(lo, b, shift),
            surface(hi, b, shift),
            surface(hi, a, shift),
          ],
          color,
        );
      if (detail || ri === 0) panel(lowFoot, deckY, 'base', step);
      if (ri === 0 && i >= 18 && i <= 26) continue;
      panel(deckY - 0.03, roofY, 'outer', i % 3 === 0 ? shade : clay);
      const bands = detail
        ? [
            [7.1, 7.75],
            [16.85, 17.45],
            [21.75, roofY],
          ]
        : [[21.42, parapet]];
      for (const [lo, hi] of bands) panel(lo, hi, 'edge', cream, 0.075);
      if (detail) {
        // Balustrade round the roofs: outer face, top and the side seen from the courts and above.
        panel(roofY, parapet, 'edge', cream, 0.075);
        // One thin sheet with two sides from afar, where the top would cost too much.
        const back = detail > 1 ? -0.28 : 0.07;
        sheet(out, 'edge', [surface(roofY, b, back), surface(roofY, a, back), surface(parapet, a, back), surface(parapet, b, back)], cream);
        if (detail > 1) sheet(out, 'edge', [surface(parapet, a, 0.075), surface(parapet, b, 0.075), surface(parapet, b, back), surface(parapet, a, back)], pale);
      }
      if (detail) {
        for (const band of [
          [1.5, 4.3],
          [9.0, 2.4],
          [13.3, 2.4],
          [18.2, 2.6],
        ])
          windows(out, detail, [a, b], band, outward, ri !== 0);
        if (detail > 1 && d > 5.2 && ri === 0) {
          // Cream corner strips; the 2013 pictures show no pilasters between the windows.
          const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          for (const [from, to] of [
            [0, 0.9 / d],
            [1 - 0.9 / d, 1],
          ])
            sheet(
              out,
              'edge',
              [
                surface(deckY, at(from), 0.04),
                surface(deckY, at(to), 0.04),
                surface(21.8, at(to), 0.04),
                surface(21.8, at(from), 0.04),
              ],
              cream,
            );
        }
      }
      if (ri === 0 && i === 13) {
        const x = (a[0] + b[0]) / 2;
        const z = (a[1] + b[1]) / 2;
        box(out, 'edge', [x - 2.85, deckY, z + 0.04], [x + 2.85, 7.64, z + 0.46], pale);
        box(out, 'glass', [x - 2.32, deckY, z + 0.43], [x + 2.32, 7.08, z + 0.5], pane);
      }
    }
  }
  // The two ends of the wings beside the rotunda, and the soffit from there to the gallery wall.
  const near = ([x, z], r) => [(x * r) / Math.hypot(x, z), (z * r) / Math.hypot(x, z)];
  const at = ([x, z], y) => [x, y, z];
  for (const [a, b] of [
    [outline[18], courts[0][1]],
    [courts[1][1], outline[27]],
  ]) {
    sheet(out, 'outer', [at(a, deckY - 0.03), at(b, deckY - 0.03), at(b, detail ? roofY : parapet - 0.02), at(a, detail ? roofY : parapet - 0.02)], clay);
    if (!detail) continue;
    const y = roofY - 0.02;
    sheet(out, 'edge', [at(a, y), at(b, y), at(near(b, 25.9), y), at(near(a, 25.9), y)], cream);
    sheet(out, 'base', [at(b, deckY - 0.02), at(a, deckY - 0.02), at(near(a, 27), deckY - 0.02), at(near(b, 27), deckY - 0.02)], step);
  }
  // The floor of the arcade, from the wall of the rotunda to the foot of the front arc.
  for (let i = 18; i <= 26 && detail; i++) {
    const [a, b] = [outline[i], outline[i + 1]];
    sheet(out, 'base', [at(a, deckY - 0.02), at(b, deckY - 0.02), at(near(b, 27), deckY - 0.02), at(near(a, 27), deckY - 0.02)], step);
  }
  // The mapped front arc is the foot of the rotunda; the roof ends at the gallery wall behind it.
  const roofLine = outline.flatMap((p, i) => {
    if (i < 18 || i > 27) return [p];
    const back = near(p, 25.9);
    return i === 18 ? [p, back] : i === 27 ? [back, p] : [back];
  });
  // From afar the parapet is one sheet, so the roof lies level with its top.
  cap(out, 'cap', roofLine, courts, detail ? roofY : parapet - 0.02, roof);
}

// Heights of the rotunda above the same datum as the wings, measured in the 2013 photograph.
const ARCADE = 11.5;
const GALLERY = 16.9;
const CORNICE = 26.3;
const ATTIC = 29.8;
const RING = 34.3;
const SPRING = 38.6;
const DOME_RISE = 23;

/** A patch of the drum between two angles, facing out. */
function patch(out, slot, a0, a1, r0, r1, y0, y1, tint) {
  sheet(out, slot, [radial(a0, r0, y0), radial(a1, r0, y0), radial(a1, r1, y1), radial(a0, r1, y1)], tint);
}
/** A round-headed opening on the drum: a cream surround and dark glass in front of it. */
function archedPane(out, mid, half, r, y0, spring, detail, frame) {
  const n = detail > 1 ? 8 : 4;
  const layer = (grow, rr, slot, tint) => {
    const w = half + grow / r;
    const h = half * r + grow;
    for (let j = 0; j < n; j++) {
      const at = (k) => {
        const t = (k / n) * Math.PI;
        return [mid - w * Math.cos(t), spring + h * Math.sin(t)];
      };
      const [a0, y0a] = at(j);
      const [a1, y1a] = at(j + 1);
      sheet(out, slot, [radial(a0, rr, y0), radial(a1, rr, y0), radial(a1, rr, y1a), radial(a0, rr, y0a)], tint);
    }
  };
  layer(frame, r + 0.08, 'edge', cream);
  layer(0, r + 0.16, 'glass', pane);
}

function rotunda(out, detail) {
  const sides = [10, 20, 36, 54][detail];
  const drum = (slot, levels, tint) => mass(out, slot, levels, sides, tint);
  if (!detail) {
    // Down to the foot of the base, which stands in front of it without a floor between.
    drum('outer', [[lowFoot, 27.4], [ARCADE, 27.4]], clay);
    drum('edge', [[ARCADE, 29.9], [13.8, 29.2]], cream);
    drum('outer', [[13.7, 26.4], [CORNICE, 26]], clay);
    drum('edge', [[CORNICE, 28.6], [ATTIC, 28.6]], cream);
    drum('outer', [[ATTIC - 0.05, 22.5], [RING + 0.05, 22.5]], clay);
    drum('edge', [[RING, 24.2], [SPRING, 23.7]], cream);
  }
  // Arcade, gallery and attic walls, each under its cornice.
  else {
  drum('outer', [[deckY, 27.4], [ARCADE + 0.1, 27.4]], clay);
  drum('edge', [[ARCADE, 29.9], [13.5, 29.9], [13.8, 29.2]], cream);
  drum('edge', [[13.7, 28.9], [GALLERY, 28.7]], pale);
  drum('outer', [[GALLERY - 0.05, 26], [CORNICE + 0.05, 26]], clay);
  drum('edge', [[CORNICE, 28.1], [CORNICE + 1.2, 28.6], [ATTIC, 28.9]], cream);
  drum('outer', [[ATTIC - 0.05, 22.5], [RING + 0.05, 22.5]], clay);
  drum('edge', [[RING, 24.2], [RING + 1.3, 24.7], [RING + 1.35, 23.5], [RING + 3.1, 23.5], [RING + 3.4, 23.9], [SPRING, 23.7]], cream);
  }

  // Nine tall columns on the public side, a round-headed doorway in each bay.
  const LIMIT = (78 / 180) * Math.PI;
  const tall = detail ? 9 : 5;
  for (let i = 0; i < tall; i++) {
    const a = -LIMIT + (i * LIMIT * 2) / (tall - 1);
    tube(out, 'edge', radial(a, 28.95, deckY), radial(a, 28.95, ARCADE + 0.05), detail ? 0.66 : 0.8, pale, [4, 6, 10, 12][detail]);
    if (i === tall - 1) continue;
    const mid = a + LIMIT / (tall - 1);
    if (detail) archedPane(out, mid, 2.05 / 27.4, 27.35, deckY + 0.05, 7.6, detail, 0.75);
    else patch(out, 'glass', mid - 0.09, mid + 0.09, 27.5, 27.5, deckY, 9.4, pane);
    if (detail > 1) {
      for (const y of [4.3, 7.6]) patch(out, 'edge', mid - 0.074, mid + 0.074, 27.6, 27.6, y - 0.09, y + 0.09, pale);
      for (const t of [-0.037, 0, 0.037]) patch(out, 'edge', mid + t - 0.0022, mid + t + 0.0022, 27.6, 27.6, deckY + 0.05, 7.6, pale);
    }
  }

  // Gallery: slender columns on square plinths and one tall window in each bay.
  const LOFTY = (78.2 / 180) * Math.PI;
  const slim = [6, 16, 16, 16][detail];
  for (let i = 0; i < slim; i++) {
    const a = -LOFTY + (i * LOFTY * 2) / (slim - 1);
    tube(out, 'edge', radial(a, 27.4, GALLERY), radial(a, 27.4, CORNICE + 0.05), detail ? 0.5 : 0.62, pale, [4, 5, 8, 10][detail]);
    if (detail > 1) {
      const w = 0.72 / 27.4;
      for (const [r, a0, a1] of [[28.15, a - w, a + w]]) patch(out, 'edge', a0, a1, r, r, GALLERY, GALLERY + 1.8, pale);
      sheet(out, 'edge', [radial(a - w, 28.15, GALLERY + 1.8), radial(a + w, 28.15, GALLERY + 1.8), radial(a + w, 26, GALLERY + 1.8), radial(a - w, 26, GALLERY + 1.8)], pale);
      for (const s of [-1, 1]) {
        const e = a + s * w;
        const side = [radial(e, 26, GALLERY), radial(e, 28.15, GALLERY), radial(e, 28.15, GALLERY + 1.8), radial(e, 26, GALLERY + 1.8)];
        sheet(out, 'edge', s > 0 ? [...side].reverse() : side, pale);
      }
    }
    if (i === slim - 1) continue;
    const mid = a + LOFTY / (slim - 1);
    const w = (detail ? 0.85 : 1.5) / 26;
    if (detail > 1) patch(out, 'edge', mid - w * 1.32, mid + w * 1.32, 26.08, 26.08, GALLERY + 1.6, GALLERY + 8.5, cream);
    patch(out, 'glass', mid - w, mid + w, 26.16, 26.16, GALLERY + 1.9, GALLERY + 8.2, pane);
    if (detail > 1) for (let j = 1; j < 5; j++) patch(out, 'edge', mid - w, mid + w, 26.24, 26.24, GALLERY + 1.9 + j * 1.26 - 0.05, GALLERY + 1.9 + j * 1.26 + 0.05, pale);
  }

  // Attic: small columns and round-headed windows all the way round.
  const small = [0, 12, 36, 36][detail];
  for (let i = 0; i < small; i++) {
    const a = (i / small) * 2 * Math.PI;
    if (detail > 1) tube(out, 'edge', radial(a, 23.3, ATTIC), radial(a, 23.3, RING + 0.05), 0.36, pale, 6);
    const mid = a + Math.PI / small;
    if (detail > 1) archedPane(out, mid, 0.62 / 22.5, 22.45, ATTIC + 0.9, 32.7, detail, 0.3);
    else patch(out, 'glass', mid - 0.06, mid + 0.06, 22.62, 22.62, ATTIC + 0.9, 33.2, pane);
  }
  if (detail > 2) for (const [r, y] of [[28.6, ATTIC], [23.4, SPRING]]) {
    // Fine rail on the open ledges.
    const n = sides;
    for (let j = 0; j < n; j++) beamPath(out, 'edge', [radial((j / n) * 2 * Math.PI, r, y + 1), radial(((j + 1) / n) * 2 * Math.PI, r, y + 1)], 0.09, 0.09, pale);
    for (let j = 0; j < n; j++) beamPath(out, 'edge', [radial((j / n) * 2 * Math.PI, r, y - 0.05), radial((j / n) * 2 * Math.PI, r, y + 1)], 0.07, 0.07, pale);
  }

  // Low concentric steps follow the arc of the rotunda entrance.
  const radians = 0.58;
  const stairCount = detail ? 4 : 1;
  for (let i = 0; i < stairCount; i++) {
    const y = (deckY * (i + 1)) / stairCount;
    const r = 32.3 - (i * 2.16) / stairCount;
    const n = detail ? 16 : 6;
    for (let j = 0; j < n; j++) {
      const a = -radians + (j * 2 * radians) / n;
      const b = -radians + ((j + 1) * 2 * radians) / n;
      sheet(out, 'base', [radial(a, r, y), radial(b, r, y), radial(b, 27.3, y), radial(a, 27.3, y)], step);
      const foot = i ? y - deckY / stairCount : -0.9;
      sheet(out, 'base', [radial(a, r, foot), radial(b, r, foot), radial(b, r, y), radial(a, r, y)], cream);
    }
  }
}

function dome(out, detail) {
  const rows = [3, 6, 10, 13][detail];
  const sides = [11, 18, 36, 54][detail];
  const lit = Math.acos(2.1 / 21);
  const levels = Array.from({ length: rows + 1 }, (_, j) => {
    const a = (j / rows) * lit;
    return [SPRING - 0.05 + DOME_RISE * Math.sin(a), 21 * Math.cos(a)];
  });
  mass(out, 'roof', levels, sides, copper);
  const crown = levels.at(-1)[0];
  const ribs = [0, 9, 18, 18][detail];
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * 2 * Math.PI;
    if (detail > 1) beamPath(out, 'edge', levels.map(([y, r]) => radial(a, r + 0.06, y + 0.03)), 0.3, 0.24, pale);
    else for (let j = 0; j < rows; j++) {
      const [y0, r0] = levels[j];
      const [y1, r1] = levels[j + 1];
      const side = [Math.cos(a) * 0.3, -Math.sin(a) * 0.3];
      const at = (y, rr, k) => [Math.sin(a) * (rr + 0.12) + side[0] * k, y + 0.12, Math.cos(a) * (rr + 0.12) + side[1] * k];
      sheet(out, 'edge', [at(y0, r0, -1), at(y0, r0, 1), at(y1, r1, 1), at(y1, r1, -1)], pale);
    }
  }
  // Open lantern: base, eight posts, ring, small dome and rod.
  const round = [6, 8, 12, 16][detail];
  mass(out, 'edge', [[crown - 0.5, 2.6], [crown + 1.2, 2.3]], round, pale);
  mass(out, detail > 1 ? 'edge' : 'glass', [[crown + 1.1, detail > 1 ? 0.7 : 1.5], [crown + 5.3, detail > 1 ? 0.7 : 1.5]], round, detail > 1 ? cream : pane);
  if (detail) for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * 2 * Math.PI;
    beamPath(out, 'edge', [radial(a, 1.75, crown + 1.1), radial(a, 1.75, crown + 5.3)], 0.42, 0.42, pale);
  }
  mass(out, 'edge', [[crown + 5.2, 2.3], [crown + 5.9, 2.3], [crown + 6.9, 1.75], [crown + 7.6, 0.7]], round, pale);
  mass(out, 'edge', [[crown + 7.5, 0.16], [topDome, 0.1]], 5, pale);
}

function build(out, detail) {
  wings(out, detail);
  rotunda(out, detail);
  dome(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
