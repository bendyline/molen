/** 2025 Jeep Grand Cherokee: a long level hood over an upright, slightly overhung nose, squared
 * arches, a straight low window line and a painted rear pillar leaning in under a flat roof. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.26, 0.658], [0.36, 0.65], [0.44, 0.634], [0.48, 0.618], [0.5, 0.598]],
    hoodSections: [
      { at: 0.26, lift: [[0, 0.05], [0.4, 0.046], [0.56, 0.026], [0.86, 0.022], [1, 0]] },
      { at: 0.42, lift: [[0, 0.05], [0.42, 0.046], [0.56, 0.022], [0.88, 0.02], [1, 0]] },
      { at: 0.5, lift: [[0, 0.026], [0.42, 0.024], [0.56, 0.014], [0.88, 0.008], [1, 0]] },
    ],
    belt: [[-0.476, 0.686], [-0.36, 0.678], [-0.1, 0.664], [0.26, 0.655]],
    deck: [[-0.5, 0.672], [-0.476, 0.686]],
    roof: [[-0.388, 0.94], [-0.25, 0.963], [-0.08, 0.974], [0.03, 0.968], [0.08, 0.942]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.1, 0.985], [0.36, 1], [0.6, 0.995], [0.82, 0.985], [0.93, 0.95], [1, 0.91]] },
      { at: -0.32, knots: [[0, 0.95], [0.1, 0.985], [0.36, 1], [0.6, 1], [0.84, 1], [0.93, 0.96], [1, 0.92]] },
      { at: -0.14, knots: [[0, 0.94], [0.1, 0.985], [0.28, 0.965], [0.6, 0.98], [0.85, 1], [0.93, 0.965], [1, 0.93]] },
      { at: 0.1, knots: [[0, 0.94], [0.1, 0.985], [0.28, 0.965], [0.6, 0.982], [0.85, 1], [0.93, 0.965], [1, 0.93]] },
      { at: 0.32, knots: [[0, 0.95], [0.1, 0.985], [0.36, 1], [0.6, 1], [0.85, 1], [0.94, 0.965], [1, 0.92]] },
      { at: 0.5, knots: [[0, 0.94], [0.1, 0.98], [0.36, 1], [0.6, 1], [0.84, 0.995], [0.94, 0.965], [1, 0.925]] },
    ],
    nose: [[0.17, 0.14], [0.23, 0.05], [0.3, 0.02], [0.42, 0.018, 1], [0.44, 0.05, 1], [0.5, 0.045], [0.585, 0.02], [0.62, 0.05]],
    tail: [[0.17, 0.12], [0.24, 0.02], [0.345, 0, 1], [0.365, 0.045, 1], [0.55, 0.06], [0.64, 0.06], [0.69, 0.06]],
    windows: {
      outline: [[0.235, 0.6, 0], [-0.415, 0.687, 0], [-0.35, 0.93, 0.05], [0.22, 1]],
      posts: [[-0.033, -0.042, 0.11], [-0.243, -0.25, 0.05]],
      frame: 0.024,
      radius: 0.04,
      margin: 0.05,
      trim: 'chrome',
      trimEdge: 'upper',
      trimWidth: 0.018,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, opening, bars, line, patch, hoodLine, materials: { black, light, red, reversing, amber, chrome, polished } }) {
    hoodLine([[0.88, 0.27], [0.885, 0.42], [0.86, 0.478], [0, 0.487]], 0.007, black);
    // One wide, shallow opening between the lamps, crossed by level bars.
    const mouth = [[0, 0.518], [0.58, 0.518], [0.6, 0.592], [0, 0.592]];
    opening(1, 0, mouth, { floor: black, lift: 0.006 });
    bars(1, 0, mouth, 3, 0.008, polished, { lift: 0.016 });
    line(1, 0, [[0, 0.597], [0.6, 0.597]], 0.01, polished, 0.018);
    // Slim lamps level with the opening, wrapping round the wings.
    lamp(1, 0, [[0.62, 0.532], [0.98, 0.532], [1.2, 0.55], [1.26, 0.59], [0.98, 0.592], [0.62, 0.592]], [
      [[[0.66, 0.578], [0.98, 0.578], [1.2, 0.579], [1.2, 0.587], [0.98, 0.587], [0.66, 0.587]], light],
      [[[0.7, 0.542], [0.8, 0.542], [0.8, 0.568], [0.7, 0.568]], chrome],
      [[[0.84, 0.542], [0.94, 0.542], [0.94, 0.568], [0.84, 0.568]], chrome],
      [[[1.08, 0.546], [1.18, 0.553], [1.2, 0.57], [1.08, 0.568]], amber],
    ]);
    // The deep lower intake, with a barred duct in each corner of the bumper.
    const intake = [[0, 0.315], [0.6, 0.315], [0.64, 0.42], [0, 0.42]],
      duct = [[0.72, 0.335], [0.93, 0.35], [1.0, 0.41], [0.76, 0.41]];
    opening(1, 0, intake);
    bars(1, 0, intake, 5, 0.007, chrome, { lift: 0.01 });
    opening(1, 0, duct);
    bars(1, 0, duct, 3, 0.006, chrome, { lift: 0.01 });
    // Slim lamps across the shoulders of the tail, joined by a black band.
    patch(-1, 0, [[0, 0.63], [0.5, 0.63], [0.5, 0.67], [0, 0.67]], black, 0.006);
    lamp(-1, 0, [[0.4, 0.618], [1.0, 0.61], [1.3, 0.625], [1.36, 0.664], [1.0, 0.672], [0.4, 0.672]], [
      [[[0.44, 0.65], [1.0, 0.65], [1.31, 0.652], [1.31, 0.662], [1.0, 0.667], [0.44, 0.667]], red],
      [[[0.66, 0.62], [1.0, 0.616], [1.27, 0.629], [1.29, 0.642], [1.0, 0.64], [0.66, 0.64]], red],
      [[[0.45, 0.624], [0.62, 0.622], [0.62, 0.64], [0.45, 0.641]], reversing],
    ]);
    // A bright strip on the black rear bumper.
    line(-1, 0, [[0, 0.352], [0.76, 0.352]], 0.012, polished, 0.014);
  },
  interior: {
    wheel: { rim: 'flat', hub: 'shield', spokes: 'split', trim: 'metal' },
    dashForm: 'wave',
    clusterForm: 'box',
    seats: 'comfort',
    doorCard: 'luxury',
    consoleForm: 'tunnel',
  },
};
