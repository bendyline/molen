/** 2017 BMW i3: a tall short-nosed electric car, white panels under one black sweep of hood, roof
 * and tailgate, a window line that dips at the rear doors, narrow tall wheels. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.302, 0.672], [0.36, 0.652], [0.41, 0.618], [0.45, 0.576], [0.48, 0.532], [0.5, 0.485]],
    hoodSections: [
      { at: 0.302, lift: [[0, 0.115], [0.4, 0.108], [0.66, 0.08], [0.84, 0.03], [1, 0]] },
      { at: 0.4, lift: [[0, 0.09], [0.38, 0.082], [0.64, 0.056], [0.84, 0.02], [1, 0]] },
      { at: 0.5, lift: [[0, 0.05], [0.36, 0.044], [0.6, 0.026], [0.84, 0.008], [1, 0]] },
    ],
    belt: [[-0.475, 0.735], [-0.38, 0.728], [-0.29, 0.716, 1], [-0.21, 0.64, 1], [-0.085, 0.626, 1], [-0.052, 0.668, 1], [0.12, 0.667], [0.302, 0.668]],
    deckSections: [{ at: -0.5, lift: [[0, 0], [1, 0]] }, { at: -0.46, lift: [[0, 0], [1, 0]] }],
    roof: [[-0.433, 0.888], [-0.3, 0.93], [-0.1, 0.952], [0.04, 0.95], [0.122, 0.922]],
    plan: [[-0.5, 0.86], [-0.42, 0.97], [-0.3, 1], [-0.1, 0.965], [0.15, 0.96], [0.33, 1], [0.42, 0.93], [0.47, 0.84], [0.5, 0.75]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.18, 0.985], [0.4, 1], [0.66, 0.985], [0.84, 0.93], [1, 0.85]] },
      { at: -0.3, knots: [[0, 0.95], [0.18, 0.985], [0.42, 1], [0.7, 0.99], [0.86, 0.95], [1, 0.88]] },
      { at: -0.05, knots: [[0, 0.93], [0.12, 0.985], [0.3, 0.98], [0.72, 1], [0.87, 0.96], [1, 0.89]] },
      { at: 0.32, knots: [[0, 0.95], [0.18, 0.985], [0.42, 1], [0.7, 0.99], [0.86, 0.95], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.93], [0.18, 0.985], [0.4, 1], [0.64, 0.99], [0.84, 0.95], [1, 0.88]] },
    ],
    nose: [[0.16, 0.08], [0.2, 0.02], [0.28, 0], [0.4, 0.016], [0.47, 0.03], [0.52, 0.08]],
    tail: [[0.17, 0.1], [0.23, 0.01], [0.33, 0], [0.4, 0.008, 1], [0.44, 0.05], [0.58, 0.06], [0.73, 0.12]],
    windows: {
      outline: [[0.29, 0.6], [-0.4, 0.6, 0.03], [-0.36, 0.86, 0.03], [-0.29, 1], [0.26, 1]],
      posts: [[-0.056, -0.068, 0.06], [-0.218, -0.202, 0.06]],
      margin: 0.03,
      radius: 0.02,
      quarter: 'black',
      header: 'black',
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
    glassLine,
    sideLine,
    lacquer,
    materials: { black, light, red, reversing, amber, chrome, paint },
  }) {
    const blue = lacquer('accent-trim', '#1c69d4');
    // A body-colour bow over the side glass, thinning toward the tail.
    glassLine(0, [[0.24, 0.75], [0.17, 0.85], [0.1, 0.915], [0.0, 0.935], [-0.15, 0.932], [-0.3, 0.905], [-0.38, 0.88]], 0.028, paint, 0.012);
    // The black hood panel folds down over the nose to a lamp band.
    patch(1, 0, [[0, 0.48], [0.62, 0.48], [0.62, 0.542], [0, 0.562]], black, 0.006);
    lamp(
      1,
      0,
      [[0.56, 0.462], [1.0, 0.448], [1.26, 0.49], [1.36, 0.575], [1.0, 0.55], [0.58, 0.538]],
      [
        [[[0.62, 0.506], [1.0, 0.516], [1.28, 0.546], [1.24, 0.528], [1.0, 0.5], [0.62, 0.49]], light],
        [[[0.72, 0.464], [0.82, 0.461], [0.83, 0.487], [0.73, 0.488]], chrome],
        [[[0.88, 0.459], [0.98, 0.457], [1.0, 0.488], [0.89, 0.488]], chrome],
        [[[1.08, 0.472], [1.22, 0.497], [1.1, 0.49]], amber],
      ],
    );
    // One plain closed panel stands in for the grille, with a thin blue edge.
    const panel = [[0, 0.522], [0.34, 0.518], [0.42, 0.49], [0.36, 0.45], [0, 0.448]];
    opening(1, 0, panel, { lift: 0.014 });
    line(1, 0, panel, 0.008, blue, 0.02);
    // Lower intake with an upright slot at each corner, a blue chin line below.
    opening(1, 0, [[0, 0.275], [0.6, 0.275], [0.66, 0.215], [0, 0.205]]);
    bars(1, 0, [[0, 0.275], [0.6, 0.275], [0.66, 0.215], [0, 0.205]], 2, 0.008, black, { lift: 0.013 });
    patch(1, 0, [[0.78, 0.21], [1.02, 0.225], [1.12, 0.36], [1.0, 0.375], [0.78, 0.35]], black, 0.006);
    patch(1, 0, [[0.82, 0.318], [1.0, 0.336], [1.0, 0.352], [0.82, 0.334]], light, 0.011);
    line(1, 0, [[0, 0.188], [0.7, 0.19], [1.0, 0.21]], 0.012, blue, 0.012);
    // The tailgate is one black panel from the glass to the bumper, two red bars in each corner.
    patch(-1, 0, [[0, 0.41], [0.8, 0.41], [0.88, 0.47], [0.94, 0.6], [0.92, 0.73], [0.6, 0.752], [0, 0.768]], black, 0.006);
    for (const bar of [
      [[0.56, 0.616], [0.9, 0.62], [0.9, 0.638], [0.56, 0.634]],
      [[0.62, 0.542], [0.87, 0.545], [0.89, 0.565], [0.62, 0.562]],
    ])
      patch(-1, 0, bar, red, 0.013);
    // Bumper lamps and the dark undertray.
    patch(-1, 0, [[0.62, 0.325], [0.84, 0.325], [0.84, 0.355], [0.62, 0.355]], red, 0.009);
    patch(-1, 0, [[0.42, 0.325], [0.58, 0.325], [0.58, 0.355], [0.42, 0.355]], reversing, 0.009);
    patch(-1, 0, [[0, 0.17], [1.0, 0.17], [1.1, 0.2], [0.94, 0.255], [0, 0.255]], black, 0.006);
    // The blue sill line.
    sideLine(0, [[0.12, 0.222], [-0.18, 0.222]], 0.012, blue, 0.012);
  },
  interior: {
    dashForm: 'shelf',
    seats: 'shell',
    rearSeats: 'split',
    doorCard: 'minimal',
    consoleForm: 'walk',
    wheel: { hub: 'round', spokes: 'two', trim: 'metal' },
    trim: '#b6b0a4',
    seatInsert: '#a49d90',
  },
};
