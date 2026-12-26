/**
 * Jami Ul-Alfar, the Red Mosque of Colombo: the red-and-white street front of 1909 with its clock
 * tower and pomegranate domes on 2nd Cross Street, the low arcade beside it, the tall gate tower
 * added at its south end, the new prayer halls behind, and the deep entrance court on Main Street.
 *
 * +X runs south along 2nd Cross Street and +Z faces that street. The plan is OpenStreetMap relation
 * 20279441; the heights are read off the open photographs named in reference-rights/open-review.md.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stucco', slot: 'wall', roughness: 0.84, metallic: 0 },
  band: { graph: 'stucco', slot: 'trim', roughness: 0.8, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  joinery: { graph: 'wood_plain', slot: 'trim', roughness: 0.75, metallic: 0 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.1 },
};

const RED = rgb('a3343c');
const DEEP = rgb('7f2832');
const WHITE = rgb('efe9e2');
// What the bands and checkers run together to from afar.
const PALE = RED.map((v, i) => v * 0.6 + WHITE[i] * 0.4);
const BLACK = rgb('2c2224');
const GLASS = rgb('39464a');
// The same with the windows of the fronts.
const PALE_FRONT = PALE.map((v, i) => v * 0.84 + GLASS[i] * 0.16);
const WOOD = rgb('8a4f2c');
const ROOF = rgb('a39a92');
const GOLD = rgb('d8b86a');

// The mapped outline, in this frame.
const N5 = [-18.2, 0];
const N6 = [-22.28, -7.6];
const N7 = [-17.39, -14.97];
const N8 = [-19.5, -43.5];
const N9 = [22.34, -51.46];
const N0 = [25.24, -35.76];
const N1 = [8.45, -32.58];
const N2 = [9.77, -25.45];
const BACK_NORTH = [-12.4, -7.65];

const areaOf = (ring) =>
  ring.reduce((sum, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);

/** A level cap over a simple ring, by clipping ears. */
function cap(out, slot, ring, y, color) {
  const r = ring.slice();
  if (areaOf(r) > 0) r.reverse();
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (r.length > 2) {
    let done = false;
    for (let i = 0; i < r.length && !done; i++) {
      const [a, b, c] = [r[(i + r.length - 1) % r.length], r[i], r[(i + 1) % r.length]];
      if (turn(a, b, c) >= 0) continue;
      const inside = r.some(
        (p) =>
          p !== a &&
          p !== b &&
          p !== c &&
          turn(a, b, p) <= 0 &&
          turn(b, c, p) <= 0 &&
          turn(c, a, p) <= 0,
      );
      if (inside) continue;
      tri(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], color);
      r.splice(i, 1);
      done = true;
    }
    if (!done) throw new Error('cap: the outline crosses itself');
  }
}

/** Walls and roof over a ring. */
function block(out, ring, y0, y1, color, roofColor = ROOF) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const [a, b] = [r[i], r[(i + 1) % r.length]];
    quad4(
      out,
      'wall',
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
      color,
    );
  }
  cap(out, 'roof', r, y1, roofColor);
}

const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

function stripes(out, F, u0, u1, y0, y1, detail, { period = 0.6, d = 0.03, color = RED } = {}) {
  if (detail === 0) return;
  if (detail === 1) {
    pane(out, 'band', F, u0, u1, y0, y1, d, PALE);
    return;
  }
  const n = Math.max(1, Math.round((y1 - y0) / period));
  const p = (y1 - y0) / n;
  for (let i = 0; i < n; i++)
    pane(out, 'band', F, u0, u1, y0 + i * p + p / 4, y0 + i * p + (3 * p) / 4, d, color);
}

function checks(out, F, u0, u1, y0, y1, detail, { cell = 0.5, d = 0.03, color = RED } = {}) {
  if (detail === 0) return;
  if (detail === 1) {
    pane(out, 'band', F, u0, u1, y0, y1, d, PALE);
    return;
  }
  const size = [1, 1, cell * 1.45, cell][detail];
  const nx = Math.max(2, Math.round((u1 - u0) / size));
  const ny = Math.max(2, Math.round((y1 - y0) / size));
  const [w, h] = [(u1 - u0) / nx, (y1 - y0) / ny];
  for (let i = 0; i < nx; i++)
    for (let j = i % 2; j < ny; j += 2)
      pane(out, 'band', F, u0 + i * w, u0 + (i + 1) * w, y0 + j * h, y0 + (j + 1) * h, d, color);
}

/** Bands round the walls of a ring, but not on the one that looks along `front`. */
function bands(out, ring, y0, y1, detail, front) {
  if (detail === 0) return;
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (F.normal[0] * front[0] + F.normal[1] * front[1] > 0.9) continue;
    stripes(out, F, 0, F.length, y0, y1, detail, { period: 0.8 });
  }
}

/** A banded round column with a dark flaring capital. */
function column(out, c, r, y0, y1, detail, bands = 9) {
  if (detail === 0) return;
  const sides = [4, 4, 5, 8][detail];
  const n = [1, 1, Math.ceil(bands * 0.5), bands][detail];
  const top = detail > 1 ? y1 - r * 2.2 : y1;
  const shaft = detail < 2 ? [PALE] : [WHITE, RED];
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + ((top - y0) * i) / n, y0 + ((top - y0) * (i + 1)) / n];
    lathe(
      out,
      'wall',
      c,
      [
        [a, r, r],
        [b, r, r],
      ],
      sides,
      shaft[i % shaft.length],
      {
        capTop: false,
        rotation: 0.4,
      },
    );
  }
  if (detail > 1)
    lathe(
      out,
      'band',
      c,
      [
        [top, r, r],
        [y1, r * 1.55, r * 1.55],
      ],
      sides,
      DEEP,
      {
        capTop: false,
        rotation: 0.4,
      },
    );
}

