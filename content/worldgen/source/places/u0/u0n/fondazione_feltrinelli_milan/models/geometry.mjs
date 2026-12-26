/**
 * Feltrinelli Porta Volta, Milan. Two long gabled buildings of pale concrete and glass on one line,
 * parted by a narrow oblique passage. Every frame, both ends and the passage follow the same skew:
 * a frame stands on x = c + SKEW * z. +X runs along Viale Pasubio to the east-southeast, +Z faces
 * the open square.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'glass and drawn screens',
    roughness: 0.24,
    metallic: 0.05,
  },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  awning: { slot: 'trim', graph: 'fabric_canvas', roughness: 0.9, metallic: 0 },
};
const pale = rgb('c8c1b2'),
  shade = rgb('b4ad9f'),
  wallTone = rgb('beb6a6'),
  dark = rgb('33373a'),
  cloth = rgb('55534f'),
  endGlass = ['4c6880', '46617a', '547189'].map(rgb),
  bays = ['5c6d79', '4d5c67', '67645e', '5c5852', '71828c', '504d49'].map(rgb);
const SKEW = 1.096,
  HALF = 7.85,
  EAVES = 16,
  RIDGE = 32,
  LEVELS = [0, 4.6, 8.4, 12.2, 16, 20, 24, 28];
/** Glass line of the section at height y, as a distance from the axis. */
const reach = (y) => (y <= EAVES ? HALF : (HALF * (RIDGE - y)) / (RIDGE - EAVES));
/** Point of the frame with ridge position c, d metres from the axis. */
const at = (c, d, y, shift = 0) => [c + SKEW * d + shift, y, d];

function sides(out, c0, count, step, detail) {
  // The farthest level draws every third frame, a little wider, and folds the shade of the deep
  // grid into the glass.
  const share = detail ? 1 : 0.8;
  const mean = [0, 1, 2].map((k) => (share * bays.reduce((s, b) => s + b[k], 0)) / bays.length);
  for (const s of [1, -1]) {
    const quad = (slot, a, b, c, d, color) =>
      s > 0 ? quad4(out, slot, a, b, c, d, color) : quad4(out, slot, b, a, d, c, color);
    const c1 = c0 + count * step;
    const inner = 0.35;
    // Glass or drawn screens in every bay.
    for (let l = 0; l < LEVELS.length; l++) {
      const y0 = l ? LEVELS[l] : -2,
        y1 = LEVELS[l + 1] ?? RIDGE - 0.3,
        d0 = s * Math.max(0, reach(y0) - inner),
        d1 = s * Math.max(0, reach(y1) - inner);
      const cells = detail === 2 ? count : 1;
      for (let i = 0; i < cells; i++) {
        const a = c0 + ((c1 - c0) * i) / cells,
          b = c0 + ((c1 - c0) * (i + 1)) / cells;
        const color =
          detail < 2
            ? mean
            : l
              ? bays[(i * 5 + l * 3 + ((i * l) % 7)) % 6]
              : bays[i % 3 === 0 ? 4 : 1];
        quad('glass', at(a, d0, y0), at(b, d0, y0), at(b, d1, y1), at(a, d1, y1), color);
      }
    }
    // Floor edges: thin slabs that stand out farther on the slope.
    for (let l = 1; l < LEVELS.length; l++) {
      const y = LEVELS[l],
        out0 = reach(y) + (y > EAVES ? 1.6 : y === EAVES ? 1.2 : 0.9),
        back = Math.max(0, reach(y + 0.2) - 0.5),
        o = s * out0,
        b = s * back;
      const e0 = c0 - 0.15,
        e1 = c1 + 0.15;
      quad(
        'concrete',
        at(e0, o, y - 0.2),
        at(e1, o, y - 0.2),
        at(e1, o, y + 0.2),
        at(e0, o, y + 0.2),
        pale,
      );
      quad(
        'concrete',
        at(e0, o, y + 0.2),
        at(e1, o, y + 0.2),
        at(e1, b, y + 0.2),
        at(e0, b, y + 0.2),
        pale,
      );
      if (detail)
        quad(
          'concrete',
          at(e0, b, y - 0.2),
          at(e1, b, y - 0.2),
          at(e1, o, y - 0.2),
          at(e0, o, y - 0.2),
          shade,
        );
      if (detail)
        for (const [c, f] of [
          [e1, 1],
          [e0, -1],
        ]) {
          const p = [at(c, o, y - 0.2), at(c, b, y - 0.2), at(c, b, y + 0.2), at(c, o, y + 0.2)];
          quad4(out, 'concrete', ...(f * s > 0 ? p : [p[1], p[0], p[3], p[2]]), pale);
        }
    }
    // Oblique concrete frames: piers below, leaning blades above that pass the ridge.
    const every = 3 - detail;
    const t = [0.42, 0.32, 0.2][detail],
      depth = 0.42,
      lean = 0.75;
    for (let k = 0; k < count + every; k += every) {
      const c = c0 + Math.min(k, count) * step;
      const outer = [
        [s * (HALF + depth), -2],
        [s * (HALF + depth), EAVES],
        [0, RIDGE + lean],
      ];
      const back = [
        [s * (HALF - inner), -2],
        [s * (HALF - inner), EAVES],
        [0, RIDGE - 0.8],
      ];
      for (let k = 0; k < 2; k++) {
        const [a, b] = [outer[k], outer[k + 1]],
          [e, f] = [back[k], back[k + 1]];
        const P = ([d, y], shift) => at(c, d, y, shift);
        quad('concrete', P(a, -t), P(a, t), P(b, t), P(b, -t), k ? pale : wallTone);
        quad('concrete', P(e, -t), P(a, -t), P(b, -t), P(f, -t), shade);
        quad('concrete', P(a, t), P(e, t), P(f, t), P(b, t), shade);
      }
    }
  }
}

