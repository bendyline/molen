/** Bendy Pickup: a friendly utility truck of the house brand's own, low window line under a pale
 * roof, corner lanterns, one wide low slot for a grille and a bed standing a step above the cab. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.24, 0.628], [0.34, 0.622], [0.43, 0.608], [0.475, 0.592], [0.5, 0.568]],
    hoodSections: [
      { at: 0.24, lift: [[0, 0.05], [0.44, 0.05], [0.5, 0.074], [0.62, 0.07], [0.7, 0.038], [1, 0]] },
      { at: 0.42, lift: [[0, 0.034], [0.46, 0.034], [0.52, 0.056], [0.64, 0.052], [0.72, 0.022], [1, 0]] },
      { at: 0.5, lift: [[0, 0.02], [0.48, 0.02], [0.54, 0.03], [0.66, 0.026], [0.74, 0.01], [1, 0]] },
    ],
    belt: [[-0.165, 0.688], [-0.115, 0.68, 1], [-0.075, 0.634, 1], [0.24, 0.626]],
    deck: [[-0.5, 0.69], [-0.165, 0.69]],
    roof: [[-0.15, 0.957], [-0.05, 0.979], [0.04, 0.979], [0.11, 0.957]],
    plan: [[-0.5, 0.94], [-0.42, 0.985], [-0.31, 1], [-0.13, 0.975], [0.12, 0.975], [0.31, 1], [0.41, 0.99], [0.5, 0.92]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.14, 0.98], [0.4, 1], [0.7, 1], [0.86, 0.985], [1, 0.95]] },
      { at: -0.2, knots: [[0, 0.95], [0.14, 0.985], [0.4, 1], [0.7, 1], [0.86, 0.985], [1, 0.95]] },
      { at: -0.08, knots: [[0, 0.95], [0.14, 0.985], [0.3, 0.97], [0.62, 0.985], [0.84, 1], [1, 0.945]] },
      { at: 0.14, knots: [[0, 0.95], [0.14, 0.985], [0.3, 0.97], [0.62, 0.985], [0.84, 1], [1, 0.94]] },
      { at: 0.31, knots: [[0, 0.95], [0.14, 0.985], [0.4, 1], [0.68, 1], [0.86, 0.985], [1, 0.93]] },
      { at: 0.5, knots: [[0, 0.95], [0.14, 0.98], [0.4, 1], [0.7, 1], [0.88, 0.985], [1, 0.95]] },
    ],
    nose: [[0.14, 0.09], [0.2, 0.01, 1], [0.24, 0, 1], [0.35, 0, 1], [0.37, 0.04, 1], [0.53, 0.04], [0.575, 0.06]],
    tail: [[0.15, 0.06], [0.2, 0, 1], [0.3, 0, 1], [0.32, 0.07, 1], [0.69, 0.07]],
    windows: {
      outline: [[0.205, 0.6], [-0.142, 0.6, 0.03], [-0.142, 1, 0.07], [0.195, 1]],
      posts: [[-0.02, -0.02, 0.1, 'body']],
      frame: 0.022,
      radius: 0.05,
      margin: 0.045,
      header: 'body',
    },
  },
  omit: ['lamps', 'grille', 'intake'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, bars, block, opening, patch, hoodLine, sidePatch, sideLine, ellipse, mat, materials: { black, light, amber, chrome } }) {
    const grey = mat('textured-trim', '#50575b', 0.04, 0.85);
    hoodLine([[0.9, 0.246], [0.9, 0.455], [0.82, 0.482], [0, 0.488]], 0.007, black);
    // A lantern on each front corner: one square lens, an amber side cell.
    lamp(1, 0, [[0.74, 0.43], [1.16, 0.43], [1.16, 0.555], [0.74, 0.555]], [
      [[[0.77, 0.445], [0.99, 0.445], [0.99, 0.54], [0.77, 0.54]], light, 0.024],
      [ellipse(0.88, 0.492, 0.075, 0.034, 12), chrome, 0.03],
      [ellipse(0.88, 0.492, 0.04, 0.019, 8), light, 0.036],
      [[[1.02, 0.445], [1.135, 0.445], [1.135, 0.54], [1.02, 0.54]], amber, 0.026],
    ], { lift: 0.02 });
    // One low slot with upright pegs under a plain painted panel.
    const slot = [[0, 0.43], [0.62, 0.43], [0.66, 0.445], [0.66, 0.485], [0.62, 0.5], [0, 0.5]];
    opening(1, 0, slot);
    line(1, 0, slot, 0.01, chrome, 0.012);
    bars(1, 0, slot, 7, 0.02, grey, { way: 'v', lift: 0.016 });
    line(1, 0, [[0, 0.527], [0.7, 0.527]], 0.005, black, 0.005);
    // Thick bumper with tow eyes and round fog lamps.
    block(1, 0, [[0, 0.21], [0.4, 0.21], [0.46, 0.27], [0, 0.27]], chrome, 0.02);
    lamp(1, 0, ellipse(0.74, 0.27, 0.075, 0.036, 12), [[ellipse(0.74, 0.27, 0.052, 0.025, 10), light, 0.03]], { lift: 0.022, housing: grey, rim: grey });
    patch(1, 0, [[0.5, 0.31], [0.6, 0.31], [0.6, 0.34], [0.5, 0.34]], amber, 0.012);
    // The step behind the cab and two ribs pressed into the bed side.
    sidePatch(0, [[-0.19, 0.6], [-0.46, 0.6], [-0.46, 0.61], [-0.19, 0.61]], grey, 0.004);
    sideLine(0, [[-0.19, 0.572], [-0.46, 0.572]], 0.008, grey, 0.004);
    line(-1, 0, [[0.78, 0.33], [0.78, 0.44]], 0.004, black, 0.004);
  },
  interior: {
    trim: '#7d553a',
    dash: '#393b3d',
    headliner: '#cfc8b8',
    seatInsert: '#d3c8b1',
    wheel: { rim: 'round', hub: 'round', spokes: 'two', trim: 'accent' },
    dashForm: 'roll',
    clusterForm: 'round',
    seats: 'utility',
    rearSeats: 'bench',
    consoleForm: 'bench',
    doorCard: 'utility',
  },
};
