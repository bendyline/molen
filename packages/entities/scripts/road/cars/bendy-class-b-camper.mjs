/** Bendy Class B Camper: a snub, upright-nosed high-roof van, its lamps set high on the wing
 * corners, swollen arches and grey lower panels round a body fitted out behind the cab. */
import { fromBumper } from '../coachwork.mjs';

const L = 6.36,
  H = 2.67;
// biome-ignore format: point tables read best a row at a time
const lines = {
  // Metres back from the bumper and up from the ground.
  hood: [[0.02, 0.96], [0.1, 1.06], [0.3, 1.15], [0.6, 1.22], [0.8, 1.25]],
  hoodSections: [
    { at: 0.04, lift: [[0, 0.06], [0.45, 0.055], [0.7, 0.035], [0.88, 0.014], [1, 0]] },
    { at: 0.4, lift: [[0, 0.1], [0.45, 0.092], [0.7, 0.062], [0.88, 0.024], [1, 0]] },
    { at: 0.8, lift: [[0, 0.12], [0.45, 0.11], [0.7, 0.078], [0.88, 0.03], [1, 0]] },
  ],
  belt: [[0.8, 1.2], [1.05, 1.15], [1.3, 1.14], [2.3, 1.19, 1], [4, 1.23], [6.3, 1.25]],
  roof: [[1.5, 2.55], [2.1, 2.61], [4, 2.61], [6.1, 2.55]],
  sections: [
    { at: 0.05, knots: [[0, 0.96], [0.12, 0.99], [0.34, 1], [0.6, 0.995], [0.82, 0.965], [1, 0.9]] },
    { at: 0.95, knots: [[0, 0.96], [0.12, 0.995], [0.34, 1], [0.6, 0.995], [0.82, 0.97], [1, 0.93]] },
    { at: 2.3, knots: [[0, 0.945], [0.12, 0.97], [0.34, 0.968], [0.6, 0.98], [0.82, 0.985], [1, 0.965]] },
    { at: 4.2, knots: [[0, 0.945], [0.12, 0.97], [0.34, 0.968], [0.6, 0.98], [0.82, 0.985], [1, 0.968]] },
    { at: 5.0, knots: [[0, 0.96], [0.12, 0.995], [0.34, 1], [0.6, 0.996], [0.82, 0.985], [1, 0.968]] },
    { at: 6.3, knots: [[0, 0.96], [0.12, 0.985], [0.34, 0.985], [0.6, 0.982], [0.82, 0.978], [1, 0.965]] },
  ],
  nose: [[0.35, 0.05], [0.45, 0, 1], [0.64, 0, 1], [0.655, 0.035, 1], [0.85, 0.045], [0.96, 0.075], [1.06, 0.13]],
  windows: {
    outline: [[0.86, 1.0, 0.02], [2.26, 1.0, 0.08], [2.28, 2.0, 0.08], [1.4, 2.0, 0.1]],
    posts: [[1.18, 1.34, 0.045]],
    frame: 0.028,
    margin: 0.05,
  },
};
export default {
  lines: fromBumper(lines, L, H),
  omit: ['lamps'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, hoodLine, materials: { black, light, chrome, amber } }) {
    const at = (points) => points.map(([u, y]) => [u, y / H]),
      z = (back) => 0.5 - back / L;
    hoodLine([[0.86, z(0.76)], [0.84, z(0.3)], [0.7, z(0.12)], [0, z(0.09)]], 0.007, black);
    // Upright lamps high on the corners, a main reflector over a turn signal.
    lamp(1, 0, at([[0.66, 0.8], [0.98, 0.79], [1.22, 0.86], [1.24, 1.08], [1.0, 1.06], [0.68, 0.98]]), [
      [at([[0.7, 0.87], [0.97, 0.865], [1.16, 0.91], [1.18, 1.04], [0.99, 1.02], [0.72, 0.95]]), chrome],
      [at([[0.76, 0.885], [0.93, 0.885], [0.95, 0.99], [0.78, 0.95]]), light, 0.02],
      [at([[0.7, 0.815], [0.97, 0.808], [1.15, 0.86], [1.15, 0.89], [0.97, 0.848], [0.7, 0.852]]), amber],
    ]);
  },
  interior: {
    dashForm: 'arch',
    clusterForm: 'visor',
    seats: 'comfort',
    doorCard: 'utility',
    consoleForm: 'walk',
    wheel: { rim: 'flat', hub: 'round', spokes: 'three' },
  },
};