/** A projecting cornice over a frieze with brackets, on one facade. */
function cornice(out, F, u0, u1, y0, y1, proj, detail, { d = 0, step = 0.62 } = {}) {
  if (detail === 0) return;
  const h = y1 - y0;
  fbox(out, 'band', F, u0 - proj, u1 + proj, y1 - h * 0.36, y1, d - 0.05, d + proj, RED, {
    bottom: true,
  });
  if (detail < 2) return;
  fbox(out, 'band', F, u0 - 0.05, u1 + 0.05, y0, y0 + h * 0.18, d - 0.05, d + proj * 0.4, RED, {
    bottom: true,
  });
  const n = Math.max(2, Math.round((u1 - u0) / step));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    fbox(out, 'band', F, u - 0.09, u + 0.09, y0 + h * 0.18, y1 - h * 0.36, d, d + proj * 0.62, RED);
  }
}

const PROFILE = [
  [0, 0.7],
  [0.1, 0.92],
  [0.24, 1.03],
  [0.4, 1.02],
  [0.56, 0.9],
  [0.7, 0.68],
  [0.82, 0.42],
  [0.92, 0.2],
  [1, 0.1],
];
/** A ribbed pomegranate dome: bands of white and red gores, then the finial. */
function pomegranate(out, c, R, y0, H, tip, detail, { sides = 16, plain = false } = {}) {
  const n = [4, 6, Math.min(sides, 10), sides][detail];
  const rings = detail >= 2 ? PROFILE : PROFILE.filter((_, i) => i % (detail === 1 ? 2 : 4) === 0);
  const at = ([t, r], i) => {
    const a = (i * 2 * Math.PI) / n;
    const rib = detail >= 2 && !plain && i % 2 ? 0.95 : 1;
    return [c[0] + R * r * rib * Math.cos(a), y0 + H * t, c[1] + R * r * rib * Math.sin(a)];
  };
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const color = plain ? RED : detail === 0 ? PALE : (i + j) % 2 ? RED : WHITE;
      quad4(
        out,
        'band',
        at(rings[j], i),
        at(rings[j + 1], i),
        at(rings[j + 1], i + 1),
        at(rings[j], i + 1),
        color,
      );
    }
  const top = y0 + H;
  if (detail >= 2 && !plain && R > 1.2)
    lathe(
      out,
      'band',
      c,
      [
        [top - 0.12, R * 0.14, R * 0.14],
        [top + 0.5, R * 0.4, R * 0.4],
        [top + 0.62, R * 0.2, R * 0.2],
      ],
      8,
      WHITE,
    );
  if (detail > 0)
    tube(
      out,
      'band',
      [c[0], top - 0.1, c[1]],
      [c[0], tip - 0.35, c[1]],
      Math.max(0.05, R * 0.05),
      RED,
      detail > 1 ? 4 : 3,
    );
  if (detail > 1)
    lathe(
      out,
      'band',
      c,
      [
        [tip - 0.42, 0.03, 0.03],
        [tip - 0.24, 0.15, 0.15],
        [tip, 0.02, 0.02],
      ],
      5,
      WHITE,
    );
}

/** Octagonal shaft in bands, with a cornice at its head. */
function octagon(out, c, r, y0, y1, bands, detail, proj = 0.3) {
  const n = [1, 1, Math.ceil(bands * 0.7), bands][detail];
  const turn = Math.PI / 8;
  for (let i = 0; i < n; i++)
    lathe(
      out,
      'wall',
      c,
      [
        [y0 + ((y1 - y0) * i) / n, r, r],
        [y0 + ((y1 - y0) * (i + 1)) / n, r, r],
      ],
      8,
      detail < 2 ? PALE : i % 2 ? RED : WHITE,
      { capTop: detail === 0, rotation: turn },
    );
  if (detail === 0) return;
  lathe(
    out,
    'band',
    c,
    detail === 1
      ? [
          [y1 - 0.24, r, r],
          [y1 + 0.2, r + proj, r + proj],
        ]
      : [
          [y1 - 0.24, r, r],
          [y1, r + proj, r + proj],
          [y1 + 0.2, r + proj, r + proj],
        ],
    8,
    RED,
    { rotation: turn },
  );
}

/** One of the slim bud-headed minarets. */
function minaret(out, c, y0, y1, r, detail) {
  if (detail < 2) octagon(out, c, r, y0, y1, 1, detail, 0.24);
  else {
    octagon(out, c, r, y0, y1 - 0.9, 7, detail, 0.06);
    octagon(out, c, r * 0.94, y1 - 0.8, y1, 2, detail, 0.24);
  }
  pomegranate(out, c, r * 1.32, y1 + 0.2, r * 2.5, y1 + r * 5.6, detail, { sides: 12 });
}

/** The small plain red bud on a striped stub that stands along every parapet. */
function bud(out, c, y0, h, r, detail) {
  if (detail < 2) return;
  const sides = detail === 3 ? 8 : 4;
  const mid = y0 + h * 0.55;
  for (let i = 0; i < 3; i++) {
    const [a, b] = [y0 + ((mid - y0) * i) / 3, y0 + ((mid - y0) * (i + 1)) / 3];
    lathe(
      out,
      'wall',
      c,
      [
        [a, r, r],
        [b, r, r],
      ],
      sides,
      i % 2 ? WHITE : RED,
      { capTop: false },
    );
  }
  lathe(
    out,
    'band',
    c,
    [
      [mid, r * 1.3, r * 1.3],
      [mid + 0.1, r * 1.3, r * 1.3],
      [mid + h * 0.12, r * 1.2, r * 1.2],
      [mid + h * 0.24, r * 0.6, r * 0.6],
      [y0 + h, 0, 0],
    ],
    sides,
    RED,
    { capBottom: true },
  );
}

