/** 2022 Winnebago View: the Sprinter's rounded nose, lamps and door windows (see
 * mercedes-benz-sprinter-2019.mjs) at their real size, on the coach's cab chassis. */
import { fromBumper } from '../coachwork.mjs';
import sprinter from './mercedes-benz-sprinter-2019.mjs';

const van = { length: 5.932, height: 2.642 },
  L = 7.7724,
  H = 2.35;
// The van's tables, given in fractions of its own size, as metres back from the bumper.
const back = (z) => (0.5 - z) * van.length,
  up = (y) => y * van.height,
  profile = (points) => points.map(([z, y, ...rest]) => [back(z), up(y), ...rest]),
  stations = (list) => list.map((s) => ({ ...s, at: back(s.at) }));
const { hood, hoodSections, belt, sections, nose, windows } = sprinter.lines;

export default {
  lines: fromBumper(
    {
      hood: profile(hood),
      hoodSections: stations(hoodSections),
      belt: profile(belt),
      // The coach's cap sits on a low cab roof instead of the van's high one.
      // biome-ignore format: point tables read best a row at a time
      roof: [[1.68, 2.23], [2.0, 2.31], [2.5, 2.33]],
      sections: stations(sections),
      nose: nose.map(([y, set, ...rest]) => [up(y), set, ...rest]),
      windows: {
        ...windows,
        outline: profile(windows.outline),
        posts: windows.posts.map(([a, b, ...rest]) => [back(a), back(b), ...rest]),
      },
    },
    L,
    H,
  ),
  omit: ['lamps', 'grille'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, opening, bars, hoodLine, mat, materials: { black, light, amber, chrome } }) {
    const at = (points) => points.map(([u, y]) => [u, y / H]);
    hoodLine([[0.95, 0.5 - 0.77 / L], [0.9, 0.5 - 0.36 / L], [0.72, 0.5 - 0.14 / L], [0, 0.5 - 0.065 / L]], 0.007, black);
    const slat = mat('grille-slat', '#3a4043', 0.05, 0.8);
    opening(1, 0, at([[0, 0.71], [0.46, 0.71], [0.6, 0.82], [0.64, 1.055], [0.58, 1.09], [0, 1.105]]), { trim: slat, trimWidth: 0.01 });
    bars(1, 0, at([[0, 0.74], [0.45, 0.74], [0.58, 0.845], [0.6, 1.055], [0, 1.07]]), 4, 0.02, slat, { lift: 0.018 });
    lamp(1, 0, at([[0.66, 0.84], [0.94, 0.825], [1.1, 0.893], [1.36, 1.136], [1.2, 1.14], [0.96, 1.1], [0.69, 1.067]]), [
      [at([[0.69, 0.864], [0.92, 0.85], [1.06, 0.909], [1.24, 1.096], [0.96, 1.07], [0.71, 1.04]]), chrome],
      [at([[0.76, 0.888], [0.9, 0.882], [0.92, 1.015], [0.78, 1.004]]), light, 0.02],
      [at([[1.12, 0.983], [1.2, 1.046], [1.26, 1.11], [1.14, 1.078]]), amber, 0.02],
    ]);
  },
  interior: {
    ...sprinter.interior,
    seats: 'lounge',
    wheel: { ...sprinter.interior.wheel, rim: 'round' },
  },
};
