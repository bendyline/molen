// The flexible wing: a double-surface sail on a keel and two leading edges, the control frame
// below it, its wires, and the straps two people hang from.
import { alloy, box, cloth, rubber, sheet, tube, wheel } from './geometry.mjs';

const HALF_SPAN = 4.8;
const colors = {
  edge: '#e8571f',
  middle: '#17406f',
  sail: '#f4f1e6',
  gold: '#f0ac2c',
  under: '#e9eef0',
  seam: '#b9bcb8',
  tube: '#30353a',
  bright: '#b9c1c6',
  strap: '#20252b',
};

/** Where the leading edge is at `s` of the half span, and how deep the sail is behind it. */
const leading = (s) => [HALF_SPAN * s, 2.27 + 0.18 * s, 1.34 - 2.5 * s - 0.12 * s * s];
const chord = (s) =>
  2.66 * Math.pow(1 - s, 0.92) + 0.62 * Math.min(1, s * 1.4) * (1 - 0.35 * Math.pow(s, 6));
/** Height of the upper surface over the chord line, as a share of the chord. */
const upper = (c) =>
  c < 0.26
    ? 0.115 * Math.pow(Math.sin((Math.PI / 2) * (c / 0.26)), 0.62)
    : 0.115 * (1 - Math.pow((c - 0.26) / 0.74, 1.7));
const lower = (c) => 0.012 * Math.sin(Math.PI * c) - 0.02 * Math.sin(Math.PI * Math.min(1, c * 3));

/** A point of the sail: `s` along the half span, `c` along the chord. */
function point(side, s, c, surface) {
  const [x, y, z] = leading(s);
  const deep = chord(s);
  // The cloth twists off toward the tips, its trailing edge riding higher there.
  const twist = 0.24 * s * s * c * deep;
  return [side * x, y + surface(c) * deep + twist, z - c * deep];
}

// Panels meet at battens: each is two stations a finger apart, colored as a seam.
const battens = [0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.77, 0.88];
const stations = [0, ...battens.flatMap((s) => [s - 0.0014, s + 0.0014]), 0.95, 1];
const chords = [0, 0.012, 0.035, 0.075, 0.13, 0.19, 0.26, 0.36, 0.48, 0.6, 0.72, 0.84, 0.93, 1];

function topColor(i, j) {
  const s = (stations[i] + stations[i + 1]) / 2,
    c = (chords[j] + chords[j + 1]) / 2;
  if (c < 0.13) return colors.edge;
  if (stations[i + 1] - stations[i] < 0.01) return colors.seam;
  if (s < 0.22) return colors.middle;
  if (s < 0.33) return colors.gold;
  return s > 0.77 ? colors.edge : colors.sail;
}
function underColor(i, j) {
  const s = (stations[i] + stations[i + 1]) / 2,
    c = (chords[j] + chords[j + 1]) / 2;
  if (c < 0.075) return colors.edge;
  if (s < 0.22) return colors.middle;
  return s > 0.77 ? colors.gold : colors.under;
}

export function wing() {
  for (const side of [1, -1]) {
    const rows = (surface) => stations.map((s) => chords.map((c) => point(side, s, c, surface)));
    sheet(cloth, rows(upper), topColor, side < 0);
    sheet(cloth, rows(lower), underColor, side > 0);
    // Batten tips show at the trailing edge.
    for (const s of battens) {
      const [x, y, z] = point(side, s, 1, upper);
      tube(rubber, colors.strap, [x, y, z + 0.04], [x, y, z - 0.025], 0.009, 5);
    }
  }
  // The keel, and the nose plate over its end.
  tube(alloy, colors.tube, [0, 2.24, 1.24], [0, 2.16, -1.62], 0.024, 10);
  box(alloy, colors.bright, [0, 2.29, 1.28], [0.2, 0.03, 0.14]);
}

/** The control frame's corner on one side, where downtube, base bar and wires meet. */
const corner = (side) => [side * 0.76, 0.62, 0.56];
/** Where the downtubes meet the keel. */
const apex = [0, 2.2, 0.18];

export function frame() {
  for (const side of [1, -1]) {
    const foot = corner(side);
    tube(alloy, colors.bright, [side * 0.05, apex[1], apex[2]], foot, 0.016, 8);
    // Half the base bar, bent a little forward of the corners.
    tube(alloy, colors.tube, foot, [side * 0.5, 0.6, 0.63], 0.015, 8);
    tube(rubber, colors.strap, [side * 0.5, 0.6, 0.63], [0, 0.6, 0.63], 0.019, 8);
    wheel(rubber, colors.strap, [side * 0.82, 0.62, 0.56], 0.1, 0.045);
    tube(alloy, colors.bright, foot, [side * 0.85, 0.62, 0.56], 0.02, 8);
    // Rigging: nose, tail and the leading edge out where the crossbar meets it.
    const [x, y, z] = leading(0.55);
    for (const end of [
      [0, 2.26, 1.22],
      [0, 2.16, -1.5],
      [side * x, y - 0.02, z - 0.05],
    ])
      tube(alloy, colors.tube, foot, end, 0.0035, 3, true);
  }
}

/** The straps from the keel to each harness, and the pilot's instrument on its downtube. */
export function harness(hangs) {
  for (const [x, y, z] of hangs) {
    // Both straps start inside the keel tube, however far to the side the harness hangs.
    tube(rubber, colors.strap, [x * 0.02, 2.2, 0.02], [x, y + 0.42, z + 0.02], 0.011, 5);
    box(alloy, colors.bright, [x, y + 0.42, z + 0.02], [0.05, 0.07, 0.03]);
    for (const reach of [0.2, -0.16])
      tube(rubber, colors.strap, [x, y + 0.42, z + 0.02], [x, y + 0.12, z + reach], 0.009, 5);
  }
  box(rubber, colors.strap, [0.42, 1.34, 0.4], [0.09, 0.14, 0.03], [-0.5, 0, 0]);
  box(cloth, '#9fb7a4', [0.42, 1.352, 0.384], [0.074, 0.09, 0.012], [-0.5, 0, 0]);
}