/** A window with an ogee head: white surround, dark opening. */
function light(out, F, u, y0, w, h, detail, { d = 0.05, slot = 'glazing', color = GLASS } = {}) {
  const leaf = (half, base, top, off, s, c) => {
    const spring = top - half * 1.15;
    const points =
      detail === 0
        ? [
            [-half, base],
            [half, base],
            [half, top - half * 0.4],
            [-half, top - half * 0.4],
          ]
        : [
            [-half, base],
            [half, base],
            [half, spring],
            [half * 0.62, spring + half * 0.78],
            [0, top],
            [-half * 0.62, spring + half * 0.78],
            [-half, spring],
          ];
    fan(
      out,
      s,
      points.map(([du, y]) => F.P(u + du, y, off)),
      c,
    );
  };
  if (detail > 1) leaf(w / 2 + 0.16, y0 - 0.1, y0 + h + 0.24, d, 'band', WHITE);
  leaf(w / 2, y0, y0 + h, d + 0.04, slot, color);
  if (detail >= 2)
    fbox(out, 'band', F, u - w / 2 - 0.25, u + w / 2 + 0.25, y0 - 0.24, y0 - 0.1, 0, 0.2, RED);
}

function dial(out, F, u, y, r, d, detail) {
  const n = [6, 6, 12, 24][detail];
  const disc = (radius, off, color) =>
    fan(
      out,
      'band',
      Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n;
        return F.P(u + radius * Math.cos(a), y + radius * Math.sin(a), off);
      }),
      color,
    );
  disc(r, d + 0.03, RED);
  disc(r * 0.78, d + 0.06, WHITE);
  if (detail < 2) return;
  const hand = (a, length) => {
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const p = (l, t) => F.P(u + l * s + t * c, y + l * c - t * s, d + 0.09);
    quad4(out, 'band', p(-0.1, -0.04), p(-0.1, 0.04), p(length, 0.04), p(length, -0.04), BLACK);
  };
  hand(0.9, r * 0.45);
  hand(2.6, r * 0.66);
}

function balustrade(out, F, u0, u1, y0, h, d, detail) {
  if (detail === 0) return;
  fbox(out, 'band', F, u0, u1, y0 + h - 0.16, y0 + h, d - 0.2, d + 0.04, RED, { bottom: true });
  if (detail < 2) {
    const [y1, e] = [y0 + h - 0.16, d - 0.08];
    pane(out, 'band', F, u0, u1, y0, y1, e, RED);
    // The side toward the roof.
    quad4(out, 'band', F.P(u1, y0, e), F.P(u0, y0, e), F.P(u0, y1, e), F.P(u1, y1, e), RED);
    return;
  }
  const n = Math.round((u1 - u0) / 0.42);
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    fbox(out, 'band', F, u - 0.08, u + 0.08, y0, y0 + h - 0.16, d - 0.16, d - 0.02, RED);
  }
}

const front = facade([0, 0], [1, 0]);
const wallOf = (detail) => (detail === 0 ? PALE_FRONT : WHITE);

/** The low corner arcade with shops, north of the old front. */
function arcade(out, detail) {
  const ring = [N5, [-9.42, 0], BACK_NORTH, N7, N6];
  block(out, ring, -0.8, 4.5, wallOf(detail));
  for (const [a, b] of [
    [N5, [-9.42, 0]],
    [N6, N5],
  ]) {
    const F = wallFace(a, b);
    const L = F.length;
    pane(out, 'joinery', F, 0.5, L - 0.4, 0.05, 2.7, 0.04, BLACK);
    if (detail > 0) {
      fbox(out, 'joinery', F, 0.3, L - 0.2, 2.72, 2.84, 0, 1.1, rgb('8f8a72'), { bottom: true });
      const bays = 3;
      for (let i = 0; i < bays; i++) {
        const [u0, u1] = [(i * L) / bays + 0.12, ((i + 1) * L) / bays - 0.12];
        if (i === 1) stripes(out, F, u0, u1, 3.0, 4.0, detail, { period: 0.5 });
        else checks(out, F, u0, u1, 2.96, 4.0, detail, { cell: 0.26 });
        if (detail > 1) fbox(out, 'band', F, u1 - 0.05, u1 + 0.29, 0, 4.1, 0, 0.14, RED);
      }
    }
    cornice(out, F, 0, L, 4.02, 4.6, 0.3, detail > 2 ? 2 : Math.min(detail, 1));
    balustrade(out, F, 0, L, 4.6, 0.95, 0.05, detail);
    if (detail > 0)
      for (const u of detail > 1 ? [0.25, L / 2, L - 0.3] : [])
        fbox(out, 'band', F, u - 0.25, u + 0.25, 4.6, 5.75, -0.3, 0.14, WHITE);
  }
}

/** Two storeys of paired columns under a bracketed entablature, crowned by a domed pediment. */
function pavilion(out, x, detail, turned) {
  const half = 1.15;
  const [z0, z1] = [-1.9, 0.12];
  if (detail === 0) {
    abox(out, 'wall', [x - half, -0.8, z0], [x + half, 10.35, z1], PALE);
    minaret(out, [x, -0.95], 10.35, 14.0, 0.55, detail);
    return;
  }
  for (const [y0, y1, top] of [
    [0.3, 5.0, 5.9],
    [5.9, 9.1, 10.35],
  ]) {
    if (y0 < 1)
      abox(out, 'band', [x - half - 0.1, -0.8, z0], [x + half + 0.1, 0.3, z1 + 0.1], DEEP);
    // The dark core between the columns.
    abox(
      out,
      'wall',
      [x - half + 0.5, y0, z0],
      [x + half - 0.5, y1, z1 - 0.62],
      detail === 0 ? PALE : DEEP,
      { bottom: false },
    );
    for (const [cx, cz] of [
      [x - half + 0.28, z1 - 0.3],
      [x + half - 0.28, z1 - 0.3],
      [x + (turned ? half - 0.28 : -half + 0.28), z0 + 0.42],
    ])
      if (detail > 0 || cz > -1) column(out, [cx, cz], 0.27, y0, y1, detail, 9);
    abox(out, 'wall', [x - half, y1, z0], [x + half, top - 0.3, z1], wallOf(detail), {
      bottom: true,
    });
    abox(out, 'band', [x - half - 0.28, top - 0.3, z0], [x + half + 0.28, top, z1 + 0.28], RED);
    if (detail >= 2)
      for (const F of [
        facade([x - half, z1], [1, 0]),
        turned ? facade([x + half, z1], [0, -1]) : facade([x - half, z0], [0, 1]),
      ]) {
        pane(out, 'band', F, 0, 2.0, y1, y1 + 0.16, 0.05, RED);
        for (let i = 0; i < 4; i++)
          fbox(out, 'band', F, 0.22 + i * 0.5, 0.42 + i * 0.5, y1 + 0.24, top - 0.3, 0, 0.2, RED);
      }
  }
  // Round pediments with checkers, and the minaret between them.
  if (detail > 0) {
    const F = facade([x, z1], [1, 0]);
    lunette(out, F, 0, 10.35, 0.95, 0.02, detail);
    const G = turned
      ? facade([x + half, (z0 + z1) / 2], [0, -1])
      : facade([x - half, (z0 + z1) / 2], [0, 1]);
    lunette(out, G, 0, 10.35, 0.85, 0.02, detail);
  }
  minaret(out, [x, -0.95], 10.35, 14.0, 0.55, detail);
}

