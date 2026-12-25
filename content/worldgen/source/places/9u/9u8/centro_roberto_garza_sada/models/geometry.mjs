/**
 * Exterior of the Centro Roberto Garza Sada: a long concrete block on two end supports. A triangle
 * is cut out of each long side, and the two cuts slope in opposite directions, so the stepped
 * underside between them twists from one end to the other. Cuts, window slits and panel joints are
 * measured in openly licensed photographs; the plan is the mapped outline. Units are metres; y = 0
 * is the plaza, +Z looks to the plaza (north-northwest), +X to the west end.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  ribs: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.24 },
};

const concrete = rgb('aaa79f');
const rib = rgb('a29e95');
const riser = rgb('b3b0a7');
const beam = rgb('a5a199');
const joint = rgb('7f7c75');
const glass = rgb('3d5563');
const frame = rgb('6d777c');
const slot = rgb('25292c');
const deck = rgb('8c8a84');

const X = 49.25; // half length
const Z = 13.3; // half depth
const IN = X - 1; // inner faces of the end walls
const H = 31.5;
const BASE = -5;
const EDGE = 10.7; // inner side of the plain edge beams

/** Lower edge of the plaza side: high at the east end, down to the ground at the west end. */
const north = (x) => 23.35 - 0.2453 * (x + IN);
/** Lower edge of the south side: high at the west end. */
const south = (x) => 25.3 - 0.307 * (IN - x);
const under = (x, z) => {
  const t = (Z - z) / (2 * Z);
  return north(x) * (1 - t) + south(x) * t;
};

/** Polygon or quad whose visible side looks toward `dir`. */
function face(out, slotName, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  const m = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slotName, p, m, color);
  else out.addConvexPolygon(slotName, 'palette:#ffffff', p, m, (v) => [v[0], v[2]], color);
}

