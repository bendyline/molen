/** 2006 Scion xB: an upright toaster of a body with slab sides, a level window line, a nearly
 * flat roof ending square and a blunt nose whose lamps and bars share one shallow band. */
const deckAll = [
  [0, 0],
  [1, 0],
];
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.261, 0.652], [0.36, 0.632], [0.44, 0.606], [0.485, 0.585], [0.5, 0.572]],
    hoodSections: [
      { at: 0.261, lift: [[0, 0.05], [0.4, 0.044], [0.7, 0.03], [0.9, 0.014], [1, 0]] },
      { at: 0.4, lift: [[0, 0.045], [0.4, 0.04], [0.7, 0.028], [0.9, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.018], [0.4, 0.016], [0.7, 0.01], [0.9, 0.005], [1, 0]] },
    ],
    belt: [[-0.475, 0.668], [-0.2, 0.664], [0.261, 0.652]],
    deck: [[-0.475, 0.668], [-0.5, 0.655]],
    deckSections: [{ at: -0.5, lift: deckAll }, { at: -0.475, lift: deckAll }],
    roof: [[-0.44, 0.955], [-0.3, 0.97], [-0.05, 0.978], [0.08, 0.972], [0.145, 0.95]],
    plan: [[-0.5, 0.94], [-0.4, 0.985], [-0.2, 1], [0.2, 1], [0.36, 0.985], [0.44, 0.955], [0.5, 0.9]],
    sections: [
      { at: -0.5, knots: [[0, 0.965], [0.14, 0.99], [0.3, 1], [0.55, 0.995], [0.86, 0.975], [1, 0.945]] },
      { at: -0.16, knots: [[0, 0.975], [0.1, 0.995], [0.16, 0.978], [0.55, 0.988], [0.88, 0.978], [1, 0.945]] },
      { at: 0.16, knots: [[0, 0.975], [0.1, 0.995], [0.16, 0.978], [0.55, 0.988], [0.88, 0.978], [1, 0.945]] },
      { at: 0.34, knots: [[0, 0.965], [0.14, 0.99], [0.3, 1], [0.6, 1], [0.86, 0.97], [1, 0.93]] },
      { at: 0.5, knots: [[0, 0.965], [0.14, 0.99], [0.3, 1], [0.6, 0.995], [0.86, 0.97], [1, 0.94]] },
    ],
    nose: [[0.12, 0.03], [0.2, 0], [0.42, 0.004], [0.445, 0.014, 1], [0.462, 0.05, 1], [0.55, 0.062], [0.572, 0.08]],
    tail: [[0.12, 0.05], [0.19, 0], [0.29, 0.002, 1], [0.305, 0.03, 1], [0.5, 0.036], [0.655, 0.05]],
    windows: {
      outline: [[0.25, 0.6], [-0.405, 0.6], [-0.398, 0.925], [0.135, 0.925]],
      posts: [[-0.06, -0.06, 0.1], [-0.233, -0.231, 0.035]],
      frame: 0.016,
      radius: 0.03,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, bars, patch, block, hoodLine, sidePatch, ellipse, materials: { black, light, red, reversing, amber, chrome, greyTrim } }) {
    hoodLine([[0.88, 0.262], [0.88, 0.44], [0.86, 0.488]], 0.006, black);
    // Bars between the lamps, both set in one band above the bumper shelf.
    const grille = [[0, 0.472], [0.5, 0.472], [0.5, 0.556], [0, 0.556]];
    opening(1, 0, grille);
    bars(1, 0, grille, 4, 0.011, greyTrim);
    lamp(1, 0, [[0.52, 0.47], [0.98, 0.472], [1.2, 0.482], [1.2, 0.55], [0.98, 0.562], [0.52, 0.56]], [
      [[[0.535, 0.48], [0.97, 0.482], [0.97, 0.552], [0.535, 0.55]], reversing],
      [ellipse(0.66, 0.515, 0.075, 0.029, 10), light],
      [ellipse(0.85, 0.515, 0.075, 0.029, 10), chrome],
      [[[1, 0.485], [1.185, 0.492], [1.185, 0.542], [1, 0.552]], amber],
    ]);
    // The bumper's two mesh slots, square lamps beside the upper one.
    const upper = [[0, 0.336], [0.56, 0.336], [0.6, 0.386], [0, 0.386]],
      lower = [[0, 0.17], [0.58, 0.17], [0.6, 0.218], [0, 0.218]];
    for (const slot of [upper, lower]) {
      opening(1, 0, slot);
      bars(1, 0, slot, 2, 0.006, greyTrim);
    }
    lamp(1, 0, [[0.64, 0.338], [0.96, 0.344], [0.98, 0.386], [0.66, 0.386]], [
      [[[0.665, 0.346], [0.94, 0.351], [0.955, 0.378], [0.68, 0.378]], reversing],
    ]);
    // Tall lamps standing on the corners, clear at the top.
    lamp(-1, 0, [[0.88, 0.4], [1.06, 0.4], [1.1, 0.645], [0.88, 0.645]], [
      [[[0.9, 0.56], [1.05, 0.56], [1.07, 0.632], [0.9, 0.632]], reversing],
      [[[0.9, 0.485], [1.045, 0.485], [1.05, 0.55], [0.9, 0.55]], red],
      [[[0.9, 0.412], [1.035, 0.412], [1.042, 0.475], [0.9, 0.475]], red],
    ]);
    // Tailgate: its shut line, a handle bar over the plate recess.
    line(-1, 0, [[0.84, 0.64], [0.84, 0.325], [0, 0.325]], 0.005, black, 0.004);
    block(-1, 0, [[0, 0.52], [0.3, 0.52], [0.28, 0.545], [0, 0.545]], greyTrim, 0.016);
    patch(-1, 0, [[0, 0.395], [0.26, 0.395], [0.26, 0.51], [0, 0.51]], black, 0.003);
    line(-1, 0, [[0, 0.21], [1.02, 0.21]], 0.006, black, 0.004);
    // Side repeater and the red marker behind the rear wheel.
    sidePatch(0, [[0.235, 0.52], [0.25, 0.52], [0.25, 0.54], [0.235, 0.54]], amber, 0.006);
    sidePatch(0, [[-0.478, 0.335], [-0.452, 0.335], [-0.452, 0.355], [-0.478, 0.355]], red, 0.006);
  },
  interior: {
    wheel: { rim: 'round', hub: 'round', spokes: 'three', trim: 'none' },
    seats: 'bucket',
    rearSeats: 'bench',
    dashForm: 'arch',
    clusterForm: 'round',
    consoleForm: 'low',
    doorCard: 'slab',
    trim: '#5b5d60',
    dash: '#3b3d40',
    seatInsert: '#6a6c6f',
  },
};