function lunette(out, F, u, y, r, d, detail) {
  if (detail < 2 && r < 0.7) return;
  const n = detail >= 2 ? 8 : 4;
  const arc = (radius) =>
    Array.from({ length: n + 1 }, (_, i) => [
      u + radius * Math.cos((i * Math.PI) / n),
      y + radius * Math.sin((i * Math.PI) / n),
    ]);
  const outer = arc(r);
  fan(
    out,
    'band',
    outer.map(([a, b]) => F.P(a, b, d)),
    RED,
  );
  fan(
    out,
    'band',
    [...outer].reverse().map(([a, b]) => F.P(a, b, d - 0.5)),
    RED,
  );
  for (let i = 0; i < n; i++) {
    const [p, q] = [outer[i], outer[i + 1]];
    quad4(out, 'band', F.P(...p, d), F.P(...p, d - 0.5), F.P(...q, d - 0.5), F.P(...q, d), RED);
  }
  fan(
    out,
    'band',
    arc(r * 0.72).map(([a, b]) => F.P(a, b, d + 0.04)),
    detail >= 2 ? WHITE : PALE,
  );
  if (detail >= 2)
    checks(out, F, u - r * 0.5, u + r * 0.5, y + 0.02, y + r * 0.5, detail, {
      cell: 0.16,
      d: d + 0.07,
    });
}

/** The block of 1909: two bays, the clock tower between them, a pavilion at either end. */
function oldFront(out, detail) {
  const z = -1.25;
  const ring = [[-9.4, z], [9.4, z], [9.4, -8], BACK_NORTH];
  block(out, ring, -0.8, 10.3, wallOf(detail));
  const F = facade([0, z], [1, 0]);
  const north = wallFace(BACK_NORTH, [-9.4, z]);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-8.2, -1.95] : [1.95, 8.2];
    const mid = (a + b) / 2;
    // Ground storey: stripes, checkers beside the arch, a door light.
    stripes(out, F, a, b, 0.3, 3.0, detail);
    checks(out, F, a, b, 3.0, 4.9, detail, { cell: 0.34 });
    light(out, F, mid, 0.5, 1.35, 3.6, detail, { d: 0.07, slot: 'joinery', color: BLACK });
    fbox(out, 'wall', F, a, b, 4.95, 5.6, 0, 0.12, wallOf(detail));
    cornice(out, F, a, b, 5.0, 5.9, 0.45, detail);
    // Upper storey.
    stripes(out, F, a, b, 5.95, 7.7, detail);
    checks(out, F, a, b, 7.7, 9.1, detail, { cell: 0.34 });
    light(out, F, mid, 6.1, 1.2, 2.7, detail, { d: 0.07 });
    if (detail >= 2)
      fbox(out, 'joinery', F, mid + 0.6, mid + 0.68, 6.1, 7.9, 0.1, 0.75, rgb('4f7a3a'));
    cornice(out, F, a, b, 9.2, 10.35, 0.5, detail);
    // The bay is framed by single columns that carry their own pieces of entablature.
    for (const x of [a + 0.75, b - 0.75]) {
      if (detail > 0) {
        column(out, [x, z + 0.55], 0.27, 0.3, 5.0, detail, 9);
        column(out, [x, z + 0.55], 0.27, 5.9, 9.1, detail, 7);
      }
      if (detail === 0) continue;
      fbox(out, 'wall', F, x - 0.42, x + 0.42, 5.0, 5.9, 0, 0.95, wallOf(detail), { bottom: true });
      fbox(out, 'wall', F, x - 0.42, x + 0.42, 9.1, 10.35, 0, 0.95, wallOf(detail), {
        bottom: true,
      });
      if (detail > 0) {
        fbox(out, 'band', F, x - 0.56, x + 0.56, 5.62, 5.92, 0, 1.1, RED, { bottom: true });
        fbox(out, 'band', F, x - 0.6, x + 0.6, 10.05, 10.38, 0, 1.15, RED, { bottom: true });
        lunette(out, facade([x, z + 0.95], [1, 0]), 0, 10.38, 0.5, 0, detail);
      }
      if (x < -5 || x > 5 ? detail > 0 : true) bud(out, [x, z + 0.2], 10.35, 3.0, 0.34, detail);
    }
  }
  // The flank above the arcade: checkers, a pointed light, the sunburst panel.
  const L = north.length;
  stripes(out, north, 0.3, L - 1.9, 5.6, 7.9, detail);
  checks(out, north, 0.8, 4.1, 7.6, 9.1, detail, { cell: 0.3, d: 0.05 });
  light(out, north, 2.45, 6.2, 1.1, 2.3, detail, { d: 0.09 });
  if (detail > 0) {
    fbox(out, 'band', north, 4.35, 4.85, 5.0, 9.2, 0, 0.12, RED);
    pane(out, 'band', north, 5.05, L - 1.7, 6.3, 8.6, 0.06, RED);
    if (detail >= 2)
      checks(out, north, 5.1, L - 1.75, 6.4, 8.5, detail, { cell: 0.24, d: 0.09, color: WHITE });
  }
  cornice(out, north, 0, L - 1.6, 9.2, 10.35, 0.45, detail);
  // The striped parapet with its row of buds.
  const parapet = [
    [wallFace(BACK_NORTH, [-9.4, z]), 0, L - 0.4],
    [F, -8.2, 8.2],
    [facade([9.4, z], [0, -1]), 0.4, 6.75],
  ];
  for (const [G, a, b] of parapet) {
    fbox(out, 'wall', G, a, b, 10.3, 11.4, -0.35, 0, wallOf(detail));
    stripes(out, G, a, b, 10.45, 11.4, detail, { period: 0.42 });
    if (detail > 0)
      fbox(out, 'band', G, a - 0.05, b + 0.05, 11.4, 11.55, -0.4, 0.08, RED, { bottom: true });
  }
  if (detail > 0)
    for (const u of [0.3, 2.45, 4.6])
      bud(
        out,
        north.P(u, 0, -0.18).filter((_, i) => i !== 1),
        11.5,
        u === 4.6 ? 2.9 : 1.2,
        u === 4.6 ? 0.34 : 0.22,
        detail,
      );

  clockTower(out, detail);
  pavilion(out, -8.15, detail, false);
  pavilion(out, 8.15, detail, true);
}

