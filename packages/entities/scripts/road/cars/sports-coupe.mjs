/** Bendy Sports Coupe: a house design. A channelled hood runs down to a dark recessed brow with
 * two light blades at each corner, one arc carries a black roof to a cut-off tail, and a level
 * light bar sits in a recess under the lid. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.187, 0.678], [0.28, 0.674], [0.36, 0.645], [0.43, 0.59], [0.5, 0.505]],
    hoodSections: [
      { at: 0.187, lift: [[0, 0.03], [0.26, 0.03], [0.34, 0.045], [0.7, 0.014], [1, 0]] },
      { at: 0.35, lift: [[0, 0.008], [0.26, 0.008], [0.36, 0.032], [0.7, 0.012], [1, 0]] },
      { at: 0.5, lift: [[0, 0.006], [0.26, 0.006], [0.4, 0.016], [0.7, 0.006], [1, 0]] },
    ],
    belt: [[-0.36, 0.742], [-0.24, 0.748], [-0.1, 0.722], [0.05, 0.695], [0.187, 0.678]],
    deck: [[-0.36, 0.742], [-0.44, 0.716], [-0.5, 0.722]],
    deckSections: [
      { at: -0.36, lift: [[0, 0.03], [0.4, 0.028], [0.6, 0.024], [0.84, 0.008], [1, 0]] },
      { at: -0.5, lift: [[0, 0.02], [0.4, 0.018], [0.6, 0.014], [0.84, 0.006], [1, 0]] },
    ],
    roof: [[-0.195, 0.86], [-0.12, 0.908], [-0.04, 0.932], [0, 0.928], [0.03, 0.905]],
    plan: [
      [-0.5, 0.91], [-0.4, 0.98], [-0.28, 1], [-0.12, 0.955], [0.06, 0.94],
      [0.2, 0.955], [0.32, 0.985], [0.43, 0.945], [0.5, 0.88],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.14, 0.975], [0.34, 0.995], [0.6, 1], [0.82, 0.985], [0.92, 0.94], [1, 0.87]] },
      { at: -0.29, knots: [[0, 0.95], [0.12, 0.985], [0.32, 1], [0.6, 1], [0.84, 0.995], [0.93, 0.94], [1, 0.8]] },
      { at: -0.1, knots: [[0, 0.95], [0.14, 0.99], [0.36, 0.94], [0.58, 0.955], [0.79, 1], [0.91, 0.955], [1, 0.86]] },
      { at: 0.12, knots: [[0, 0.94], [0.1, 0.985], [0.24, 0.94], [0.52, 0.955], [0.74, 1], [0.9, 0.96], [1, 0.89]] },
      { at: 0.32, knots: [[0, 0.95], [0.12, 0.985], [0.32, 1], [0.56, 1], [0.76, 0.99], [0.9, 0.95], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.94], [0.14, 0.98], [0.34, 1], [0.58, 1], [0.8, 0.99], [0.92, 0.96], [1, 0.92]] },
    ],
    nose: [[0.1, 0.12], [0.16, 0.02, 1], [0.34, 0, 1], [0.365, 0.045, 1], [0.46, 0.065, 1], [0.48, 0.04, 1], [0.51, 0.08]],
    tail: [[0.12, 0.12], [0.2, 0.1], [0.27, 0.03, 1], [0.52, 0, 1], [0.545, 0.05, 1], [0.66, 0.06, 1], [0.69, 0.025, 1], [0.72, 0.02]],
    windows: {
      outline: [[0.17, 0.6], [-0.245, 0.6], [-0.272, 0.79, 0.015], [-0.262, 0.815, 0.015], [-0.19, 0.872, 0.2], [-0.09, 1], [0.12, 1]],
      posts: [[-0.088, -0.108, 0.026]],
      trim: 'black',
      trimWidth: 0.012,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    patch, block, line, opening, bars, sideLine, sidePatch, hoodLine,
    materials: { black, red, light, reversing, darkAlloy, amber },
  }) {
    hoodLine([[0.88, 0.19], [0.86, 0.36], [0.82, 0.46], [0, 0.485]], 0.006, black);
    // The brow: a dark recess from corner to corner with two light blades at each end.
    patch(1, 0, [[0, 0.372], [1.0, 0.376], [1.22, 0.41], [1.2, 0.45], [1.0, 0.456], [0, 0.456]], black, 0.006);
    for (const y of [0.396, 0.436]) line(1, 0, [[0.58, y - 0.004], [1.0, y], [1.17, y + 0.004]], 0.016, light, 0.014);
    line(1, 0, [[0, 0.416], [0.5, 0.416]], 0.01, darkAlloy, 0.014);
    // One wide lower mouth, upright turning vanes at its ends.
    const mouth = [[0, 0.29], [0.7, 0.29], [0.62, 0.17], [0, 0.17]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 3, 0.01, darkAlloy);
    opening(1, 0, [[0.84, 0.17], [0.96, 0.17], [1.04, 0.3], [0.92, 0.3]]);
    patch(1, 0, [[0, 0.108], [1.1, 0.108], [1.08, 0.142], [0, 0.142]], black, 0.018);
    // A blade of air led out behind the front wheel, picked up again ahead of the rear one.
    sidePatch(0, [[0.212, 0.52], [0.155, 0.505], [0.15, 0.475], [0.2, 0.41], [0.208, 0.43]], black, 0.005);
    sideLine(0, [[0.208, 0.5], [0.158, 0.49]], 0.012, darkAlloy, 0.012);
    sidePatch(0, [[-0.165, 0.5], [-0.2, 0.545], [-0.205, 0.48], [-0.192, 0.36], [-0.182, 0.36]], black, 0.005);
    sideLine(0, [[0.21, 0.15], [-0.18, 0.15]], 0.045, black, 0.006);
    sidePatch(0, [[0.44, 0.33], [0.41, 0.335], [0.41, 0.352], [0.438, 0.348]], amber, 0.006);
    // The tail recess: a full-width red bar, brighter blocks at its ends.
    patch(-1, 0, [[0, 0.558], [1.0, 0.558], [1.26, 0.585], [1.3, 0.64], [1.0, 0.655], [0, 0.655]], black, 0.005);
    line(-1, 0, [[0, 0.607], [1.0, 0.607], [1.26, 0.617]], 0.018, red, 0.014);
    block(-1, 0, [[0.62, 0.572], [1.0, 0.572], [1.2, 0.592], [1.22, 0.632], [1.0, 0.643], [0.68, 0.643]], red, 0.014, -0.002, black);
    line(-1, 0, [[0.68, 0.592], [0.94, 0.592]], 0.012, reversing, 0.02);
    // Diffuser with upright fins.
    patch(-1, 0, [[0, 0.12], [0.96, 0.13], [0.9, 0.28], [0, 0.28]], black, 0.006);
    for (const u of [0.14, 0.32, 0.5]) line(-1, 0, [[u, 0.13], [u, 0.27]], 0.014, darkAlloy, 0.02);
  },
  interior: {
    trim: '#5a4a42',
    wheel: { rim: 'square', hub: 'small', spokes: 'two', trim: 'accent' },
    dashForm: 'wave',
    clusterForm: 'blade',
    seats: 'sport',
    doorCard: 'minimal',
    consoleForm: 'bridge',
  },
};
