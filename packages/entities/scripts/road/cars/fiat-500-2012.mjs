/** 2012 Fiat 500: a short domed hood over an upright rounded nose, a shoulder ledge running level
 * round the whole car, a D-shaped side window under a thick roof and a near-upright round tail. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.295, 0.672], [0.38, 0.662], [0.44, 0.634], [0.48, 0.6], [0.5, 0.565]],
    hoodSections: [
      { at: 0.295, lift: [[0, 0.055], [0.38, 0.048], [0.66, 0.03], [0.86, 0.014], [1, 0]] },
      { at: 0.42, lift: [[0, 0.06], [0.34, 0.052], [0.62, 0.026], [0.84, 0.012], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.3, 0.026], [0.58, 0.012], [0.84, 0.006], [1, 0]] },
    ],
    belt: [[-0.41, 0.738], [-0.28, 0.722], [-0.1, 0.692], [0.1, 0.677], [0.295, 0.669]],
    deck: [[-0.41, 0.738], [-0.46, 0.728], [-0.5, 0.7]],
    roof: [[-0.335, 0.9], [-0.24, 0.93], [-0.1, 0.952], [0.02, 0.95], [0.08, 0.93]],
    plan: [[-0.5, 0.87], [-0.36, 0.985], [-0.24, 1], [0, 0.985], [0.2, 0.985], [0.3, 0.985], [0.42, 0.9], [0.5, 0.86]],
    sections: [
      { at: -0.5, knots: [[0, 0.92], [0.12, 0.97], [0.34, 1], [0.58, 0.995], [0.7, 0.96], [0.86, 0.9], [1, 0.84]] },
      { at: -0.3, knots: [[0, 0.94], [0.12, 0.98], [0.34, 1], [0.6, 1], [0.7, 0.968], [0.86, 0.925], [1, 0.87]] },
      { at: 0, knots: [[0, 0.92], [0.12, 0.965], [0.34, 0.968], [0.62, 1], [0.7, 0.972], [0.86, 0.93], [1, 0.875]] },
      { at: 0.32, knots: [[0, 0.94], [0.12, 0.98], [0.34, 1], [0.62, 1], [0.72, 0.968], [0.88, 0.915], [1, 0.84]] },
      { at: 0.5, knots: [[0, 0.92], [0.12, 0.97], [0.34, 1], [0.62, 0.99], [0.74, 0.95], [0.88, 0.89], [1, 0.82]] },
    ],
    nose: [[0.15, 0.06], [0.2, 0.012], [0.28, 0], [0.355, 0.002, 1], [0.37, 0.022, 1], [0.48, 0.034], [0.565, 0.09]],
    tail: [[0.15, 0.08], [0.22, 0.012], [0.33, 0], [0.4, 0.006, 1], [0.415, 0.032, 1], [0.55, 0.045], [0.7, 0.09]],
    windows: {
      outline: [[0.27, 0.6], [-0.27, 0.6], [-0.318, 0.8, 0.09], [-0.27, 1, 0.12], [0.26, 1]],
      posts: [[-0.143, -0.15, 0.05]],
      margin: 0.06,
      radius: 0.03,
      trim: 'chrome',
      trimEdge: 'lower',
      trimWidth: 0.016,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, bars, patch, block, hoodLine, ellipse, materials: { black, light, red, reversing, polished, greyTrim, paint } }) {
    // A clamshell hood: its shut line follows the shoulder round to the lamps.
    hoodLine([[0.9, 0.3], [0.86, 0.42], [0.66, 0.475], [0, 0.49]], 0.006, black);
    // Big round headlamps with smaller round lamps under them, a bright rim on each.
    lamp(1, 0, ellipse(0.84, 0.482, 0.155, 0.078, 16), [
      [ellipse(0.84, 0.482, 0.13, 0.066, 16), reversing],
      [ellipse(0.84, 0.482, 0.06, 0.03, 10), light, 0.02],
    ], { rim: polished, housing: polished });
    line(1, 0, ellipse(0.84, 0.482, 0.085, 0.043, 14), 0.01, black, 0.02, true);
    lamp(1, 0, ellipse(0.84, 0.335, 0.095, 0.046, 14), [
      [ellipse(0.84, 0.335, 0.078, 0.037, 14), reversing],
      [ellipse(0.84, 0.335, 0.045, 0.021, 10), light, 0.02],
    ], { rim: polished, housing: polished });
    // Two short bright bars either side of the round badge, over a thin slot.
    opening(1, 0, [[0, 0.392], [0.36, 0.392], [0.36, 0.402], [0, 0.402]]);
    block(1, 0, [[0.1, 0.412], [0.44, 0.414], [0.42, 0.432], [0.1, 0.432]], polished, 0.014);
    // A low meshed mouth with a bright strip above it in each corner.
    const mouth = [[0, 0.19], [0.6, 0.19], [0.68, 0.252], [0, 0.252]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 4, 0.004, greyTrim);
    line(1, 0, [[0.4, 0.272], [1.0, 0.272]], 0.012, polished, 0.014);
    // Tail lamps: an upright red frame round a small body-colour panel, clear at the foot.
    const frame = [[0.78, 0.462], [1.02, 0.458], [1.1, 0.48], [1.08, 0.64], [0.98, 0.66], [0.84, 0.652]];
    lamp(-1, 0, frame, [
      [[[0.8, 0.472], [1.02, 0.468], [1.085, 0.488], [1.065, 0.632], [0.98, 0.65], [0.855, 0.642]], red],
      [[[0.875, 0.548], [0.99, 0.546], [0.985, 0.604], [0.895, 0.602]], paint, 0.02],
      [[[0.835, 0.488], [1.0, 0.484], [0.995, 0.52], [0.85, 0.522]], reversing, 0.02],
    ]);
    line(-1, 0, [[0.76, 0.7], [0.74, 0.48], [0.68, 0.43], [0, 0.425]], 0.005, black, 0.004);
    block(-1, 0, [[0, 0.592], [0.3, 0.592], [0.28, 0.618], [0, 0.622]], polished, 0.018);
    // Bumper: a slim meshed slot between corner reflectors.
    patch(-1, 0, [[0, 0.205], [0.56, 0.205], [0.6, 0.24], [0, 0.24]], black, 0.006);
    lamp(-1, 0, [[0.74, 0.25], [0.98, 0.262], [0.96, 0.305], [0.74, 0.3]], [
      [[[0.77, 0.274], [0.95, 0.282], [0.94, 0.297], [0.77, 0.292]], red],
    ]);
  },
  interior: {
    wheel: { rim: 'flat', hub: 'round', spokes: 'three', trim: 'gloss' },
    seats: 'retro',
    dashForm: 'roll',
    consoleForm: 'low',
    doorCard: 'retro',
    clusterForm: 'round',
  },
};