function clockTower(out, detail) {
  const half = 1.88;
  const z1 = 0.05;
  const z0 = -3.7;
  abox(out, 'wall', [-half, -0.8, z0], [half, 13.0, z1], wallOf(detail));
  const F = facade([0, z1], [1, 0]);
  const flanks = [facade([-half, (z0 + z1) / 2], [0, 1]), facade([half, (z0 + z1) / 2], [0, -1])];
  // Ground storey: rusticated red piers round the arched door.
  if (detail > 0) {
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-half, -0.95] : [0.95, half];
      fbox(out, 'band', F, a, b, 0, 4.9, 0, 0.12, RED);
      stripes(out, F, a, b, 0.3, 4.8, detail, { period: 0.8, d: 0.15, color: WHITE });
    }
  }
  light(out, F, 0, 0.1, 1.5, 3.9, detail, { d: 0.08, slot: 'joinery', color: BLACK });
  cornice(out, F, -half, half, 5.0, 5.95, 0.5, detail, { step: 0.4 });
  for (const G of [F, ...flanks]) {
    const flank = G !== F;
    checks(out, G, -half, half, flank ? 10.4 : 6.0, 12.0, detail, { cell: flank ? 0.42 : 0.38 });
    cornice(out, G, -half, half, 12.05, 13.1, 0.45, detail, { step: 0.46 });
  }
  light(out, F, 0, 6.4, 0.9, 2.3, detail, { d: 0.07 });
  if (detail > 0)
    for (const s of [-1, 1]) light(out, F, s * 0.42, 9.6, 0.5, 1.5, detail, { d: 0.07 });
  const c = [0, -1.85];
  octagon(out, c, 1.62, 13.0, 17.1, 9, detail, 0.42);
  const apothem = 1.62 * Math.cos(Math.PI / 8);
  for (const [dx, dz] of [
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, 0],
  ]) {
    const along = [dx, dz];
    const G = facade([c[0] - -dz * -apothem, c[1] + dx * apothem], along);
    if (detail > 0) {
      pane(out, 'band', G, -0.52, 0.52, 13.4, 16.7, 0.05, WHITE);
      dial(out, G, 0, 15.75, 0.5, 0.05, detail);
    }
  }
  pomegranate(out, c, 1.78, 17.3, 2.85, 22.4, detail);
  for (const [x, zz] of [
    [-1.6, -0.25],
    [1.6, -0.25],
    [-1.6, -3.4],
    [1.6, -3.4],
  ])
    bud(out, [x, zz], 13.1, 1.5, 0.2, detail);
}

/** A tall bay with paired columns, balconies and a clock octagon: the pattern of both new fronts. */
function crownStage(out, F, u, half, y0, tip, detail, back) {
  const at = (du, d) => {
    const p = F.P(u + du, 0, d);
    return [p[0], p[2]];
  };
  const top = y0 + 4.6;
  const G = { ...F, P: (a, y, d = 0) => F.P(u + a, y, d) };
  bands(
    out,
    [at(-half, 0), at(half, 0), at(half, -back), at(-half, -back)],
    y0,
    top - 1,
    detail,
    F.normal,
  );
  fbox(out, 'wall', G, -half, half, y0 - 0.5, top, -back, 0, wallOf(detail));
  if (detail > 0) {
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-half, -half + 0.8] : [half - 0.8, half];
      stripes(out, G, a, b, y0, top - 1, detail, { period: 0.7 });
    }
    checks(out, G, -half + 0.85, half - 0.85, y0 + 1.6, top - 1, detail, { cell: 0.4 });
    lunette(out, { ...G }, 0, y0 + 1.7, half * 0.5, 0.12, detail);
  }
  light(out, G, 0, y0 + 0.2, 0.9, 1.3, detail);
  cornice(out, G, -half, half, top - 0.9, top, 0.45, detail);
  const c = at(0, -back / 2);
  const r = half * 0.92;
  octagon(out, c, r, top, tip - 5.9, 7, detail, 0.45);
  if (detail > 0) {
    const H = { ...F, P: (a, y, d = 0) => F.P(u + a, y, d - back / 2 + r * Math.cos(Math.PI / 8)) };
    // The octagon is laid to the axes of the model, so its dial stands on a small drum of its own.
    fbox(out, 'band', H, -0.85, 0.85, tip - 8.1, tip - 6.3, -0.7, 0.2, WHITE, { bottom: true });
    dial(out, H, 0, tip - 7.2, 0.72, 0.2, detail);
  }
  pomegranate(out, c, r * 1.1, tip - 5.7, 3.5, tip, detail);
}

