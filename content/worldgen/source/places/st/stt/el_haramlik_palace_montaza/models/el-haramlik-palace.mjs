/**
 * Al-Haramlik Palace at Montaza: a square block of cream stone and red brick with three open
 * loggia sides, a tall watch tower at one front corner, a belvedere at the other and two
 * tiled pavilions at the back corners.
 * +Z is the front with the long loggia, seen from the straight drive; +X is to its right.
 */
import {
  abox,
  facade,
  fbox,
  opening,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88, metallic: 0 },
  tile: { slot: 'wall', graph: 'tile_glazed', roughness: 0.5, metallic: 0 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.4, metallic: 0.12 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
};

const cream = rgb('e4dcc4');
const pale = rgb('eee8d6');
const shade = rgb('cfc5a9');
const deep = rgb('b9ab8c');
const red = rgb('a7685b');
const redDark = rgb('8d5143');
const clay = rgb('b5684a');
const eaves = rgb('7d4436');
const pane = rgb('3d454a');
const gloom = rgb('5a5347');
const green = rgb('8ca07b');
const yellow = rgb('dfd6a6');
const slate = rgb('8b959a');
const deck = rgb('c2b9a1');
const iron = rgb('474b4c');

const HALF = [23.5, 25];
const FOOT = -6.6;
const FLOOR = { first: 4.3, second: 8, cornice: 12.1 };
const PARAPET = 12.9;

const up = (out, slot, x0, x1, z0, z1, y, color) =>
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

