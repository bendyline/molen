/** 2009 Smart fortwo: a one-box two-seater whose silver safety cell frames the door, from the
 * windshield pillar over a rounded window and down behind the seat to the sill. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.302, 0.652], [0.36, 0.63], [0.41, 0.592], [0.45, 0.556], [0.48, 0.516], [0.5, 0.478]],
    hoodSections: [
      { at: 0.302, lift: [[0, 0.075], [0.4, 0.07], [0.66, 0.048], [0.84, 0.018], [1, 0]] },
      { at: 0.4, lift: [[0, 0.085], [0.38, 0.078], [0.64, 0.05], [0.84, 0.016], [1, 0]] },
      { at: 0.5, lift: [[0, 0.06], [0.36, 0.054], [0.6, 0.034], [0.84, 0.01], [1, 0]] },
    ],
    belt: [[-0.463, 0.7], [-0.3, 0.69], [-0.1, 0.672], [0.1, 0.656], [0.302, 0.65]],
    deckSections: [{ at: -0.5, lift: [[0, 0], [1, 0]] }, { at: -0.46, lift: [[0, 0], [1, 0]] }],
    roof: [[-0.418, 0.9], [-0.33, 0.93], [-0.18, 0.95], [-0.06, 0.946], [0.02, 0.924]],
    plan: [[-0.5, 0.87], [-0.42, 0.98], [-0.33, 1], [-0.1, 0.95], [0.12, 0.95], [0.34, 1], [0.42, 0.95], [0.5, 0.8]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.2, 1], [0.44, 0.995], [0.6, 0.955], [0.8, 0.92], [1, 0.85]] },
      { at: -0.33, knots: [[0, 0.95], [0.2, 0.985], [0.46, 1], [0.64, 0.98], [0.82, 0.94], [1, 0.88]] },
      { at: -0.05, knots: [[0, 0.95], [0.16, 0.985], [0.4, 0.98], [0.6, 1], [0.8, 0.985], [1, 0.93]] },
      { at: 0.14, knots: [[0, 0.95], [0.16, 0.99], [0.32, 0.98], [0.5, 1], [0.78, 0.985], [1, 0.93]] },
      { at: 0.34, knots: [[0, 0.95], [0.2, 0.985], [0.44, 1], [0.64, 0.99], [0.84, 0.95], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.94], [0.2, 0.985], [0.4, 1], [0.62, 0.99], [0.82, 0.95], [1, 0.88]] },
    ],
    nose: [[0.15, 0.05], [0.2, 0, 1], [0.3, 0.004], [0.38, 0.03], [0.44, 0.065], [0.485, 0.11]],
    tail: [[0.15, 0.05], [0.2, 0, 1], [0.34, 0.004], [0.42, 0.012, 1], [0.45, 0.05], [0.56, 0.07], [0.7, 0.1]],
    windows: {
      outline: [[0.285, 0.6], [-0.305, 0.6, 0.05], [-0.335, 0.78, 0.14], [-0.27, 1, 0.16], [0.25, 1]],
      posts: [[-0.232, -0.222, 0.035]],
      margin: 0.055,
      radius: 0.05,
      quarter: 'roof',
      header: 'roof',
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance', 'handles'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    lamp,
    line,
    patch,
    opening,
    bars,
    ellipse,
    hoodLine,
    sidePatch,
    sideBlock,
    sideLine,
    materials: { black, light, red, reversing, amber, chrome, darkAlloy, roofPaint },
  }) {
    hoodLine([[0.86, 0.315], [0.84, 0.37], [0.66, 0.402], [0, 0.416]], 0.006, black);
    // Big almond lamps on the wings: clear, one round reflector, amber at the outer end.
    lamp(
      1,
      0,
      [[0.5, 0.375], [0.7, 0.35], [0.96, 0.362], [1.14, 0.4], [1.3, 0.48], [1.24, 0.5], [1.0, 0.476], [0.72, 0.438], [0.52, 0.402]],
      [
        [ellipse(0.72, 0.394, 0.105, 0.036, 10), black],
        [ellipse(0.72, 0.394, 0.085, 0.029, 10), light, 0.02],
        [ellipse(0.93, 0.412, 0.065, 0.032, 9), black],
        [ellipse(0.93, 0.412, 0.05, 0.024, 9), light, 0.02],
        [[[1.07, 0.404], [1.13, 0.412], [1.27, 0.48], [1.22, 0.49], [1.07, 0.47]], amber],
      ],
      { housing: chrome, rim: black },
    );
    // A wide low mouth that turns up at its ends, and the black lower bumper.
    const mouth = [[0, 0.335], [0.4, 0.34], [0.62, 0.36], [0.6, 0.335], [0.46, 0.29], [0, 0.275]];
    opening(1, 0, mouth);
    line(1, 0, mouth, 0.012, chrome, 0.014);
    bars(1, 0, mouth, 2, 0.008, black, { lift: 0.012 });
    patch(1, 0, [[0, 0.225], [0.6, 0.225], [0.78, 0.245], [1.04, 0.22], [1.04, 0.15], [0, 0.15]], black, 0.008);
    patch(1, 0, ellipse(0.8, 0.198, 0.06, 0.02, 8), light, 0.013);
    // Two round red lamps, one above the other, on each rear corner.
    for (const [y, r] of [[0.6, 0.075], [0.505, 0.08]]) {
      lamp(-1, 0, ellipse(0.96, y, r * 1.18, r * 0.58, 12), [
        [ellipse(0.96, y, r, r * 0.49, 12), red],
        [ellipse(0.96, y - 0.006, r * 0.42, r * 0.2, 8), y > 0.55 ? amber : reversing, 0.022],
      ], { lift: 0.018 });
    }
    // Tailgate split and the dark bumper insert.
    line(-1, 0, [[0, 0.445], [0.86, 0.445]], 0.007, black, 0.004);
    patch(-1, 0, [[0, 0.16], [0.86, 0.16], [0.98, 0.2], [0.92, 0.27], [0, 0.27]], black, 0.008);
    // The cell's lower limb: down behind the door, round its corner and forward along the sill.
    sidePatch(0, [[-0.3, 0.7], [-0.3, 0.5], [-0.284, 0.38], [-0.248, 0.28], [-0.21, 0.225], [-0.15, 0.19], [-0.08, 0.182], [0.21, 0.182], [0.21, 0.152], [-0.236, 0.152], [-0.24, 0.24], [-0.262, 0.32], [-0.3, 0.392], [-0.35, 0.42], [-0.4, 0.44], [-0.4, 0.705]], roofPaint, 0.01);
    // Handle set in a dark round at the window's rear foot; vent slots behind the cell.
    sidePatch(0, ellipse(-0.262, 0.628, 0.038, 0.036, 12), black, 0.004);
    sideBlock(0, [[-0.235, 0.634], [-0.292, 0.638], [-0.292, 0.652], [-0.235, 0.648]], darkAlloy, 0.022);
    for (const k of [0, 1, 2]) sideLine(0, [[-0.4 - k * 0.012, 0.5 - k * 0.026], [-0.375 - k * 0.012, 0.525 - k * 0.026]], 0.012, black, 0.006);
  },
  interior: {
    dashForm: 'roll',
    clusterForm: 'round',
    seats: 'slim',
    doorCard: 'retro',
    consoleForm: 'low',
    wheel: { hub: 'round', spokes: 'split', trim: 'metal' },
    trim: '#4a4f52',
    seatInsert: '#6a7073',
  },
};