/** End wall in the skew plane; `f` is +1 for the end toward +X. */
function end(out, c, f, glazed, detail) {
  const P = (d, y, push) => at(c, d, y, f * push);
  const face = (slot, pts, push, color) =>
    fan(
      out,
      slot,
      (f > 0 ? [...pts].reverse() : pts).map(([d, y]) => P(d, y, push)),
      color,
    );
  const outline = [
    [-HALF, -2],
    [HALF, -2],
    [HALF, EAVES],
    [0, RIDGE],
    [-HALF, EAVES],
  ];
  if (!glazed) {
    face('concrete', outline, 0.25, wallTone);
    if (detail === 2)
      for (const y of LEVELS.slice(1)) {
        const r = reach(y);
        face(
          'frame',
          [
            [-r, y - 0.03],
            [r, y - 0.03],
            [r, y + 0.03],
            [-r, y + 0.03],
          ],
          0.29,
          rgb('9d968a'),
        );
      }
  } else {
    for (let l = 0; l < LEVELS.length; l++) {
      const y0 = l ? LEVELS[l] : -2,
        y1 = LEVELS[l + 1] ?? RIDGE,
        r0 = reach(y0),
        r1 = reach(y1);
      const pts = [
        [-r0, y0],
        [r0, y0],
        [r1, y1],
        [-r1, y1],
      ];
      face('glass', r1 < 0.01 ? pts.slice(0, 3) : pts, 0.1, endGlass[l % 3]);
      if (l) {
        const s0 = reach(y0 - 0.25),
          s1 = reach(y0 + 0.25);
        face(
          'concrete',
          [
            [-s0, y0 - 0.25],
            [s0, y0 - 0.25],
            [s1, y0 + 0.25],
            [-s1, y0 + 0.25],
          ],
          0.3,
          pale,
        );
      }
      if (detail === 2)
        for (let m = -3; m <= 3; m++) {
          const d = m * 2.05,
            top = Math.min(
              y1,
              Math.abs(d) < 0.01 ? RIDGE : RIDGE - ((RIDGE - EAVES) * Math.abs(d)) / HALF,
            );
          if (top <= y0 + 0.5) continue;
          face(
            'frame',
            [
              [d - 0.05, y0],
              [d + 0.05, y0],
              [d + 0.05, top],
              [d - 0.05, top],
            ],
            0.16,
            dark,
          );
        }
    }
    // Concrete edge that frames the gable.
    for (const s of [1, -1]) {
      const w = 0.55;
      const strips = [
        [
          [s * HALF, -2],
          [s * HALF, EAVES],
          [s * (HALF - w), EAVES - 0.2],
          [s * (HALF - w), -2],
        ],
        [
          [s * HALF, EAVES],
          [0, RIDGE],
          [0, RIDGE - 1.25],
          [s * (HALF - w), EAVES - 0.2],
        ],
      ];
      for (const q of strips) face('concrete', s > 0 ? q : [...q].reverse(), 0.34, pale);
    }
    if (detail === 2) {
      // Entrance doors, toward Viale Pasubio.
      face(
        'frame',
        [
          [-5.5, 0],
          [-2.7, 0],
          [-2.7, 3],
          [-5.5, 3],
        ],
        0.24,
        dark,
      );
      for (const d of [-4.78, -3.42])
        face(
          'glass',
          [
            [d - 0.58, 0.12],
            [d + 0.58, 0.12],
            [d + 0.58, 2.85],
            [d - 0.58, 2.85],
          ],
          0.3,
          endGlass[2],
        );
    }
  }
}

function awnings(out, c0, count, step) {
  // Shop blinds above the ground floor on the square side.
  for (let i = 1; i + 3 < count; i += 4) {
    const a = c0 + i * step + 0.2,
      b = c0 + (i + 3) * step - 0.2,
      d0 = HALF + 0.5,
      d1 = HALF + 2.4;
    const q = [at(a, d1, 3.55), at(b, d1, 3.55), at(b, d0, 4.3), at(a, d0, 4.3)];
    quad4(out, 'awning', ...q, cloth);
    quad4(out, 'awning', q[3], q[2], q[1], q[0], cloth);
  }
}

function building(out, c0, c1, count, glassEnd, detail) {
  const step = (c1 - c0) / count;
  sides(out, c0, count, step, detail);
  end(out, c1, 1, glassEnd > 0, detail);
  end(out, c0, -1, glassEnd < 0, detail);
  if (detail === 2) awnings(out, c0, count, step);
}
function build(out, detail) {
  building(out, 36.65, 93.85, 22, 1, detail);
  building(out, -93.75, 31.25, 48, -1, detail);
}
export const buildModel = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