/** The gate at the south end of 2nd Cross Street and the tower that rises above it. */
function gateTower(out, detail) {
  const ring = [
    [9.42, -0.05],
    [14.2, -0.05],
    [13.55, -5.2],
    [9.42, -5.2],
  ];
  block(out, ring, -0.8, 16.6, wallOf(detail));
  const F = facade([0, -0.05], [1, 0]);
  const [a, b] = [9.6, 14.1];
  bands(out, ring, 8.2, 16.5, detail, [0, 1]);
  const mid = (a + b) / 2;
  fbox(out, 'band', F, a, a + 0.95, 0, 5.0, 0, 0.3, RED);
  fbox(out, 'band', F, b - 0.95, b, 0, 5.0, 0, 0.3, RED);
  pane(out, 'joinery', F, a + 0.95, b - 0.95, 0, 4.4, 0.05, BLACK);
  if (detail > 0) {
    for (const u of [a + 0.48, b - 0.48])
      for (let i = 0; i < (detail >= 2 ? 6 : 3); i++) {
        const y = 0.35 + i * (detail >= 2 ? 0.78 : 1.56);
        pane(out, 'band', F, u - 0.3, u + 0.3, y, y + 0.36, 0.34, WHITE);
      }
    pane(out, 'band', F, a + 0.95, b - 0.95, 4.4, 5.0, 0.12, RED);
  }
  cornice(out, F, a, b, 4.95, 5.95, 0.5, detail, { step: 0.42, d: 0.1 });
  balustrade(out, F, a, b, 5.95, 0.95, 0.45, detail);
  // Two tall column orders under balconies.
  stripes(out, F, 9.5, 14.1, 6.9, 16.4, detail);
  for (const [y0, y1] of [
    [5.95, 10.2],
    [11.3, 15.2],
  ]) {
    if (detail > 0)
      for (const u of [a + 0.42, a + 1.1, b - 1.1, b - 0.42])
        column(out, [u, 0.35], 0.24, y0, y1, detail, 9);
    for (const u of [a + 0.75, b - 0.75])
      if (detail > 0)
        fbox(out, 'wall', F, u - 0.75, u + 0.75, y1, y1 + 0.75, 0, 0.75, wallOf(detail), {
          bottom: true,
        });
    cornice(out, F, a, b, y1 + 0.3, y1 + 1.1, 0.4, detail > 2 ? 2 : Math.min(detail, 1), {
      d: 0.5,
    });
    light(out, F, mid, y0 + 1.5, 1.3, 2.4, detail, { d: 0.08 });
    if (detail > 0)
      balustrade(
        out,
        F,
        a + 1.4,
        b - 1.4,
        y0 + 0.75,
        0.75,
        0.5,
        detail > 2 ? 2 : Math.min(detail, 1),
      );
  }
  for (const u of [a + 0.4, b - 0.4]) bud(out, [u, -0.4], 16.6, 2.6, 0.3, detail);
  crownStage(out, F, mid, 1.95, 16.6, 29.7, detail, 3.9);
}

/** New prayer halls inside the block, plain toward the neighbours, with arcaded top storeys. */
function halls(out, detail) {
  const ring = [BACK_NORTH, [9.4, -7.95], [12.9, -7.95], N2, N1, N0, N9, N8, N7];
  block(out, ring, -1.8, 16.4, detail === 0 ? PALE : WHITE);
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (F.length < 4) continue;
    const main = r[i] === N0 && r[(i + 1) % r.length] === N9;
    if (main) continue;
    stripes(out, F, 0, F.length, 0.6, 15.6, detail, { period: 1.0 });
    if (detail > 0) fbox(out, 'band', F, 0, F.length, 15.7, 16.0, 0, 0.35, RED, { bottom: true });
    fbox(out, 'wall', F, 0, F.length, 16.35, 17.3, -0.3, 0, detail === 0 ? PALE : RED);
    const n = Math.floor(F.length / 3.4);
    // Rows of pointed lights where the hall stands clear of its neighbours.
    if (detail > 0 && F.length > 20)
      for (let j = 0; j < (detail >= 2 ? 3 : 1); j++)
        for (let k = 0; k < n; k++)
          light(out, F, ((k + 0.5) * F.length) / n, 12.6 - j * 4.2, 1.5, 2.1, detail > 2 ? 2 : 1);
  }
  // The raised block at the north with its arcaded storey, deep eaves and buds.
  const high = [
    [-17.6, -16.4],
    [-1.5, -13.6],
    [-0.6, -46.2],
    [-19.0, -43.0],
  ];
  block(out, high, 16.3, 21.6, wallOf(detail));
  const h = outwardRing(high);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(h[i], h[(i + 1) % 4]);
    const L = F.length;
    if (detail > 0)
      fbox(out, 'band', F, -0.5, L + 0.5, 16.95, 17.25, 0, 0.55, RED, { bottom: true });
    fbox(out, 'band', F, -0.8, L + 0.8, 20.7, 21.0, 0, 0.85, RED, { bottom: true });
    balustrade(out, F, -0.4, L + 0.4, 21.0, 0.95, 0.3, detail > 2 ? 2 : Math.min(detail, 1));
    if (detail === 0) continue;
    checks(out, F, 0, L, 19.6, 20.6, detail, { cell: 0.5 });
    const n = Math.round(L / 2.9);
    for (let k = 0; k < n; k++)
      light(out, F, ((k + 0.5) * L) / n, 17.7, 1.75, 1.9, detail > 1 ? 2 : 1);
    for (let k = 0; k < (detail >= 2 ? 3 : 1); k++) {
      const p = F.P((k * L) / 3, 0, 0);
      bud(out, [p[0], p[2]], 21.6, 1.7, 0.3, detail);
    }
  }
  // The small lantern dome over the stair by the light well.
  octagon(out, [3.2, -12.6], 1.25, 16.3, 20.6, 7, detail, 0.35);
  pomegranate(out, [3.2, -12.6], 1.4, 20.8, 2.2, 24.6, detail);
}

