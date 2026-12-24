/** 2025 Toyota Highlander: a long three-row body with a muscle rolling over the rear wheel, the
 * last side window tapering to a point and slim lamps swept far back along the wings. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.265, 0.692], [0.34, 0.678], [0.41, 0.648], [0.46, 0.605], [0.5, 0.535]],
    hoodSections: [
      { at: 0.265, lift: [[0, 0.05], [0.3, 0.05], [0.54, 0.034], [0.8, 0.02], [1, 0]] },
      { at: 0.4, lift: [[0, 0.056], [0.3, 0.056], [0.52, 0.034], [0.8, 0.02], [1, 0]] },
      { at: 0.5, lift: [[0, 0.04], [0.28, 0.04], [0.48, 0.022], [0.8, 0.008], [1, 0]] },
    ],
    belt: [[-0.474, 0.768], [-0.34, 0.745], [-0.2, 0.712], [-0.02, 0.695], [0.265, 0.688]],
    deck: [[-0.5, 0.738], [-0.474, 0.768]],
    roof: [[-0.4, 0.893], [-0.27, 0.932], [-0.1, 0.956], [0.0, 0.954], [0.065, 0.927]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.12, 0.975], [0.32, 1], [0.54, 0.99], [0.76, 0.98], [0.9, 0.92], [1, 0.85]] },
      { at: -0.29, knots: [[0, 0.93], [0.12, 0.98], [0.32, 0.99], [0.54, 0.995], [0.78, 1], [0.9, 0.945], [1, 0.88]] },
      { at: -0.13, knots: [[0, 0.92], [0.12, 0.98], [0.32, 0.93], [0.54, 0.945], [0.78, 0.98], [0.9, 0.945], [1, 0.9]] },
      { at: 0.08, knots: [[0, 0.92], [0.12, 0.98], [0.24, 0.945], [0.54, 0.97], [0.78, 0.985], [0.9, 0.95], [1, 0.905]] },
      { at: 0.3, knots: [[0, 0.93], [0.12, 0.98], [0.32, 1], [0.54, 1], [0.76, 0.985], [0.9, 0.935], [1, 0.87]] },
      { at: 0.5, knots: [[0, 0.92], [0.12, 0.975], [0.32, 1], [0.54, 1], [0.76, 0.975], [0.9, 0.93], [1, 0.87]] },
    ],
    nose: [[0.14, 0.09], [0.19, 0.01], [0.27, 0], [0.33, 0.025], [0.46, 0.03], [0.55, 0.06], [0.58, 0.12]],
    tail: [[0.17, 0.12, 1], [0.24, 0.01, 1], [0.355, 0, 1], [0.38, 0.045], [0.52, 0.085], [0.63, 0.04], [0.74, 0.05]],
    windows: {
      outline: [[0.25, 0.6], [-0.27, 0.6, 0.2], [-0.385, 0.815, 0.07], [-0.33, 0.893, 0.15], [-0.24, 1], [0.23, 1]],
      posts: [[-0.045, -0.052, 0.09], [-0.232, -0.222, 0.07]],
      quarter: 'body',
      header: 'body',
      radius: 0.03,
      margin: 0.05,
      trim: 'chrome',
      trimEdge: 'lower',
      trimWidth: 0.016,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ mat, lamp, opening, bars, line, patch, hoodLine, ellipse, materials: { black, light, red, reversing, amber, chrome, polished } }) {
    hoodLine([[0.86, 0.275], [0.84, 0.4], [0.68, 0.465], [0, 0.482]], 0.006, black);
    const darkGrille = mat('graphite-alloy', '#3b4247', 0.6, 0.4);
    // A tapering dark opening under a bright bar that runs out to the lamps.
    const mouth = [[0, 0.355], [0.5, 0.355], [0.56, 0.385], [0.42, 0.525], [0, 0.53]];
    opening(1, 0, mouth, { lift: 0.006 });
    bars(1, 0, mouth, 9, 0.006, darkGrille, { lift: 0.012 });
    bars(1, 0, mouth, 8, 0.006, darkGrille, { way: 'v', lift: 0.012 });
    line(1, 0, [[0, 0.545], [0.42, 0.54], [0.62, 0.53]], 0.016, polished, 0.02);
    lamp(1, 0, [[0.62, 0.492], [0.98, 0.492], [1.16, 0.53], [1.5, 0.63], [1.2, 0.605], [1.0, 0.575], [0.6, 0.545]], [
      [[[0.64, 0.496], [0.98, 0.496], [1.14, 0.528], [1.14, 0.537], [0.97, 0.505], [0.64, 0.504]], light],
      [ellipse(0.73, 0.525, 0.042, 0.0145, 10), chrome],
      [ellipse(0.9, 0.536, 0.05, 0.018, 10), chrome],
      [[[1.16, 0.546], [1.3, 0.58], [1.36, 0.6], [1.18, 0.569]], amber],
    ]);
    // A bright foot line under the opening, and slanted ducts in the corners.
    line(1, 0, [[0, 0.285], [0.66, 0.285], [0.9, 0.25]], 0.02, polished, 0.014);
    opening(1, 0, [[0.9, 0.3], [0.98, 0.3], [1.14, 0.42], [1.02, 0.4]]);
    // Slim tail lamps running a long way forward over the hips.
    lamp(-1, 0, [[0.44, 0.625], [0.98, 0.602], [1.18, 0.618], [1.5, 0.672], [1.02, 0.688], [0.46, 0.67]], [
      [[[0.5, 0.65], [1.0, 0.663], [1.42, 0.67], [1.02, 0.68], [0.5, 0.662]], red],
      [[[0.7, 0.622], [0.98, 0.611], [1.16, 0.625], [1.34, 0.653], [1.0, 0.655], [0.7, 0.649]], red],
      [[[0.52, 0.631], [0.66, 0.625], [0.66, 0.641], [0.52, 0.64]], reversing],
    ]);
    // A painted lid edge between them, and the grey plate in the bumper.
    line(-1, 0, [[0, 0.625], [0.44, 0.625]], 0.007, black, 0.006);
    patch(-1, 0, [[0, 0.225], [0.72, 0.225], [0.84, 0.3], [0, 0.3]], darkGrille, 0.012);
  },
  interior: {
    trim: '#a89a82',
    wheel: { rim: 'round', hub: 'shield', spokes: 'split', trim: 'metal' },
    dashForm: 'wave',
    clusterForm: 'twin',
    seats: 'comfort',
    rearSeats: 'captain',
    doorCard: 'luxury',
    consoleForm: 'tunnel',
  },
};
