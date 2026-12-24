/** Bendy Station Wagon: a long-roofed estate of its own design. A level hood ends in an upright
 * nose with one light bar, a bright line runs the window sill and turns up a leaning rear pillar,
 * and the tailgate stands nearly straight. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.2, 0.672], [0.3, 0.664], [0.39, 0.646], [0.445, 0.622], [0.48, 0.592], [0.5, 0.558]],
    hoodSections: [
      { at: 0.2, lift: [[0, 0.036], [0.52, 0.03], [0.7, 0.016], [0.86, 0.02], [1, 0]] },
      { at: 0.39, lift: [[0, 0.036], [0.5, 0.03], [0.68, 0.012], [0.86, 0.018], [1, 0]] },
      { at: 0.5, lift: [[0, 0.022], [0.48, 0.018], [0.66, 0.008], [0.86, 0.008], [1, 0]] },
    ],
    belt: [[-0.466, 0.694], [-0.3, 0.688], [0.0, 0.678], [0.2, 0.67]],
    roof: [[-0.41, 0.908], [-0.28, 0.936], [-0.12, 0.953], [-0.02, 0.95], [0.035, 0.93]],
    plan: [[-0.5, 0.88], [-0.43, 0.97], [-0.3, 1], [0, 0.99], [0.18, 0.99], [0.31, 1], [0.41, 0.95], [0.46, 0.88], [0.5, 0.79]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.18, 0.99], [0.42, 1], [0.72, 0.985], [0.84, 0.96], [1, 0.86]] },
      { at: -0.29, knots: [[0, 0.95], [0.18, 0.985], [0.42, 0.985], [0.76, 1], [0.86, 0.965], [1, 0.885]] },
      { at: -0.04, knots: [[0, 0.93], [0.14, 0.985], [0.3, 0.96], [0.77, 0.995], [0.86, 0.96], [1, 0.9]] },
      { at: 0.31, knots: [[0, 0.95], [0.18, 0.985], [0.42, 0.985], [0.77, 1], [0.87, 0.96], [1, 0.895]] },
      { at: 0.5, knots: [[0, 0.94], [0.18, 0.99], [0.42, 1], [0.72, 0.985], [0.85, 0.96], [1, 0.9]] },
    ],
    nose: [[0.13, 0.05], [0.19, 0, 1], [0.34, 0.008], [0.47, 0.012, 1], [0.49, 0.045], [0.56, 0.07]],
    tail: [[0.14, 0.08], [0.2, 0.004, 1], [0.38, 0, 1], [0.4, 0.045], [0.6, 0.05], [0.69, 0.1]],
    windows: {
      outline: [[0.175, 0.6], [-0.4, 0.6, 0.03], [-0.372, 1, 0.03], [0.18, 1]],
      posts: [[-0.055, -0.064, 0.09], [-0.232, -0.214, 0.09]],
      margin: 0.04,
      radius: 0.025,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    lamp,
    line,
    patch,
    opening,
    bars,
    hoodLine,
    glassLine,
    sideBlock,
    mat,
    materials: { black, light, red, reversing, amber, chrome },
  }) {
    hoodLine([[0.93, 0.21], [0.91, 0.38], [0.85, 0.445], [0.6, 0.478], [0, 0.486]], 0.006, black);
    // The sill line runs back from the mirror and turns up the rear pillar to the roof.
    glassLine(0, [[0.18, 0.676], [0.0, 0.684], [-0.2, 0.691], [-0.408, 0.697]], 0.02, chrome, 0.01);
    glassLine(0, [[-0.408, 0.695], [-0.392, 0.8], [-0.377, 0.9]], 0.022, chrome, 0.01);
    // One dark strip right across the nose carries a thin light bar and a lamp at each end.
    patch(1, 0, [[0, 0.475], [1.0, 0.475], [1.0, 0.538], [0, 0.538]], black, 0.006);
    line(1, 0, [[0, 0.522], [0.7, 0.522]], 0.01, light, 0.012);
    lamp(
      1,
      0,
      [[0.62, 0.466], [1.0, 0.466], [1.34, 0.49], [1.34, 0.55], [1.0, 0.546], [0.62, 0.54]],
      [
        [[[0.62, 0.516], [1.0, 0.518], [1.3, 0.524], [1.3, 0.536], [1.0, 0.529], [0.62, 0.527]], light],
        [[[0.7, 0.476], [0.8, 0.476], [0.8, 0.505], [0.7, 0.505]], chrome],
        [[[0.86, 0.476], [0.96, 0.476], [0.96, 0.506], [0.86, 0.506]], chrome],
        [[[1.08, 0.484], [1.3, 0.499], [1.3, 0.512], [1.08, 0.505]], amber],
      ],
    );
    const greyTrim = mat('textured-trim', '#50575b', 0.04, 0.85);
    // A low, wide mouth of level bars above a bright lip.
    const mouth = [[0, 0.345], [0.62, 0.34], [0.72, 0.205], [0, 0.195]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 5, 0.009, greyTrim, { lift: 0.014 });
    line(1, 0, [[0, 0.172], [0.76, 0.176], [1.05, 0.2]], 0.014, chrome, 0.012);
    // The tail mirrors the nose: a dark strip, a red bar, and a lamp round each corner.
    patch(-1, 0, [[0, 0.545], [1.0, 0.545], [1.0, 0.62], [0, 0.62]], black, 0.006);
    line(-1, 0, [[0, 0.598], [0.66, 0.598]], 0.016, red, 0.012);
    lamp(
      -1,
      0,
      [[0.64, 0.535], [1.0, 0.535], [1.28, 0.55], [1.28, 0.63], [1.0, 0.632], [0.64, 0.628]],
      [
        [[[0.64, 0.59], [1.0, 0.59], [1.24, 0.594], [1.24, 0.617], [1.0, 0.618], [0.64, 0.606]], red],
        [[[0.88, 0.548], [1.0, 0.548], [1.24, 0.56], [1.24, 0.578], [1.0, 0.572], [0.88, 0.572]], red],
        [[[0.69, 0.55], [0.84, 0.55], [0.84, 0.574], [0.69, 0.574]], reversing],
      ],
    );
    line(-1, 0, [[0, 0.2], [0.8, 0.2], [1.06, 0.215]], 0.014, chrome, 0.012);
    // A slim bright strip along the foot of the doors.
    sideBlock(0, [[0.2, 0.2], [0.2, 0.214], [-0.21, 0.214], [-0.21, 0.2]], chrome, 0.01);
  },
  interior: {
    dashForm: 'shelf',
    clusterForm: 'blade',
    seats: 'lounge',
    rearSeats: 'split',
    doorCard: 'luxury',
    consoleForm: 'bridge',
    wheel: { rim: 'flat', hub: 'small', spokes: 'two', trim: 'metal' },
    trim: '#b08e64',
    seatInsert: '#c1a27a',
    dash: '#4b443c',
    band: '#7a5a3a',
  },
};
