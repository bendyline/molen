/**
 * The cutaway cab under box trucks and Class C motorhomes: a full-size van's nose and front doors,
 * open behind, on a truck chassis. Drawn in metres from the front bumper and the ground, so the
 * same cab stands under bodies of any length.
 */
import { fromBumper } from './coachwork.mjs';

/**
 * A car module for a vehicle `length` long whose cab builder works at `height` (its roof).
 * `face` picks the front: 'bars' a squared nose with wide lamps, 'tall' a deep upright grille
 * between stacked lamps. `roof` is the cab roof's height: a coach's cap meets it higher up.
 */
export function cutawayCab({ length, height, cabRear, face = 'bars', roof = 2.2, interior }) {
  const z = (back) => 0.5 - back / length,
    y = (up) => up / height;
  // biome-ignore format: point tables read best a row at a time
  const lines = {
    // Back from the bumper, up from the ground.
    hood: [[0.06, 1.17], [0.2, 1.23], [0.55, 1.31], [0.85, 1.37], [1.12, 1.41]],
    hoodSections: [
      { at: 0.08, lift: [[0, 0.012], [0.5, 0.012], [0.72, 0.008], [0.9, 0.004], [1, 0]] },
      { at: 0.6, lift: [[0, 0.055], [0.5, 0.052], [0.72, 0.036], [0.9, 0.024], [1, 0]] },
      { at: 1.12, lift: [[0, 0.075], [0.5, 0.068], [0.72, 0.05], [0.9, 0.03], [1, 0]] },
    ],
    belt: [[1.12, 1.41], [1.4, 1.36, 1], [cabRear, 1.36], [cabRear + 1, 1.36]],
    roof: [[1.82, roof - 0.07], [2.05, roof - 0.015], [cabRear - 0.05, roof]],
    sections: [
      { at: 0.1, knots: [[0, 0.94], [0.2, 0.97], [0.5, 1], [0.72, 1], [0.86, 0.985], [1, 0.95]] },
      { at: 0.95, knots: [[0, 0.95], [0.2, 0.98], [0.5, 1], [0.72, 1], [0.86, 0.98], [1, 0.94]] },
      { at: 1.5, knots: [[0, 0.95], [0.2, 0.985], [0.5, 1], [0.72, 1], [0.86, 0.975], [1, 0.93]] },
      { at: cabRear + 1, knots: [[0, 0.95], [0.2, 0.985], [0.5, 1], [0.72, 1], [0.86, 0.975], [1, 0.93]] },
    ],
    // Up from the ground, set back from the bumper.
    nose: [[0.4, 0.06], [0.5, 0.0, 1], [0.72, 0, 1], [0.735, 0.06, 1], [0.95, 0.065], [1.1, 0.085], [1.17, 0.11]],
    windows: {
      outline: [[1.3, 1.2], [cabRear - 0.2, 1.2], [cabRear - 0.17, 2.3], [1.88, 2.3]],
      radius: 0.05,
      frame: 0.022,
      margin: 0.05,
      trim: 'black',
      trimWidth: 0.012,
    },
  };
  return {
    lines: fromBumper(lines, length, height),
    omit: ['lamps', 'grille', 'intake', 'mirrors'],
    // biome-ignore format: point tables read best a row at a time
    dress(kit) {
      const { lamp, block, bars, line, hoodLine, sideLine, patch, materials } = kit;
      const { black, chrome, polished, light, amber } = materials;
      const at = (points) => points.map(([u, up]) => [u, y(up)]);
      // The hood's shut line runs back to the cowl inside the fender tops.
      hoodLine([[0.86, z(1.08)], [0.87, z(0.5)], [0.84, z(0.12)]], 0.007, black);
      hoodLine([[0, z(0.1)], [0.84, z(0.1)]], 0.007, black);
      // The door's pressed line under the handle.
      sideLine(0, [[z(1.34), y(1.2)], [z(cabRear - 0.06), y(1.2)]], 0.008, black, 0.002);
      if (face === 'tall') {
        // A deep upright grille of three bars; lamps stand beside it, turn signals under them.
        block(1, 0, at([[0, 0.8], [0.56, 0.8], [0.6, 1.1], [0, 1.1]]), black, 0.016);
        for (const s of [1, -1]) {
          bars(1, s, at([[0, 0.83], [0.57, 0.83], [0.59, 1.07], [0, 1.07]]), 3, 0.014, chrome, { lift: 0.03 });
          line(1, s, at([[0, 0.8], [0.56, 0.8], [0.6, 1.1], [0, 1.1]]), 0.012, polished, 0.026);
        }
        lamp(1, 0, at([[0.65, 0.88], [1.0, 0.88], [1.04, 1.09], [0.68, 1.09]]), [
          [at([[0.69, 0.905], [0.97, 0.905], [1.0, 1.065], [0.71, 1.065]]), light],
        ], { rim: chrome });
        lamp(1, 0, at([[0.65, 0.8], [1.02, 0.8], [1.02, 0.865], [0.65, 0.865]]), [
          [at([[0.67, 0.812], [1.0, 0.812], [1.0, 0.853], [0.67, 0.853]]), amber],
        ]);
      } else {
        // A wide egg-crate grille over a body-colour nose, square lamps set in chrome beside it.
        block(1, 0, at([[0, 0.84], [0.58, 0.84], [0.58, 1.09], [0, 1.09]]), black, 0.014);
        for (const s of [1, -1]) {
          bars(1, s, at([[0, 0.86], [0.57, 0.86], [0.57, 1.07], [0, 1.07]]), 4, 0.008, chrome, { lift: 0.022 });
          bars(1, s, at([[0, 0.86], [0.57, 0.86], [0.57, 1.07], [0, 1.07]]), 4, 0.006, chrome, { way: 'v', lift: 0.02 });
          line(1, s, at([[0, 0.84], [0.58, 0.84], [0.58, 1.09], [0, 1.09]]), 0.012, polished, 0.024);
        }
        lamp(1, 0, at([[0.61, 0.9], [0.95, 0.9], [0.95, 1.09], [0.61, 1.09]]), [
          [at([[0.65, 0.92], [0.91, 0.92], [0.91, 1.07], [0.65, 1.07]]), light],
        ], { rim: chrome });
        lamp(1, 0, at([[0.61, 0.84], [1.06, 0.84], [1.06, 0.885], [0.61, 0.885]]), [
          [at([[0.63, 0.848], [1.04, 0.848], [1.04, 0.877], [0.63, 0.877]]), amber],
        ]);
      }
      // The black step pad across the top of the chrome bumper.
      patch(1, 0, at([[0, 0.66], [0.92, 0.66], [0.92, 0.7], [0, 0.7]]), black, 0.034);
    },
    interior,
  };
}