/** The multifoil portal: a star-shaped outline fanned from its middle, in three layers. */
function portal(out, F, u, y, R, detail) {
  const n = detail >= 2 ? 36 : 14;
  const outline = (scale, off) => {
    const points = Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      const lobe = 1 + 0.13 * Math.abs(Math.sin(3.5 * a + 0.4));
      const peak = Math.max(0, 1 - Math.abs(a - Math.PI / 2) / 0.32);
      const r = R * scale * (lobe + 0.55 * peak ** 1.6);
      return F.P(u + r * Math.cos(a), y + r * Math.sin(a), off);
    });
    return points;
  };
  const middle = (off) => F.P(u, y, off);
  const layer = (scale, off, color) => {
    const points = outline(scale, off);
    for (let i = 0; i < n; i++) tri(out, 'band', middle(off), points[i], points[i + 1], color);
  };
  layer(1, 0.5, WHITE);
  layer(0.93, 0.54, DEEP);
  const disc = (r, off, color, slot = 'band') =>
    fan(
      out,
      slot,
      Array.from({ length: 13 }, (_, i) =>
        F.P(u + r * Math.cos((i * Math.PI) / 12), y + r * Math.sin((i * Math.PI) / 12), off),
      ),
      color,
    );
  disc(R * 0.82, 0.58, WHITE);
  if (detail >= 2)
    for (let i = 0; i < 17; i++) {
      const a = ((i + 0.5) * Math.PI) / 17;
      const p = (r, t) => F.P(u + r * Math.cos(a + t), y + r * Math.sin(a + t), 0.62);
      quad4(
        out,
        'band',
        p(R * 0.56, -0.05),
        p(R * 0.68, -0.05),
        p(R * 0.68, 0.05),
        p(R * 0.56, 0.05),
        DEEP,
      );
    }
  disc(R * 0.5, 0.62, GOLD, 'joinery');
  // The edge of the layers and the piers that carry them.
  fbox(out, 'band', F, u - R * 1.05, u + R * 1.05, y - 0.5, y, 0, 0.75, RED, { bottom: true });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [u - R, u - R * 0.5] : [u + R * 0.5, u + R];
    fbox(out, 'band', F, a, b, 0, y - 0.5, 0, 0.55, DEEP);
    if (detail > 0)
      stripes(out, F, s < 0 ? a : b - 0.5, s < 0 ? a + 0.5 : b, 0.3, y - 0.6, detail, {
        d: 0.6,
        color: WHITE,
      });
  }
  pane(out, 'joinery', F, u - R * 0.5, u + R * 0.5, 0, y - 0.5, 0.08, WOOD);
}