/** Square hipped roof with a thin eaves board under it and a mast on top. */
function hip(out, x, z, half, y, rise, mast, lv, base) {
  const c = [
    [x - half, y, z + half],
    [x + half, y, z + half],
    [x + half, y, z - half],
    [x - half, y, z - half],
  ];
  const top = [x, y + rise, z];
  for (let i = 0; i < 4; i++) tri(out, 'clay', c[i], c[(i + 1) % 4], top, clay);
  quad4(out, 'trim', c[3], c[2], c[1], c[0], eaves);
  if (lv > 1) {
    for (let i = 0; i < 4; i++) beam(out, 'trim', c[i], c[(i + 1) % 4], 0.16, 0.16, eaves);
    // Raking struts between the wall and the eaves.
    const n = lv > 2 ? 5 : 3;
    for (const [ax, az] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      for (let k = 0; k < n && base; k++) {
        const s = base * (-0.85 + (1.7 * k) / (n - 1));
        const at = (r, h) => [x + ax * r + az * s, y + h, z + az * r + ax * s];
        beam(out, 'trim', at(base, -0.7), at(half - 0.15, -0.06), 0.14, 0.14, redDark);
      }
  }
  if (mast)
    beam(
      out,
      'iron',
      [x, y + rise - 0.1, z],
      [x, y + rise + mast, z],
      lv > 1 ? 0.1 : 0.16,
      lv > 1 ? 0.1 : 0.16,
      iron,
    );
}

/** Crenellated wall top along a facade frame. */
function battlement(out, F, u0, u1, y, height, lv, color = pale, proud = 0.12) {
  fbox(out, 'trim', F, u0, u1, y, y + height * 0.5, -0.35, proud, color);
  if (lv < 1) return;
  const pitch = lv > 2 ? 1.05 : lv > 1 ? 1.45 : 2.4;
  const n = Math.max(2, Math.round((u1 - u0) / pitch));
  const w = (u1 - u0) / n;
  for (let k = 0; k < n; k++)
    fbox(
      out,
      'trim',
      F,
      u0 + (k + 0.2) * w,
      u0 + (k + 0.8) * w,
      y + height * 0.45,
      y + height,
      -0.3,
      proud - 0.04,
      color,
    );
}

/** Row of small corbel arches under a projecting edge. */
function corbels(out, F, u0, u1, y0, y1, proud, lv, color = cream) {
  if (lv < 2) return;
  const n = Math.max(3, Math.round((u1 - u0) / (lv > 2 ? 0.62 : 1.3)));
  const w = (u1 - u0) / n;
  for (let k = 0; k <= n; k++)
    fbox(out, 'trim', F, u0 + k * w - 0.13, u0 + k * w + 0.13, y0, y1, -0.05, proud, color, {
      bottom: true,
    });
}

function band(out, F, u0, u1, y, height, proud, color = pale, slot = 'trim') {
  fbox(out, slot, F, u0, u1, y, y + height, -0.05, proud, color, { bottom: true });
}

function patch(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

function window(out, F, u, y, w, h, lv, options = {}) {
  opening(out, F, u, y, w, h, {
    glass: pane,
    frame: pale,
    frameWidth: lv > 1 ? 0.2 : 0,
    frameDepth: 0.12,
    sill: lv > 1,
    d: options.d ?? 0.05,
    ...options,
  });
}

/** Two slim lights below one arch, with a column between them. */
function twin(out, F, u, y, w, h, lv, head, d = 0) {
  if (lv < 2) {
    window(out, F, u, y, w * 0.8, h * 0.8, lv, { d: d + 0.06 });
    return;
  }
  opening(out, F, u, y - 0.2, w + 0.5, h + 0.75, {
    head,
    rise: head === 'pointed' ? (w + 0.5) * 0.62 : undefined,
    glassSlot: 'trim',
    glass: pale,
    frame: cream,
    frameWidth: 0.24,
    frameDepth: d + 0.2,
    d: d + 0.05,
  });
  for (const s of [-1, 1])
    opening(out, F, u + s * w * 0.25, y, w * 0.4, h * 0.82, {
      head,
      glass: pane,
      frameWidth: 0,
      d: d + 0.1,
    });
}

/** Wall with arched openings: front, back, jambs and soffits. Openings: [u, half, sill, spring, head]. */
function archedWall(out, F, length, y0, y1, thick, openings, color) {
  const both = (points) => {
    quad4(out, 'wall', ...points.map(([u, y]) => F.P(u, y, 0)), color);
    quad4(out, 'wall', ...points.map(([u, y]) => F.P(u, y, -thick)).reverse(), shade);
  };
  let from = 0;
  for (const [u, half, sill, spring, head] of openings) {
    both([
      [from, y0],
      [u - half, y0],
      [u - half, y1],
      [from, y1],
    ]);
    if (sill > y0)
      both([
        [u - half, y0],
        [u + half, y0],
        [u + half, sill],
        [u - half, sill],
      ]);
    for (let i = 0; i + 1 < head.length; i++) {
      const [a, b] = [head[i], head[i + 1]];
      both([
        [u + a[0], spring + a[1]],
        [u + b[0], spring + b[1]],
        [u + b[0], y1],
        [u + a[0], y1],
      ]);
      quad4(
        out,
        'wall',
        F.P(u + a[0], spring + a[1], -thick),
        F.P(u + b[0], spring + b[1], -thick),
        F.P(u + b[0], spring + b[1], 0),
        F.P(u + a[0], spring + a[1], 0),
        shade,
      );
    }
    for (const s of [-1, 1]) {
      const q = [
        F.P(u + s * half, sill, 0),
        F.P(u + s * half, sill, -thick),
        F.P(u + s * half, spring, -thick),
        F.P(u + s * half, spring, 0),
      ];
      quad4(out, 'wall', ...(s < 0 ? q : q.reverse()), shade);
    }
    from = u + half;
  }
  both([
    [from, y0],
    [length, y0],
    [length, y1],
    [from, y1],
  ]);
}

function rail(out, F, u0, u1, y, lv, d = -0.08) {
  fbox(out, 'trim', F, u0, u1, y + 0.78, y + 0.92, d - 0.12, d + 0.12, pale, { bottom: true });
  const n = Math.max(2, Math.round((u1 - u0) / (lv > 2 ? 0.42 : 1.3)));
  for (let k = 0; k <= n; k++) {
    const u = u0 + ((u1 - u0) * k) / n;
    fbox(
      out,
      'trim',
      F,
      Math.max(u0, u - 0.09),
      Math.min(u1, u + 0.09),
      y,
      y + 0.8,
      d - 0.08,
      d + 0.08,
      cream,
    );
  }
}

/**
 * One loggia side: `F` runs along its outer face, `bays` arches on the ground, a colonnade above
 * and, on the top floor, wide round arches at both ends with a tiled pent roof between them.
 */
function loggia(out, F, length, bays, ends, lv) {
  const w = length / bays;
  const { first, second, cornice } = FLOOR;
  const back = -3.2;
  const inner = [ends * w, (bays - ends) * w];
  if (lv < 2) {
    patch(out, 'wall', F, 0, length, FOOT, cornice, 0, cream);
    if (!lv) {
      patch(out, 'glass', F, 0.6, length - 0.6, 0.6, 3.4, 0.08, gloom);
      patch(out, 'glass', F, 0.6, length - 0.6, 5.2, 7.4, 0.08, gloom);
      patch(out, 'glass', F, 0.8, length - 0.8, 8.8, 11, 0.08, gloom);
    } else
      for (let k = 0; k < bays; k++) {
        const u = (k + 0.5) * w;
        patch(out, 'glass', F, u - w * 0.34, u + w * 0.34, 0.2, 3.3, 0.06, gloom);
        patch(out, 'glass', F, u - w * 0.4, u + w * 0.4, 5.2, 7.3, 0.06, gloom);
        patch(out, 'glass', F, u - w * 0.36, u + w * 0.36, 8.8, 11, 0.06, gloom);
      }
  } else {
    const steps = lv > 2 ? 8 : 5;
    const half = w * 0.36;
    archedWall(
      out,
      F,
      length,
      -0.3,
      first,
      0.55,
      Array.from({ length: bays }, (_, k) => [
        (k + 0.5) * w,
        half,
        -0.3,
        1.75,
        pointedArch(half, half * 1.15, steps),
      ]),
      cream,
    );
    // Floors, back wall with doors, and the ceiling of the top floor.
    const back0 = F.P(0, 0, back);
    const B = facade([back0[0], back0[2]], F.along);
    patch(out, 'wall', B, 0, length, -0.3, cornice, 0, shade);
    for (let k = 0; k < bays; k++)
      for (const y of [0, first + 0.3, second + 0.3])
        patch(out, 'glass', B, (k + 0.5) * w - 0.6, (k + 0.5) * w + 0.6, y, y + 2.6, 0.06, pane);
    for (const y of [first, second])
      fbox(out, 'trim', F, 0, length, y - 0.12, y + 0.24, back, 0.16, pale, { bottom: true });
    fbox(out, 'trim', F, 0, length, cornice - 0.2, cornice, back, 0.05, shade, { bottom: true });
    // First floor: slim columns in pairs, lintel and balustrade.
    fbox(out, 'trim', F, 0, length, second - 0.62, second - 0.12, -0.5, 0, cream, { bottom: true });
    for (let k = 0; k <= bays; k++)
      for (const s of k === 0 || k === bays ? [0] : [-0.24, 0.24]) {
        const u = Math.min(length - 0.2, Math.max(0.2, k * w + s));
        fbox(out, 'trim', F, u - 0.12, u + 0.12, first + 0.2, second - 0.6, -0.38, -0.12, pale);
        if (lv > 2)
          fbox(
            out,
            'trim',
            F,
            u - 0.19,
            u + 0.19,
            second - 0.86,
            second - 0.6,
            -0.44,
            -0.05,
            cream,
            { bottom: true },
          );
      }
    rail(out, F, 0, length, first + 0.24, lv);
    rail(out, F, 0, length, second + 0.24, lv);
    // Top floor: wide round arches at the ends.
    const r = w * 0.4;
    for (const [a, n] of [
      [0, ends],
      [inner[1], ends],
    ]) {
      const p = F.P(a, 0, 0);
      const E = facade([p[0], p[2]], F.along);
      archedWall(
        out,
        E,
        n * w,
        second + 0.2,
        cornice,
        0.5,
        Array.from({ length: n }, (_, k) => [
          (k + 0.5) * w,
          r,
          second + 0.2,
          9.5,
          roundArch(r, steps),
        ]),
        cream,
      );
      if (lv > 2)
        for (let k = 0; k < n; k++)
          opening(out, E, (k + 0.5) * w, 9.4, 2 * r + 0.1, r + 0.15, {
            head: 'round',
            glass: gloom,
            d: -3.1,
            frame: red,
            frameWidth: 0.2,
            frameDepth: 0.07,
            sill: false,
          });
    }
    // Middle: columns below a tiled pent roof, brick wall above it.
    for (let k = ends; k <= bays - ends; k++)
      fbox(out, 'trim', F, k * w - 0.14, k * w + 0.14, second + 0.2, 10.5, -0.4, -0.12, pale);
    const [a, b] = inner;
    quad4(
      out,
      'clay',
      F.P(a, 10.35, 0.75),
      F.P(b, 10.35, 0.75),
      F.P(b, 11.15, -0.9),
      F.P(a, 11.15, -0.9),
      clay,
    );
    quad4(
      out,
      'trim',
      F.P(b, 10.25, 0.75),
      F.P(a, 10.25, 0.75),
      F.P(a, 11, -0.9),
      F.P(b, 11, -0.9),
      eaves,
    );
    patch(out, 'trim', F, a, b, 10.25, 10.35, 0.75, eaves);
    patch(out, 'brick', F, a, b, 10.9, cornice, -0.88, red);
    fbox(out, 'trim', F, a, b, cornice - 0.2, cornice, -0.95, 0, pale, { bottom: true });
  }
  if (lv === 1)
    fbox(out, 'clay', F, inner[0], inner[1], 10.4, 10.8, 0, 0.8, clay, { bottom: true });
  // Brick frieze and battlement above the ends.
  if (lv)
    for (const [a, b] of [
      [0, inner[0]],
      [inner[1], length],
    ])
      patch(out, 'brick', F, a + 0.2, b - 0.2, cornice - 0.62, cornice - 0.08, 0.05, red);
  battlement(out, F, 0, length, cornice, PARAPET - cornice + 0.25, lv);
  // Small tiled turrets where the pent roof ends.
  for (const u of inner) {
    const [x, , z] = F.P(u, 0, -0.75);
    const y1 = 14;
    abox(out, 'wall', [x - 0.95, lv > 1 ? 10.6 : 11, z - 0.95], [x + 0.95, y1, z + 0.95], cream, {
      bottom: true,
    });
    if (lv > 1) {
      for (const G of around(x, z, 0.95)) {
        patch(out, 'brick', G, 0.25, 1.65, 12.3, 13.7, 0.04, red);
        window(out, G, 0.95, 12.5, 0.55, 0.95, 1, { d: 0.08 });
      }
    }
    hip(out, x, z, 1.55, y1, 0.75, lv ? 2.6 : 0, Math.min(lv, 1), 0);
  }
}

/** The four facade frames round a square, each seen from outside: front, right, back, left. */
function around(x, z, hx, hz = hx) {
  return [
    facade([x - hx, z + hz], [1, 0]),
    facade([x + hx, z + hz], [0, -1]),
    facade([x + hx, z - hz], [-1, 0]),
    facade([x - hx, z - hz], [0, 1]),
  ];
}

/** Watch tower with its corner block at the left end of the front. */
function watchTower(out, lv) {
  const [x0, x1, z0, z1] = [-HALF[0], -14.4, 15.6, HALF[1]];
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const [hx, hz] = [(x1 - x0) / 2, (z1 - z0) / 2];
  abox(out, 'wall', [x0, FOOT, z0], [x1, 14.7, z1], cream, { bottom: false });
  const sides = around(cx, cz, hx, hz);
  sides.forEach((F, i) => {
    const length = i % 2 ? 2 * hz : 2 * hx;
    const outer = i === 0 || i === 3;
    if (lv) {
      band(out, F, 0, length, FLOOR.first - 0.1, 0.25, 0.14);
      if (lv > 1) band(out, F, 0, length, FLOOR.second - 0.1, 0.2, 0.12);
    }
    if (outer && lv) {
      const m = length / 2;
      opening(out, F, m, 0.1, lv > 1 ? 2.3 : 2, 3.4, {
        head: 'pointed',
        rise: 1.4,
        glass: pane,
        frame: pale,
        frameWidth: lv > 1 ? 0.3 : 0,
        sill: false,
        d: 0.05,
      });
      for (const s of [-1.3, 1.3]) window(out, F, m + s, 5.1, 1.2, 2.2, lv);
      for (const s of [-1.2, 0, 1.2]) window(out, F, m + s, 8.7, 0.8, 1.9, lv);
      // Pent roof on brackets over the triple window, then an open gallery of two arches.
      quad4(
        out,
        'clay',
        F.P(m - 2.3, 10.95, 0.95),
        F.P(m + 2.3, 10.95, 0.95),
        F.P(m + 2.3, 11.45, 0),
        F.P(m - 2.3, 11.45, 0),
        clay,
      );
      quad4(
        out,
        'trim',
        F.P(m + 2.3, 10.9, 0.95),
        F.P(m - 2.3, 10.9, 0.95),
        F.P(m - 2.3, 11.1, 0),
        F.P(m + 2.3, 11.1, 0),
        eaves,
      );
      const side = i === 0 ? 1.6 : -1.6;
      for (const s of [-1.05, 1.05])
        opening(out, F, m + side + s, 11.9, 1.6, 2.1, {
          head: 'round',
          glass: gloom,
          frame: pale,
          frameWidth: lv > 1 ? 0.22 : 0,
          d: 0.05,
          sill: false,
        });
      if (lv > 1) rail(out, F, m + side - 2.1, m + side + 2.1, 11.6, lv, 0.3);
    } else if (outer) {
      patch(out, 'glass', F, length * 0.3, length * 0.7, 0.4, 3.2, 0.08, pane);
      patch(out, 'glass', F, length * 0.3, length * 0.7, 5.2, 7.2, 0.08, pane);
      patch(out, 'glass', F, length * 0.3, length * 0.7, 8.8, 10.6, 0.08, pane);
    }
  });
  // Tiled eaves round the inner corner and the terrace with its balustrade.
  const e = 1.25;
  const roofRing = [
    [x0 + 5.4, z1 + e],
    [x1 + e, z1 + e],
    [x1 + e, z0 - e],
    [x0 + 3, z0 - e],
  ];
  const innerRing = [
    [x0 + 5.4, z1 - 0.2],
    [x1 - 0.2, z1 - 0.2],
    [x1 - 0.2, z0 + 0.2],
    [x0 + 3, z0 + 0.2],
  ];
  for (let i = 0; i < 3; i++) {
    const [a, b, c, d] = [roofRing[i], roofRing[i + 1], innerRing[i + 1], innerRing[i]];
    quad4(
      out,
      'clay',
      [a[0], 14.5, a[1]],
      [b[0], 14.5, b[1]],
      [c[0], 15.25, c[1]],
      [d[0], 15.25, d[1]],
      clay,
    );
    quad4(
      out,
      'trim',
      [b[0], 14.42, b[1]],
      [a[0], 14.42, a[1]],
      [d[0], 14.6, d[1]],
      [c[0], 14.6, c[1]],
      eaves,
    );
  }
  abox(out, 'wall', [x0 + 0.1, 14.6, z0 + 0.1], [x1 - 0.1, 15.5, z1 - 0.1], cream, {
    bottom: false,
  });
  if (lv > 1)
    for (const [i, F] of sides.entries()) {
      const length = i % 2 ? 2 * hz : 2 * hx;
      if (i === 0) rail(out, F, 5.4, length - 0.1, 15.5, lv, -0.25);
      else if (i === 3) rail(out, F, 0.1, length - 5.5, 15.5, lv, -0.25);
      else rail(out, F, 0.1, length - 0.1, 15.5, lv, -0.25);
    }
  // Stepped corbel gallery that carries the shaft over the corner.
  const [tx, tz, r] = [x0 + 2.55, z1 - 2.55, 2.65];
  if (lv)
    for (const [k, [dy, d]] of [
      [13.2, 0.25],
      [13.9, 0.45],
      [14.6, 0.6],
    ].entries()) {
      const s = r + d;
      abox(out, 'trim', [tx - s, dy, tz - s], [tx + s, dy + 0.75, tz + s], k % 2 ? pale : cream, {
        bottom: true,
      });
    }
  // Shaft.
  abox(out, 'wall', [tx - r, 14, tz - r], [tx + r, 26, tz + r], cream, { bottom: false });
  const shaft = around(tx, tz, r);
  for (const F of shaft) {
    if (lv) {
      band(out, F, 0, 2 * r, 21.3, 0.5, 0.05, slate, 'tile');
      for (const y of lv > 1 ? [17, 19.6, 22.6] : [19, 22.6])
        for (const s of [-0.38, 0.38])
          window(out, F, r + s, y, 0.42, 1.25, Math.min(lv, 1), {
            head: lv > 1 ? 'round' : 'flat',
          });
      if (lv > 1) band(out, F, 0, 2 * r, 16.2, 0.22, 0.12);
    }
    corbels(out, F, 0, 2 * r, 25.3, 26.7, 0.55, lv);
  }
  const g = r + 0.6;
  abox(out, 'trim', [tx - g, 26.6, tz - g], [tx + g, 27.5, tz + g], pale);
  for (const F of around(tx, tz, g)) {
    battlement(out, F, 0, 2 * g, 27.5, 0.95, lv, pale, 0);
    if (lv > 1) corbels(out, F, 0.1, 2 * g - 0.1, 26.75, 27.4, 0.12, lv, shade);
  }
  // Belvedere stage with tall arched windows, brick piers and half canopies.
  const b = 2.0;
  abox(out, 'wall', [tx - b, 27.4, tz - b], [tx + b, 33, tz + b], cream, { bottom: false });
  for (const F of around(tx, tz, b)) {
    if (lv) {
      for (const u of [0.05, 2 * b - 0.75])
        patch(out, 'brick', F, u, u + 0.7, 28, 31.2, 0.045, red);
      opening(out, F, b, 28.2, 1.9, 3.1, {
        head: 'round',
        glass: rgb('6f8791'),
        frame: pale,
        frameWidth: lv > 1 ? 0.22 : 0,
        d: 0.05,
        mullions: lv > 1 ? 2 : 0,
        sill: false,
      });
    }
    if (lv > 1) {
      quad4(
        out,
        'clay',
        F.P(0.2, 30.9, 0.75),
        F.P(2 * b - 0.2, 30.9, 0.75),
        F.P(2 * b - 0.5, 31.75, 0),
        F.P(0.5, 31.75, 0),
        clay,
      );
      quad4(
        out,
        'trim',
        F.P(2 * b - 0.2, 30.85, 0.75),
        F.P(0.2, 30.85, 0.75),
        F.P(0.5, 31.1, 0),
        F.P(2 * b - 0.5, 31.1, 0),
        eaves,
      );
      corbels(out, F, 0, 2 * b, 32.2, 33.1, 0.3, lv);
    }
  }
  const t = 2.4;
  abox(out, 'trim', [tx - t, 33, tz - t], [tx + t, 34.7, tz + t], pale);
  for (const F of around(tx, tz, t)) battlement(out, F, 0, 2 * t, 34.7, 1, lv, pale, 0.05);
  // Iron crown and mast.
  const w = lv > 1 ? 0.12 : 0.2;
  beam(out, 'iron', [tx, 34.6, tz], [tx, 41.3, tz], w, w, iron);
  if (lv > 1)
    for (const [ax, az] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const at = (q, y) => [tx + ax * q, y, tz + az * q];
      beam(out, 'iron', at(2.1, 34.7), at(1.9, 36.6), 0.09, 0.09, iron);
      beam(out, 'iron', at(1.9, 36.5), at(0.15, 37.7), 0.08, 0.08, iron);
      beam(out, 'iron', at(2.3, 35.4), at(2.6, 37.1), 0.1, 0.1, iron);
    }
}

/** Belvedere block at the right end of the front. */
function belvedere(out, lv) {
  const [x0, x1, z0, z1] = [13.9, HALF[0], 10.6, HALF[1]];
  const top = 16.6;
  abox(out, 'wall', [x0, FOOT, z0], [x1, top, z1], cream, { bottom: false });
  const [cx, cz, hx, hz] = [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2];
  around(cx, cz, hx, hz).forEach((F, i) => {
    const length = i % 2 ? 2 * hz : 2 * hx;
    const outer = i < 2;
    if (lv && outer) {
      for (const y of [FLOOR.first, FLOOR.second, FLOOR.cornice])
        band(out, F, 0, length, y - 0.1, 0.22, 0.13);
      const bays = i ? [2.7, 7, 11.6] : [2.4, 6.9];
      for (const [k, u] of bays.entries()) {
        opening(out, F, u, 0.2, lv > 1 ? 1.9 : 1.6, 3.2, {
          head: 'pointed',
          rise: 1.2,
          glass: pane,
          frame: pale,
          frameWidth: lv > 1 ? 0.26 : 0,
          sill: false,
          d: 0.05,
        });
        for (const s of lv > 1 ? [-0.7, 0.7] : [0])
          window(out, F, u + s, 5.1, lv > 1 ? 0.95 : 1.8, 2.1, lv);
        if (k === bays.length - 1 && i) {
          // Brick field with a tall round-headed window beside the side loggia.
          patch(out, 'brick', F, u - 2.1, u + 2.1, 8.3, 11.9, 0.04, red);
          twin(out, F, u, 8.8, 1.5, 2.2, lv, 'round', 0.04);
        } else
          for (const s of lv > 1 ? [-0.85, 0, 0.85] : [0])
            window(out, F, u + s, 8.7, lv > 1 ? 0.6 : 1.8, 1.9, lv);
      }
      // Tiled pent roofs on both sides of the corner.
      const [p, q] = i ? [0.2, 5] : [length - 5, length - 0.2];
      quad4(
        out,
        'clay',
        F.P(p, 10.95, 1),
        F.P(q, 10.95, 1),
        F.P(q, 11.5, 0),
        F.P(p, 11.5, 0),
        clay,
      );
      quad4(
        out,
        'trim',
        F.P(q, 10.88, 1),
        F.P(p, 10.88, 1),
        F.P(p, 11.1, 0),
        F.P(q, 11.1, 0),
        eaves,
      );
      // Upper floor: large round window in the tower, balcony window beside it.
      const tower = i ? 2.9 : length - 2.9;
      const other = i ? 9.5 : 2.6;
      opening(out, F, tower, 12.8, 2.7, 2.6, {
        head: 'round',
        glass: pane,
        frame: pale,
        frameWidth: lv > 1 ? 0.3 : 0,
        d: 0.05,
      });
      for (const s of [-0.6, 0.6]) window(out, F, other + s, 12.9, 0.85, 1.9, lv);
      if (lv > 1) {
        rail(out, F, other - 1.6, other + 1.6, 12.2, lv, 0.45);
        fbox(out, 'trim', F, other - 1.6, other + 1.6, 12, 12.22, 0, 0.6, pale, { bottom: true });
        for (const u of [0.05, length * (i ? 0.62 : 0.42)])
          patch(out, 'brick', F, u, u + 0.9, 14.9, 16.4, 0.045, red);
      }
    } else if (outer) {
      for (const y of [0.4, 5.1, 8.7, 12.9])
        patch(out, 'glass', F, length * 0.22, length * 0.78, y, y + 1.9, 0.08, pane);
    }
    battlement(out, F, 0, length, top, 1, lv);
  });
  // Open belvedere: tiled frieze, columns, hipped roof.
  const [tx, tz, r] = [x1 - 2.9, z1 - 2.9, 2.95];
  abox(out, 'wall', [tx - r, top, tz - r], [tx + r, 18.4, tz + r], cream, { bottom: false });
  for (const F of around(tx, tz, r)) {
    if (lv) band(out, F, 0, 2 * r, 17.5, 0.55, 0.04, green, 'tile');
    if (lv > 1) {
      rail(out, F, 0.15, 2 * r - 0.15, 18.4, lv, -0.2);
      const n = 4;
      for (let k = 0; k < n; k++) {
        const u = 0.35 + (k * (2 * r - 0.7)) / n;
        fbox(out, 'trim', F, u - 0.15, u + 0.15, 18.4, 20.6, -0.5, -0.2, pale);
      }
      fbox(out, 'trim', F, 0.1, 2 * r - 0.1, 20.5, 21.3, -0.6, -0.1, cream, { bottom: true });
    } else if (lv)
      for (const u of [0.35, 2 * r - 0.35])
        fbox(out, 'trim', F, u - 0.25, u + 0.25, 18.4, 21.2, -0.5, 0, pale);
  }
  if (!lv)
    abox(out, 'wall', [tx - 1.7, 18.4, tz - 1.7], [tx + 1.7, 21.3, tz + 1.7], gloom, {
      bottom: false,
    });
  hip(out, tx, tz, 4.05, 21.3, 1.6, 4.4, lv, r - 0.2);
}

/** Tiled pavilion at a back corner; `side` is -1 or 1 along X. */
function pavilion(out, side, lv) {
  const [cx, cz, h] = [side * (HALF[0] - 4.5), -HALF[1] + 4.5, 4.5];
  abox(out, 'wall', [cx - h, FOOT, cz - h], [cx + h, FLOOR.first + 0.4, cz + h], cream, {
    bottom: false,
  });
  abox(out, 'brick', [cx - h, FLOOR.first + 0.4, cz - h], [cx + h, 12.7, cz + h], red, {
    bottom: false,
  });
  abox(
    out,
    'tile',
    [cx - h - 0.05, 12.7, cz - h - 0.05],
    [cx + h + 0.05, 13.6, cz + h + 0.05],
    green,
  );
  abox(out, 'tile', [cx - h, 13.6, cz - h], [cx + h, 15, cz + h], yellow, { bottom: false });
  abox(out, 'wall', [cx - h, 15, cz - h], [cx + h, 16.7, cz + h], cream, { bottom: false });
  around(cx, cz, h).forEach((F, i) => {
    const outer = i === 2 || i === (side > 0 ? 1 : 3);
    if (!outer && i !== 0) return;
    if (lv) {
      band(out, F, 0, 2 * h, FLOOR.first + 0.25, 0.3, 0.15);
      if (outer) {
        opening(out, F, h, 0.3, lv > 1 ? 2.2 : 1.8, 3.2, {
          head: 'round',
          glass: lv > 1 ? pale : pane,
          glassSlot: lv > 1 ? 'trim' : 'glass',
          frame: cream,
          frameWidth: lv > 1 ? 0.3 : 0,
          d: 0.05,
          sill: false,
        });
        if (lv > 1)
          for (const s of [-0.5, 0.5]) window(out, F, h + s, 0.4, 0.75, 2.1, 1, { d: 0.12 });
      }
      twin(out, F, h, 5.4, 2.1, 2.3, lv, 'round');
      twin(out, F, h, 9.2, 2.1, 2.3, lv, 'pointed');
    } else {
      patch(out, 'glass', F, h - 1, h + 1, 5.4, 7.4, 0.08, pane);
      patch(out, 'glass', F, h - 1, h + 1, 9.2, 11.4, 0.08, pane);
    }
    if (lv > 1) {
      // Stone quoins, small attic windows in two rows.
      for (let k = 0; k < 12; k++)
        for (const s of [0, 1]) {
          const l = k % 2 ? 0.75 : 0.45;
          const u = s ? 2 * h - l : 0;
          patch(out, 'trim', F, u, u + l, 4.75 + k * 0.66, 5.41 + k * 0.66, 0.04, cream);
        }
      for (const s of [-2, 0, 2]) window(out, F, h + s, 13.75, 0.6, 1.05, 1, { d: 0.06 });
      for (const s of [-3, -1.5, 0, 1.5, 3])
        window(out, F, h + s, 15.25, 0.5, 1.15, 1, { d: 0.06 });
    } else if (lv) patch(out, 'glass', F, 1.2, 2 * h - 1.2, 15.4, 16.2, 0.06, pane);
  });
  hip(out, cx, cz, h + 1.55, 16.7, 1.75, 4, lv, h);
}

/** Closed back: stone ground floor, two brick floors, a raised attic with a machicolated balcony. */
function backRange(out, lv) {
  const [x0, x1] = [-14.5, 14.5];
  const F = facade([x1, -HALF[1] + 0.5], [-1, 0]);
  const length = x1 - x0;
  patch(out, 'wall', F, 0, length, FOOT, FLOOR.first + 0.4, 0, cream);
  patch(out, 'brick', F, 0, length, FLOOR.first + 0.4, FLOOR.cornice, 0, red);
  const mid = [5.6, length - 5.6];
  const bays = [
    1.6,
    4.2,
    ...Array.from({ length: 5 }, (_, k) => mid[0] + ((k + 0.5) * (mid[1] - mid[0])) / 5),
    length - 4.2,
    length - 1.6,
  ];
  if (lv) {
    for (const u of bays)
      for (const y of [1, 5.3, 9]) {
        if (lv > 1 && y > 2)
          patch(out, 'trim', F, u - 0.95, u + 0.95, y - 0.55, y + 2.45, 0.035, cream);
        window(out, F, u, y, 1.05, 2, lv, { d: 0.07, sill: false, frameWidth: 0 });
        if (lv > 2 && y > 2)
          for (const s of [-1, 1])
            fbox(
              out,
              'trim',
              F,
              u + s * 0.66 - 0.1,
              u + s * 0.66 + 0.1,
              y - 0.1,
              y + 2.15,
              0,
              0.12,
              pale,
            );
      }
    band(out, F, 0, length, FLOOR.first + 0.25, 0.3, 0.15);
    band(out, F, 0, length, FLOOR.cornice - 0.5, 0.18, 0.06, slate, 'tile');
    if (lv > 1)
      for (const u of [0, mid[0] - 0.4, mid[1] - 0.4, length - 0.8])
        for (let k = 0; k < 11; k++)
          patch(out, 'trim', F, u, u + 0.8, 4.75 + k * 0.66, 5.1 + k * 0.66, 0.04, cream);
  } else
    for (const y of [1, 5.3, 9])
      patch(out, 'glass', F, 1, length - 1, y + 0.3, y + 1.5, 0.08, gloom);
  band(out, F, 0, length, FLOOR.cornice, 0.8, 0.2, cream, 'wall');
  battlement(out, F, 0, mid[0], PARAPET, 0.95, lv);
  battlement(out, F, mid[1], length, PARAPET, 0.95, lv);
  // Raised middle with its small windows, brick parapet, balcony and two corner turrets.
  const back = -9;
  const raised = (u0, u1, y0, y1, slot, color, d = 0.1) =>
    fbox(out, slot, F, u0, u1, y0, y1, back, d, color);
  raised(mid[0], mid[1], 12.4, 14.6, 'wall', cream);
  raised(mid[0], mid[1], 14.6, 16.6, 'brick', red);
  battlement(out, F, mid[0], mid[1], 16.6, 0.85, lv);
  raised(mid[1] - 4.4, mid[1], 16.4, 18.6, 'brick', red, 0.2);
  battlement(out, F, mid[1] - 4.4, mid[1], 18.6, 1, lv, pale, 0.3);
  raised(mid[0], mid[0] + 3, 16.4, 17.4, 'brick', red, 0.2);
  battlement(out, F, mid[0], mid[0] + 3, 17.4, 0.9, lv, pale, 0.3);
  if (lv) {
    for (let k = 0; k < 5; k++) window(out, F, bays[2 + k], 13.1, 0.6, 1, 1, { d: 0.16 });
    fbox(out, 'trim', F, mid[0] + 3.4, mid[1] - 4.2, 14.9, 15.35, 0, 1.05, pale, { bottom: true });
    corbels(out, F, mid[0] + 3.5, mid[1] - 4.3, 14.3, 14.95, 0.9, lv);
    if (lv > 1)
      for (const u of [mid[1] - 3.6, mid[1] - 2.2, mid[1] - 0.8])
        for (const y of [16.9, 17.9])
          patch(out, 'tile', F, u - 0.22, u + 0.22, y - 0.22, y + 0.22, 0.24, yellow);
  }
}

function build(out, lv) {
  const [X, Z] = HALF;
  // Solid middle behind the loggias, with the flat roof.
  abox(out, 'wall', [-X + 4.4, FOOT, -Z + 0.9], [X - 4.4, FLOOR.cornice, Z - 4.8], shade, {
    bottom: false,
  });
  up(out, 'roof', -X + 1.4, X - 1.4, -Z + 0.8, Z - 1.6, FLOOR.cornice + 0.05, deck);
  const front = facade([-14.4, Z - 1.4], [1, 0]);
  loggia(out, front, 28.3, 9, 2, lv);
  const right = facade([X - 1.2, 10.6], [0, -1]);
  loggia(out, right, 26.6, 8, 2, lv);
  const left = facade([-X + 1.2, -Z + 9], [0, 1]);
  loggia(out, left, 31.6, 9, 2, lv);
  watchTower(out, lv);
  belvedere(out, lv);
  for (const side of [-1, 1]) pavilion(out, side, lv);
  backRange(out, lv);
  // Raised hall with a tiled lantern behind the middle of the front.
  abox(out, 'wall', [-6.4, 12, 8.6], [6.4, 14.4, 17.4], cream, { bottom: false });
  around(0, 13, 6.4, 4.4).forEach((F, i) => {
    const length = i % 2 ? 8.8 : 12.8;
    if (lv) patch(out, 'brick', F, 0.3, length - 0.3, 12.7, 13.7, 0.04, red);
    battlement(out, F, 0, length, 14.4, 0.85, lv);
  });
  abox(out, 'wall', [-2.6, 14.3, 10.6], [2.6, 15.6, 15.4], cream, { bottom: false });
  hip(out, 0, 13, 3.3, 15.6, 1.5, 4, Math.min(lv, 1), 0);
  // Terrace round the palace with low walls and flights of steps on the front and the right side.
  abox(out, 'wall', [-X - 2.2, FOOT, -Z - 1.8], [X + 4.6, -0.25, Z + 4.6], shade, {
    bottom: false,
  });
  if (lv > 1) {
    const walls = [
      [facade([-X - 2.2, Z + 4.6], [1, 0]), 2 * X + 6.8, (2 * X + 6.8) / 2 - 1.2],
      [facade([X + 4.6, Z + 4.6], [0, -1]), 2 * Z + 6.4, (2 * Z + 6.4) / 2 + 0.6],
    ];
    for (const [F, length, m] of walls) {
      for (const [a, b] of [
        [0, m - 4],
        [m + 4, length],
      ])
        fbox(out, 'wall', F, a, b, -0.4, 0.45, -0.35, 0.05, pale);
      for (let k = 0; k < 7; k++)
        fbox(out, 'trim', F, m - 4, m + 4, FOOT, -0.25 - (k + 1) * 0.17, 0, 0.36 * (k + 1), deep);
      for (const s of [-4, 4])
        fbox(out, 'wall', F, m + s - 0.35, m + s + 0.35, FOOT, 0.55, -0.4, 2.8, pale);
    }
    const R = facade([X + 4.6, -Z - 1.8], [-1, 0]);
    fbox(out, 'wall', R, 0, 2 * X + 6.8, -0.4, 0.45, -0.35, 0.05, pale);
    const L = facade([-X - 2.2, -Z - 1.8], [0, 1]);
    fbox(out, 'wall', L, 0, 2 * Z + 6.4, -0.4, 0.45, -0.35, 0.05, pale);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