function underside(out, detail) {
  const DOWN = [0, -1, 0];
  const n = [6, 16, 97, 193][detail];
  const at = (i) => -IN + (2 * IN * i) / n;
  if (detail < 2) {
    // Far levels: the twisted surface without its steps.
    for (let i = 0; i < n; i++) {
      const a = at(i);
      const b = at(i + 1);
      const p = [
        [a, north(a), Z],
        [b, north(b), Z],
        [b, south(b), -Z],
        [a, south(a), -Z],
      ];
      face(out, 'ribs', [p[0], p[1], p[2]], DOWN, rib);
      face(out, 'ribs', [p[0], p[2], p[3]], DOWN, rib);
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    const a = at(i);
    const b = at(i + 1);
    const m = (a + b) / 2;
    face(
      out,
      'ribs',
      [
        [a, under(m, EDGE), EDGE],
        [b, under(m, EDGE), EDGE],
        [b, under(m, -EDGE), -EDGE],
        [a, under(m, -EDGE), -EDGE],
      ],
      DOWN,
      rib,
    );
    if (i === 0) continue;
    // Riser between two steps: it changes sides where the steps cross.
    const p = (a + at(i - 1)) / 2;
    const y = [under(p, EDGE), under(m, EDGE), under(p, -EDGE), under(m, -EDGE)];
    const u = (y[0] - y[1]) / (y[0] - y[1] + (y[3] - y[2]));
    const c = [a, y[0] + (y[2] - y[0]) * u, EDGE - 2 * EDGE * u];
    face(out, 'ribs', [[a, y[0], EDGE], [a, y[1], EDGE], c], [-1, 0, 0], riser);
    face(out, 'ribs', [[a, y[2], -EDGE], [a, y[3], -EDGE], c], [1, 0, 0], riser);
  }
  // Plain edge beams along both cuts, a little lower than the steps.
  const parts = 12;
  for (let i = 0; i < parts; i++) {
    const a = -IN + (2 * IN * i) / parts;
    const b = -IN + (2 * IN * (i + 1)) / parts;
    for (const s of [1, -1]) {
      const edge = s > 0 ? north : south;
      const inner = (x) => under(x, s * EDGE) - 0.35;
      const p = [
        [a, edge(a), s * Z],
        [b, edge(b), s * Z],
        [b, inner(b), s * EDGE],
        [a, inner(a), s * EDGE],
      ];
      face(out, 'ribs', [p[0], p[1], p[2]], DOWN, beam);
      face(out, 'ribs', [p[0], p[2], p[3]], DOWN, beam);
      face(
        out,
        'ribs',
        [p[3], p[2], [b, inner(b) + 0.6, s * EDGE], [a, inner(a) + 0.6, s * EDGE]],
        [0, 0, -s],
        beam,
      );
    }
  }
}

function sides(out, detail) {
  for (const s of [1, -1]) {
    const edge = s > 0 ? north : south;
    const z = s * Z;
    const dir = [0, 0, s];
    face(
      out,
      'concrete',
      [
        [-IN, H, z],
        [IN, H, z],
        [IN, edge(IN), z],
        [-IN, edge(-IN), z],
      ],
      dir,
      concrete,
    );
    for (const e of [-1, 1])
      face(
        out,
        'concrete',
        [
          [e * IN, BASE, z],
          [e * X, BASE, z],
          [e * X, H, z],
          [e * IN, H, z],
        ],
        dir,
        concrete,
      );
    if (detail === 0) continue;
    // Window slits in the storeys above the cut: height of the center, from, to.
    const slits =
      s > 0
        ? [
            [22.2, -29.2, 28.2],
            [16.8, -7.4, 28.2],
            [11.5, 14.7, 28.2],
          ]
        : [
            [22.1, -29.4, 27.6],
            [16.8, -29.7, -0.4],
            [11.5, -29.9, -6.9],
            [5.9, -30.1, -25.6],
          ];
    for (const [y, a, b] of slits) {
      const strip = (x0, x1, y0, y1, d, color) =>
        face(
          out,
          'glass',
          [
            [x0, y0, z + s * d],
            [x1, y0, z + s * d],
            [x1, y1, z + s * d],
            [x0, y1, z + s * d],
          ],
          dir,
          color,
        );
      strip(a, b, y - 0.62, y + 0.62, 0.04, slot);
      strip(a + 0.12, b - 0.12, y - 0.5, y + 0.38, 0.07, glass);
      if (detail > 1)
        for (let x = a + 1.9; x < b - 0.6; x += 1.9) strip(x - 0.04, x + 0.04, y - 0.5, y + 0.38, 0.1, frame);
    }
    if (detail < 2) continue;
    // Joints of the concrete panels: every half storey, and upright ones in between.
    const line = (x0, x1, y0, y1) =>
      face(
        out,
        'concrete',
        [
          [x0, y0, z + s * 0.03],
          [x1, y0, z + s * 0.03],
          [x1, y1, z + s * 0.03],
          [x0, y1, z + s * 0.03],
        ],
        dir,
        joint,
      );
    for (let y = H - 2.7; y > 0.5; y -= 2.7) {
      const cut = s > 0 ? -IN + (23.35 - y) / 0.2453 : IN - (25.3 - y) / 0.307;
      if (s > 0) line(Math.min(X - 1, Math.max(-X, cut + 0.3)), X, y - 0.03, y + 0.03);
      else line(-X, Math.max(1 - X, Math.min(X, cut - 0.3)), y - 0.03, y + 0.03);
    }
    for (let x = -X + 8.2; x < X - 2; x += 8.2) line(x - 0.03, x + 0.03, Math.max(edge(x), BASE) + 0.3, H);
  }
}

function ends(out, detail) {
  for (const s of [-1, 1]) {
    face(
      out,
      'concrete',
      [
        [s * X, BASE, Z],
        [s * X, BASE, -Z],
        [s * X, H, -Z],
        [s * X, H, Z],
      ],
      [s, 0, 0],
      concrete,
    );
    // Inner side of the end wall under the twisted surface.
    const x = s * IN;
    const high = s < 0 ? Z : -Z;
    face(
      out,
      'concrete',
      [
        [x, BASE, high],
        [x, under(x, high), high],
        [x, under(x, -high), -high],
        [x, BASE, -high],
      ],
      [-s, 0, 0],
      concrete,
    );
    if (detail === 0) continue;
    // Tall window bay, divided by the floors. The west end repeats the east end.
    for (const [y0, y1] of [
      [0.4, 3.4],
      [3.75, 13.7],
      [14.15, 18.9],
      [19.4, 24.6],
    ]) {
      const [a, b] = s < 0 ? [-4.9, 2.3] : [-2.3, 4.9];
      const put = (z0, z1, lo, hi, d, color) =>
        face(
          out,
          'glass',
          [
            [s * (X + d), lo, z0],
            [s * (X + d), lo, z1],
            [s * (X + d), hi, z1],
            [s * (X + d), hi, z0],
          ],
          [s, 0, 0],
          color,
        );
      put(a, b, y0, y1, 0.04, slot);
      put(a + 0.5, b - 0.5, y0 + 0.25, y1 - 0.25, 0.07, glass);
      if (detail > 1)
        for (const z of [a + 2.4, a + 4.8]) put(z - 0.05, z + 0.05, y0 + 0.25, y1 - 0.25, 0.1, frame);
    }
    if (detail > 1)
      for (let y = H - 2.7; y > 0.5; y -= 2.7)
        for (const [a, b] of s < 0
          ? [
              [-Z, -5],
              [2.4, Z],
            ]
          : [
              [-Z, -2.4],
              [5, Z],
            ])
          face(
            out,
            'concrete',
            [
              [s * (X + 0.03), y - 0.03, a],
              [s * (X + 0.03), y - 0.03, b],
              [s * (X + 0.03), y + 0.03, b],
              [s * (X + 0.03), y + 0.03, a],
            ],
            [s, 0, 0],
            joint,
          );
  }
}

function roof(out, detail) {
  if (detail === 0) {
    face(
      out,
      'roof',
      [
        [-X, H, Z],
        [X, H, Z],
        [X, H, -Z],
        [-X, H, -Z],
      ],
      [0, 1, 0],
      deck,
    );
    return;
  }
  const w = 0.6;
  const y = H - 0.8;
  face(
    out,
    'roof',
    [
      [-X + w, y, Z - w],
      [X - w, y, Z - w],
      [X - w, y, -Z + w],
      [-X + w, y, -Z + w],
    ],
    [0, 1, 0],
    deck,
  );
  for (const s of [-1, 1]) {
    box(out, 'concrete', [-X, y, Math.min(s * Z, s * (Z - w))], [X, H, Math.max(s * Z, s * (Z - w))], concrete);
    box(
      out,
      'concrete',
      [Math.min(s * X, s * (X - w)), y, -Z + w],
      [Math.max(s * X, s * (X - w)), H, Z - w],
      concrete,
    );
  }
}

function build(out, detail) {
  underside(out, detail);
  sides(out, detail);
  ends(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
