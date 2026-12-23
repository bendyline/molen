/** 2019 Jaguar I-PACE: the cabin pushed far forward over a very short hood, one long roof arc
 * down to a sharp cut-off tail, wide hips over the wheels and an arched window with a round tip. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.3, 0.668], [0.37, 0.64], [0.43, 0.6], [0.47, 0.555], [0.5, 0.495]],
    hoodSections: [
      { at: 0.3, lift: [[0, 0.075], [0.36, 0.068], [0.6, 0.042], [0.84, 0.03], [1, 0]] },
      { at: 0.41, lift: [[0, 0.07], [0.34, 0.066], [0.56, 0.036], [0.84, 0.034], [1, 0]] },
      { at: 0.5, lift: [[0, 0.04], [0.3, 0.038], [0.5, 0.022], [0.82, 0.014], [1, 0]] },
    ],
    belt: [[-0.462, 0.762], [-0.3, 0.758], [-0.15, 0.728], [0.05, 0.692], [0.3, 0.664]],
    deck: [[-0.5, 0.756], [-0.462, 0.762]],
    roof: [[-0.338, 0.893], [-0.22, 0.926], [-0.1, 0.949], [-0.01, 0.95], [0.055, 0.925]],
    sections: [
      { at: -0.5, knots: [[0, 0.92], [0.12, 0.975], [0.3, 1], [0.56, 0.985], [0.78, 0.975], [0.9, 0.93], [1, 0.86]] },
      { at: -0.34, knots: [[0, 0.93], [0.12, 0.98], [0.3, 1], [0.56, 1], [0.76, 1], [0.88, 0.95], [1, 0.88]] },
      { at: -0.16, knots: [[0, 0.9], [0.1, 0.975], [0.25, 0.94], [0.52, 0.955], [0.74, 0.985], [0.88, 0.95], [1, 0.9]] },
      { at: 0.1, knots: [[0, 0.9], [0.1, 0.975], [0.25, 0.94], [0.5, 0.96], [0.72, 0.985], [0.88, 0.95], [1, 0.91]] },
      { at: 0.32, knots: [[0, 0.93], [0.12, 0.98], [0.3, 1], [0.54, 1], [0.76, 1], [0.9, 0.94], [1, 0.87]] },
      { at: 0.5, knots: [[0, 0.92], [0.12, 0.97], [0.3, 1], [0.54, 1], [0.76, 0.985], [0.9, 0.93], [1, 0.87]] },
    ],
    nose: [[0.13, 0.12], [0.18, 0.03], [0.26, 0], [0.4, 0.006], [0.47, 0.03], [0.53, 0.1]],
    tail: [[0.15, 0.13, 1], [0.24, 0.015, 1], [0.33, 0, 1], [0.36, 0.035], [0.56, 0.085], [0.66, 0.08], [0.735, 0.03, 1], [0.75, 0, 1]],
    windows: {
      quarter: 'body',
      header: 'body',
      outline: [[0.262, 0.6, 0], [-0.27, 0.6], [-0.296, 0.8, 0.12], [-0.24, 0.9, 0.3], [-0.14, 1], [0.22, 1]],
      posts: [[0.142, 0.095, 0.035], [-0.022, -0.05, 0.09], [-0.196, -0.176, 0.03]],
      margin: 0.045,
      trim: 'black',
      trimWidth: 0.008,
    },
  },
  omit: ['lamps', 'tail', 'handles', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, opening, patch, sidePatch, sideLine, hoodLine, hoodPatch, materials: { black, light, red, reversing, amber, chrome, paint } }) {
    hoodLine([[0.9, 0.31], [0.84, 0.41], [0.68, 0.465], [0, 0.478]], 0.006, black);
    // The air slot at the hood's leading edge.
    hoodPatch([[-0.42, 0.452], [0.42, 0.452], [0.36, 0.468], [-0.36, 0.468]], black, 0.006);
    // Swept lamps under the wing's edge: one running light along the top, two square projectors.
    lamp(1, 0, [[0.56, 0.42], [0.98, 0.425], [1.24, 0.485], [1.3, 0.515], [1.02, 0.505], [0.58, 0.462]], [
      [[[0.6, 0.45], [1.0, 0.488], [1.22, 0.5], [1.22, 0.492], [1.0, 0.478], [0.6, 0.441]], light],
      [[[0.7, 0.427], [0.79, 0.429], [0.79, 0.451], [0.7, 0.445]], chrome],
      [[[0.85, 0.43], [0.94, 0.432], [0.94, 0.465], [0.85, 0.458]], chrome],
      [[[1.1, 0.452], [1.22, 0.485], [1.12, 0.48]], amber],
    ]);
    // Upright breathers in the corners of the bumper.
    opening(1, 0, [[0.86, 0.38], [0.97, 0.375], [0.93, 0.25], [0.87, 0.25]]);
    // The low mouth over a black foot.
    opening(1, 0, [[0, 0.215], [0.6, 0.215], [0.68, 0.262], [0, 0.262]]);
    // Slim lamps across the cut-off tail, running out round the hips.
    lamp(-1, 0, [[0.36, 0.632], [0.62, 0.618], [1.02, 0.612], [1.36, 0.648], [1.3, 0.668], [1.0, 0.676], [0.42, 0.672]], [
      [[[0.42, 0.655], [1.0, 0.655], [1.3, 0.66], [1.28, 0.666], [1.0, 0.67], [0.44, 0.667]], red],
      [[[0.6, 0.626], [1.02, 0.618], [1.26, 0.642], [1.0, 0.646], [0.6, 0.646]], red],
      [[[0.44, 0.636], [0.56, 0.631], [0.56, 0.643], [0.44, 0.645]], reversing],
    ]);
    patch(-1, 0, [[0, 0.705], [0.72, 0.705], [0.72, 0.709], [0, 0.709]], black, 0.004);
    // Door handles lying flush: only their outlines show.
    for (const [z, y] of [[-0.028, 0.555], [-0.222, 0.592]])
      sideLine(0, [[z, y], [z + 0.05, y - 0.006], [z + 0.05, y + 0.016], [z, y + 0.022], [z, y]], 0.006, black, 0.003);
    // The black blade along the sill, tapering forward, over a painted sill.
    sidePatch(0, [[0.212, 0.232], [0.212, 0.243], [-0.09, 0.325], [-0.14, 0.322], [-0.215, 0.27], [-0.215, 0.252]], black, 0.006);
    sideLine(0, [[0.212, 0.226], [-0.215, 0.246]], 0.008, paint, 0.012);
  },
  interior: {
    trim: '#b9b2a3',
    seatInsert: '#a9a294',
    wheel: { rim: 'round', hub: 'round', spokes: 'split', trim: 'metal' },
    dashForm: 'wave',
    clusterForm: 'visor',
    seats: 'sport',
    rearSeats: 'bench',
    doorCard: 'luxury',
    consoleForm: 'bridge',
  },
};
