/** 2008 Volvo V70: broad level shoulders under the glass, a V-shaped hood running out from a small
 * grille, a long square-ended window line and red lamps climbing the rear pillars. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.226, 0.63], [0.32, 0.612], [0.4, 0.578], [0.45, 0.545], [0.48, 0.51], [0.5, 0.475]],
    hoodSections: [
      { at: 0.226, lift: [[0, 0.072], [0.5, 0.066], [0.64, 0.03], [0.84, 0.016], [1, 0]] },
      { at: 0.38, lift: [[0, 0.07], [0.4, 0.064], [0.54, 0.026], [0.82, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.044], [0.28, 0.04], [0.42, 0.012], [0.8, 0.004], [1, 0]] },
    ],
    belt: [[-0.469, 0.672], [-0.38, 0.667], [-0.2, 0.65], [0.0, 0.635], [0.226, 0.624]],
    roof: [[-0.432, 0.895], [-0.3, 0.922], [-0.15, 0.934], [-0.03, 0.933], [0.045, 0.912]],
    plan: [[-0.5, 0.87], [-0.4, 0.97], [-0.28, 1], [0, 0.99], [0.2, 0.985], [0.31, 0.995], [0.4, 0.94], [0.46, 0.86], [0.5, 0.78]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.16, 0.99], [0.36, 1], [0.6, 0.985], [0.8, 0.965], [0.88, 0.93], [1, 0.82]] },
      { at: -0.28, knots: [[0, 0.95], [0.16, 0.985], [0.36, 0.99], [0.62, 0.985], [0.84, 1], [0.92, 0.965], [1, 0.85]] },
      { at: 0.0, knots: [[0, 0.93], [0.13, 0.975], [0.3, 0.965], [0.6, 0.97], [0.84, 1], [0.92, 0.965], [1, 0.86]] },
      { at: 0.18, knots: [[0, 0.93], [0.13, 0.975], [0.3, 0.965], [0.6, 0.97], [0.84, 1], [0.92, 0.965], [1, 0.87]] },
      { at: 0.32, knots: [[0, 0.95], [0.16, 0.985], [0.36, 0.995], [0.62, 0.99], [0.82, 1], [0.92, 0.95], [1, 0.86]] },
      { at: 0.5, knots: [[0, 0.94], [0.16, 0.985], [0.36, 1], [0.6, 0.985], [0.78, 0.97], [0.9, 0.93], [1, 0.86]] },
    ],
    nose: [[0.12, 0.07], [0.18, 0.015], [0.26, 0], [0.33, 0.004, 1], [0.36, 0.025], [0.44, 0.05], [0.49, 0.1]],
    tail: [[0.13, 0.12], [0.2, 0.02], [0.33, 0], [0.385, 0.004, 1], [0.4, 0.05, 1], [0.52, 0.075], [0.66, 0.14]],
    windows: {
      outline: [[0.205, 0.6], [-0.39, 0.6], [-0.398, 0.7], [-0.375, 1], [0.21, 1]],
      posts: [[-0.045, -0.053, 0.09], [-0.236, -0.216, 0.1]],
      margin: 0.045,
      radius: 0.07,
      trim: 'chrome',
      trimWidth: 0.014,
    },
  },
  omit: ['lamps', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    lamp,
    line,
    patch,
    opening,
    bars,
    hoodLine,
    sideBlock,
    materials: { black, light, amber, chrome, paint },
  }) {
    hoodLine([[0.9, 0.235], [0.88, 0.36], [0.8, 0.44], [0.55, 0.474], [0, 0.482]], 0.006, black);
    // Tall clear lamps with rounded corners, amber at the wing.
    lamp(
      1,
      0,
      [[0.44, 0.385], [0.94, 0.38], [1.12, 0.4], [1.3, 0.45], [1.26, 0.482], [1.0, 0.496], [0.62, 0.482], [0.47, 0.455]],
      [
        [[[0.5, 0.396], [0.68, 0.394], [0.7, 0.468], [0.56, 0.462], [0.5, 0.446]], chrome],
        [[[0.54, 0.405], [0.65, 0.404], [0.66, 0.44], [0.55, 0.436]], light],
        [[[0.79, 0.405], [0.91, 0.405], [0.93, 0.446], [0.8, 0.442]], light],
        [[[0.75, 0.394], [0.95, 0.394], [0.98, 0.478], [0.77, 0.472]], chrome],
        [[[1.12, 0.42], [1.25, 0.454], [1.22, 0.472], [1.13, 0.476]], amber],
      ],
      { rim: chrome },
    );
    // A small rounded-square grille with level bars.
    const grille = [[0, 0.468], [0.27, 0.466], [0.31, 0.44], [0.28, 0.345], [0.22, 0.328], [0, 0.326]];
    opening(1, 0, grille, { lift: 0.01 });
    line(1, 0, grille, 0.014, chrome, 0.022);
    bars(1, 0, grille, 6, 0.006, chrome, { lift: 0.018 });
    // Lower intakes: a middle one and a grille in each corner of the bumper.
    opening(1, 0, [[0, 0.215], [0.36, 0.215], [0.33, 0.15], [0, 0.15]]);
    const corner = [[0.46, 0.225], [0.92, 0.235], [0.98, 0.2], [0.88, 0.16], [0.5, 0.155]];
    opening(1, 0, corner);
    bars(1, 0, corner, 3, 0.007, paint, { lift: 0.012 });
    // The tail's bumper step carries a black tread plate.
    patch(-1, 0, [[0, 0.386], [0.72, 0.386], [0.7, 0.402], [0, 0.402]], black, 0.014);
    // A slim rubbing strip along the doors.
    sideBlock(0, [[0.19, 0.272], [0.19, 0.295], [-0.21, 0.305], [-0.21, 0.282]], paint, 0.012);
  },
  interior: {
    dashForm: 'arch',
    clusterForm: 'visor',
    seats: 'comfort',
    doorCard: 'luxury',
    consoleForm: 'bridge',
    wheel: { hub: 'shield', spokes: 'split', trim: 'metal' },
    trim: '#8d7f6d',
    seatInsert: '#9a8c79',
    dash: '#3c3936',
  },
};