/** The deep entrance court on Main Street between two decorated wings. */
function mainStreet(out, detail) {
  const F = wallFace(N0, N9);
  const L = F.length;
  const mid = L / 2;
  const reach = 8.3;
  block(
    out,
    [F.P(0, 0, -5), F.P(L, 0, -5), F.P(L, 0, 0), F.P(0, 0, 0)].map((p) => [p[0], p[2]]),
    // From the roof of the hall behind it, which is not lifted.
    15.8,
    18.4,
    wallOf(detail),
  );
  stripes(out, F, 1.3, L - 1.3, 0.4, 18.2, detail, { period: 0.62 });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [0, 1.25] : [L - 1.25, L];
    const H = 18.6;
    // The wing: striped end, court face in three storeys of checkered bays.
    fbox(out, 'wall', F, a, b, -1.6, H, -0.5, reach, wallOf(detail));
    const end = { ...F, P: (u, y, d = 0) => F.P(u, y, d + reach) };
    // The outer flank shows above the neighbors' roofs.
    const far = s < 0 ? [F.P(a, 0, -5), F.P(a, 0, reach)] : [F.P(b, 0, reach), F.P(b, 0, -5)];
    const flank = wallFace([far[0][0], far[0][2]], [far[1][0], far[1][2]]);
    const [f0, f1] = s < 0 ? [4.5, flank.length] : [0, flank.length - 4.5];
    if (detail > 0) stripes(out, flank, f0, f1, 0.3, H - 0.3, detail);
    stripes(out, end, a, b, 0.3, H - 0.3, detail);
    fbox(out, 'band', end, a - 0.1, b + 0.1, H, H + 0.7, -0.6, 0.12, RED, { bottom: true });
    const inner = F.P(s < 0 ? b : a, 0, s < 0 ? reach : 0);
    const other = F.P(s < 0 ? b : a, 0, s < 0 ? 0 : reach);
    const G = wallFace([inner[0], inner[2]], [other[0], other[2]]);
    for (const [y0, y1] of [
      [0.3, 5.6],
      [5.9, 11.7],
      [12.1, 17.5],
    ]) {
      const third = reach / 3;
      for (let i = 0; i < 3; i++) {
        const [u0, u1] = [i * third + 0.24, (i + 1) * third - 0.24];
        const split = y0 + (y1 - y0) * 0.42;
        stripes(out, G, u0, u1, y0, split, detail, { period: 0.7 });
        checks(out, G, u0, u1, split, y1, detail, { cell: 0.62 });
        if (detail > 0) {
          if (detail > 1) fbox(out, 'band', G, i * third, i * third + 0.4, y0, y1, 0, 0.16, DEEP);
          light(out, G, (u0 + u1) / 2, y0 + 1.3, 0.95, 2.5, detail > 2 ? 2 : Math.min(detail, 1), {
            d: 0.1,
            slot: 'band',
            color: RED,
          });
        }
      }
      if (detail > 1) fbox(out, 'band', G, 0, reach, y1, y1 + 0.34, 0, 0.42, RED, { bottom: true });
    }
    cornice(out, G, 0.2, reach - 0.2, 17.6, H, 0.4, detail > 2 ? 2 : Math.min(detail, 1));
    for (let i = 0; i < 4; i++) {
      const p = F.P((a + b) / 2, 0, 0.7 + (i * (reach - 1.4)) / 3);
      bud(out, [p[0], p[2]], H, 1.6, 0.28, detail);
    }
    // The paired columns in two tall orders, with their balconies.
    const u = mid + s * 4.75;
    for (const [y0, y1] of [
      [0.6, 8.6],
      [10.1, 14.3],
    ]) {
      if (detail > 0)
        for (const du of [-0.62, 0.62]) {
          const p = F.P(u + du, 0, 1.05);
          column(out, [p[0], p[2]], 0.36, y0, y1, detail, y0 < 1 ? 15 : 9);
        }
      if (detail === 0) continue;
      fbox(out, 'wall', F, u - 1.25, u + 1.25, y1, y1 + 1.0, 0, 1.6, wallOf(detail), {
        bottom: true,
      });
      fbox(out, 'band', F, u - 1.5, u + 1.5, y1 + 1.0, y1 + 1.45, 0, 1.95, RED, { bottom: true });
    }
    fbox(out, 'wall', F, u - 1.6, u + 1.6, 18.4, 19.3, -3.6, 1.2, wallOf(detail), { bottom: true });
    if (detail > 0)
      fbox(out, 'band', F, u - 1.75, u + 1.75, 19.3, 19.5, -3.7, 1.35, RED, { bottom: true });
    if (detail > 0)
      for (const du of [-1.05, 1.05]) {
        const p = F.P(u + du, 0, 0.8);
        column(out, [p[0], p[2]], 0.22, 15.75, 18.4, detail, 5);
      }
    const c = F.P(u, 0, -1.4);
    octagon(out, [c[0], c[2]], 1.15, 19.3, 22.4, 6, detail, 0.32);
    pomegranate(out, [c[0], c[2]], 1.24, 22.6, 1.9, 25.7, detail, { sides: 12 });
  }
  // The middle: portal, a field of white squares, three balconies with pointed lights.
  if (detail > 0) {
    pane(out, 'band', F, mid - 2.7, mid + 2.7, 5.2, 10.2, 0.06, DEEP);
    if (detail >= 2)
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 6; j++) {
          const [x, y] = [mid - 2.5 + i * 0.52, 7.0 + j * 0.52];
          pane(out, 'band', F, x, x + 0.26, y, y + 0.26, 0.09, WHITE);
        }
  }
  portal(out, F, mid, 4.9, 2.75, detail);
  fbox(out, 'band', F, mid - 3.1, mid + 3.1, 10.3, 11.5, 0, 0.9, RED, { bottom: true });
  for (const y of [11.5, 14.4]) {
    fbox(out, 'band', F, mid - 3.0, mid + 3.0, y - 0.25, y, 0, 1.3, RED, { bottom: true });
    if (detail > 0) {
      balustrade(out, F, mid - 2.9, mid + 2.9, y, 0.7, 1.2, detail > 2 ? 2 : Math.min(detail, 1));
      checks(out, F, mid - 3.0, mid + 3.0, y + 0.1, y + 2.5, detail, { cell: 0.42, d: 0.06 });
      for (const i of [-1, 0, 1])
        light(out, F, mid + i * 1.55, y + 0.75, 1.0, 1.4, detail > 2 ? 2 : Math.min(detail, 1), {
          d: 0.1,
        });
    }
  }
  fbox(out, 'band', F, mid - 3.4, mid + 3.4, 17.5, 18.1, 0, 1.5, RED, { bottom: true });
  crownStage(out, F, mid, 2.35, 18.4, 30.4, detail, 4.7);
  // The gate piers on the street line, with their red buds and timber leaves.
  const line = reach - 0.35;
  if (detail > 0)
    for (const u of detail > 1 ? [1.9, 4.7, mid + 0.6, 11.4, L - 1.9] : [4.7, mid + 0.6]) {
      const tall = u === 4.7 || u === mid + 0.6;
      const h = tall ? 3.3 : 2.7;
      fbox(out, 'band', F, u - 0.42, u + 0.42, 0, h, line - 0.42, line + 0.42, DEEP);
      fbox(out, 'wall', F, u - 0.55, u + 0.55, h, h + 0.5, line - 0.55, line + 0.55, WHITE, {
        bottom: true,
      });
      fbox(out, 'band', F, u - 0.68, u + 0.68, h + 0.5, h + 0.72, line - 0.68, line + 0.68, RED, {
        bottom: true,
      });
      const p = F.P(u, 0, line);
      pomegranate(
        out,
        [p[0], p[2]],
        0.46,
        h + 0.72,
        0.85,
        h + 2.2,
        detail > 2 ? 2 : Math.min(detail, 1),
        { plain: true },
      );
    }
  if (detail === 0) return;
  fbox(out, 'joinery', F, 5.15, mid + 0.15, 0, 2.3, line - 0.08, line + 0.08, WOOD);
  fbox(out, 'band', F, 1.25, 4.3, 0, 1.3, line - 0.1, line + 0.1, DEEP);
  fbox(out, 'band', F, mid + 1.05, L - 1.25, 0, 1.3, line - 0.1, line + 0.1, DEEP);
}

/** The same geometry a little higher: Main Street lies above 2nd Cross Street. */
const lift = (out, dy) => {
  const up = ([x, y, z]) => [x, y + dy, z];
  return {
    addQuad: (slot, ref, points, ...rest) => out.addQuad(slot, ref, points.map(up), ...rest),
    addTriangle: (slot, ref, points, ...rest) =>
      out.addTriangle(slot, ref, points.map(up), ...rest),
    addConvexPolygon: (slot, ref, points, ...rest) =>
      out.addConvexPolygon(slot, ref, points.map(up), ...rest),
  };
};

function build(out, detail) {
  arcade(out, detail);
  oldFront(out, detail);
  gateTower(out, detail);
  halls(out, detail);
  mainStreet(lift(out, 0.6), detail);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
// The far level has no textures, joints or small windows. These factors, measured on rendered
// views of both levels, keep it as dark as the near ones.
const FAR = {
  wall: [0.78, 0.76, 0.74],
  band: [0.78, 0.76, 0.74],
  roof: [0.74, 0.74, 0.71],
  joinery: [0.82, 0.82, 0.82],
};
function farColors(out) {
  const tinted = (add) => (slot, ref, points, normal, uv, color) =>
    add.call(
      out,
      slot,
      ref,
      points,
      normal,
      uv,
      FAR[slot] ? color.map((v, i) => v * FAR[slot][i]) : color,
    );
  return {
    addQuad: tinted(out.addQuad),
    addTriangle: tinted(out.addTriangle),
    addConvexPolygon: tinted(out.addConvexPolygon),
  };
}
export const buildSkyline = (out) => build(farColors(out), 0);
