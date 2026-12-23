/** Bendy Sedan: a soft-edged saloon of its own design. A ridged hood runs down to an oval grille,
 * six side windows sit under a short arched roof, and the trunk lid falls gently to a round tail. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.177, 0.676], [0.28, 0.662], [0.37, 0.637], [0.43, 0.608], [0.47, 0.575], [0.5, 0.535]],
    hoodSections: [
      { at: 0.177, lift: [[0, 0.07], [0.3, 0.06], [0.44, 0.03], [0.78, 0.02], [1, 0]] },
      { at: 0.37, lift: [[0, 0.076], [0.24, 0.064], [0.38, 0.03], [0.78, 0.018], [1, 0]] },
      { at: 0.5, lift: [[0, 0.05], [0.2, 0.042], [0.32, 0.018], [0.76, 0.008], [1, 0]] },
    ],
    belt: [[-0.37, 0.712], [-0.2, 0.7], [0.0, 0.69], [0.177, 0.679]],
    deck: [[-0.37, 0.712], [-0.43, 0.7], [-0.47, 0.682], [-0.5, 0.655]],
    roof: [[-0.235, 0.9], [-0.17, 0.935], [-0.09, 0.957], [-0.05, 0.955], [-0.012, 0.935]],
    plan: [[-0.5, 0.8], [-0.44, 0.91], [-0.36, 0.98], [-0.26, 1], [0, 0.985], [0.18, 0.985], [0.3, 1], [0.41, 0.93], [0.5, 0.78]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.18, 0.985], [0.4, 1], [0.66, 0.99], [0.84, 0.94], [1, 0.82]] },
      { at: -0.28, knots: [[0, 0.95], [0.18, 0.985], [0.4, 0.995], [0.72, 1], [0.87, 0.95], [1, 0.87]] },
      { at: 0.0, knots: [[0, 0.93], [0.15, 0.98], [0.36, 0.975], [0.76, 1], [0.86, 0.965], [1, 0.9]] },
      { at: 0.3, knots: [[0, 0.95], [0.18, 0.985], [0.4, 0.995], [0.74, 1], [0.87, 0.95], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.93], [0.18, 0.985], [0.4, 1], [0.66, 0.985], [0.84, 0.94], [1, 0.86]] },
    ],
    nose: [[0.13, 0.06], [0.19, 0.008], [0.27, 0], [0.33, 0.004, 1], [0.355, 0.035], [0.48, 0.05], [0.55, 0.11]],
    tail: [[0.14, 0.08], [0.21, 0.01], [0.3, 0], [0.38, 0.004, 1], [0.41, 0.035], [0.55, 0.05], [0.63, 0.09], [0.68, 0.16]],
    windows: {
      outline: [[0.16, 0.6], [-0.292, 0.6, 0.04], [-0.32, 0.785, 0.06], [-0.24, 1], [0.15, 1]],
      posts: [[-0.06, -0.068, 0.085], [-0.212, -0.204, 0.055, 'body']],
      margin: 0.04,
      radius: 0.04,
      trim: 'chrome',
      trimWidth: 0.014,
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
    ellipse,
    hoodLine,
    materials: { black, light, red, reversing, amber, chrome },
  }) {
    hoodLine([[0.88, 0.19], [0.86, 0.36], [0.74, 0.445], [0.4, 0.474], [0, 0.48]], 0.006, black);
    // The oval grille: upright bars in a bright rim.
    const oval = ellipse(0, 0.44, 0.36, 0.066, 20);
    opening(1, 1, oval, { trim: chrome, trimWidth: 0.014, lift: 0.01 });
    bars(1, 1, ellipse(0, 0.44, 0.34, 0.058, 20), 13, 0.007, chrome, { way: 'v', lift: 0.018 });
    // Round-ended lamps, two level bars of light in each, an amber marker at the wing.
    lamp(
      1,
      0,
      [[0.56, 0.47], [0.6, 0.45], [1.04, 0.45], [1.24, 0.468], [1.3, 0.505], [1.22, 0.54], [1.0, 0.538], [0.6, 0.525], [0.56, 0.505]],
      [
        [[[0.61, 0.495], [1.02, 0.505], [1.17, 0.509], [1.17, 0.523], [1.02, 0.522], [0.61, 0.511]], light],
        [[[0.61, 0.464], [1.02, 0.465], [1.17, 0.473], [1.17, 0.488], [1.02, 0.482], [0.61, 0.48]], light],
        [[[1.2, 0.476], [1.26, 0.496], [1.26, 0.512], [1.2, 0.524]], amber],
      ],
      { rim: chrome },
    );
    // A slim intake and round fog lamps under a bumper with a bright blade.
    const mouth = [[0, 0.235], [0.52, 0.235], [0.58, 0.205], [0.5, 0.172], [0, 0.168]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 2, 0.008, black, { lift: 0.012 });
    patch(1, 0, ellipse(0.8, 0.215, 0.07, 0.036, 10), black, 0.006);
    patch(1, 0, ellipse(0.8, 0.215, 0.045, 0.023, 8), light, 0.011);
    line(1, 0, [[0, 0.325], [0.7, 0.325], [1.06, 0.33], [1.3, 0.33]], 0.014, chrome, 0.01);
    // Tail lamps answer the front ones: two red bars each, round-ended.
    lamp(
      -1,
      0,
      [[0.52, 0.54], [0.56, 0.52], [1.02, 0.515], [1.24, 0.53], [1.3, 0.568], [1.22, 0.605], [1.0, 0.604], [0.56, 0.596], [0.52, 0.575]],
      [
        [[[0.57, 0.565], [1.02, 0.57], [1.24, 0.572], [1.2, 0.592], [1.0, 0.59], [0.57, 0.583]], red],
        [[[0.8, 0.532], [1.02, 0.53], [1.21, 0.541], [1.23, 0.556], [1.02, 0.55], [0.8, 0.55]], red],
        [[[0.57, 0.535], [0.76, 0.532], [0.76, 0.55], [0.57, 0.551]], reversing],
      ],
      { rim: chrome },
    );
    line(-1, 0, [[0, 0.375], [0.7, 0.375], [1.06, 0.375], [1.3, 0.37]], 0.014, chrome, 0.01);
  },
  interior: {
    dashForm: 'twin',
    clusterForm: 'twin',
    seats: 'lounge',
    doorCard: 'luxury',
    consoleForm: 'tunnel',
    wheel: { rim: 'slim', hub: 'round', spokes: 'four', trim: 'metal' },
    trim: '#a38a6c',
    seatInsert: '#b39b7d',
    dash: '#3a4541',
    band: '#8a6a45',
  },
};
