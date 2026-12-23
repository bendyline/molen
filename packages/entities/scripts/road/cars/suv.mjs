/** Bendy SUV: the house brand's own family box. A pale floating roof on black pillars, one painted
 * pillar leaning back against the slope of the rear window, a dark glass corner behind it, and
 * round-cornered lamps joined by one thin line of light. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.245, 0.655], [0.35, 0.65], [0.43, 0.63], [0.475, 0.6], [0.5, 0.555]],
    hoodSections: [
      { at: 0.245, lift: [[0, 0.05], [0.4, 0.048], [0.66, 0.036], [0.88, 0.02], [1, 0]] },
      { at: 0.42, lift: [[0, 0.05], [0.4, 0.047], [0.66, 0.034], [0.88, 0.018], [1, 0]] },
      { at: 0.5, lift: [[0, 0.026], [0.4, 0.024], [0.66, 0.016], [0.88, 0.006], [1, 0]] },
    ],
    belt: [[-0.478, 0.665], [-0.2, 0.655], [0.245, 0.651]],
    deck: [[-0.5, 0.655], [-0.478, 0.665]],
    roof: [[-0.4, 0.915], [-0.28, 0.942], [-0.08, 0.96], [0.0, 0.957], [0.05, 0.932]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.14, 0.985], [0.4, 1], [0.6, 0.995], [0.8, 0.965], [0.92, 0.925], [1, 0.88]] },
      { at: -0.3, knots: [[0, 0.94], [0.14, 0.985], [0.4, 1], [0.6, 1], [0.8, 0.98], [0.92, 0.94], [1, 0.9]] },
      { at: -0.1, knots: [[0, 0.93], [0.14, 0.98], [0.3, 0.97], [0.56, 0.985], [0.78, 0.985], [0.92, 0.945], [1, 0.905]] },
      { at: 0.1, knots: [[0, 0.93], [0.14, 0.98], [0.3, 0.97], [0.56, 0.985], [0.78, 0.985], [0.92, 0.945], [1, 0.905]] },
      { at: 0.31, knots: [[0, 0.94], [0.14, 0.985], [0.4, 1], [0.6, 1], [0.8, 0.98], [0.92, 0.94], [1, 0.89]] },
      { at: 0.5, knots: [[0, 0.94], [0.14, 0.985], [0.4, 1], [0.6, 0.995], [0.8, 0.975], [0.92, 0.94], [1, 0.89]] },
    ],
    nose: [[0.16, 0.1], [0.22, 0.02], [0.32, 0], [0.42, 0.006], [0.52, 0.03], [0.58, 0.08]],
    tail: [[0.17, 0.11, 1], [0.24, 0.012, 1], [0.34, 0, 1], [0.36, 0.035], [0.52, 0.045], [0.66, 0.07]],
    windows: {
      outline: [[0.23, 0.6], [-0.43, 0.6, 0.06], [-0.375, 0.895, 0.06], [-0.33, 1], [0.21, 1]],
      posts: [[-0.045, -0.052, 0.1], [-0.243, -0.285, 0.2, 'body']],
      quarter: 'black',
      header: 'roof',
      radius: 0.05,
      margin: 0.04,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, opening, bars, line, patch, hoodLine, sidePatch, ellipse, materials: { black, light, red, reversing, amber, chrome } }) {
    hoodLine([[0.86, 0.255], [0.85, 0.42], [0.76, 0.468], [0, 0.482]], 0.006, black);
    // One thin line of light from lamp to lamp, over round-cornered blocks with two round beams.
    patch(1, 0, [[0, 0.548], [0.7, 0.548], [0.7, 0.566], [0, 0.566]], black, 0.008);
    line(1, 0, [[0, 0.557], [0.74, 0.557]], 0.008, light, 0.016);
    lamp(1, 0, [[0.66, 0.485], [0.69, 0.468], [1.06, 0.468], [1.12, 0.49], [1.13, 0.55], [1.08, 0.57], [0.69, 0.57], [0.66, 0.555]], [
      [ellipse(0.79, 0.514, 0.05, 0.029, 12), chrome],
      [ellipse(0.94, 0.514, 0.05, 0.029, 12), chrome],
      [[[0.7, 0.553], [1.09, 0.553], [1.09, 0.561], [0.7, 0.561]], light],
      [[[1.03, 0.482], [1.09, 0.488], [1.1, 0.54], [1.03, 0.54]], amber],
    ]);
    // The breathing slot, low and round-ended.
    const mouth = [[0, 0.33], [0.62, 0.33], [0.68, 0.35], [0.68, 0.39], [0.62, 0.41], [0, 0.41]];
    opening(1, 0, mouth);
    bars(1, 0, [[0, 0.335], [0.64, 0.335], [0.64, 0.405], [0, 0.405]], 7, 0.006, chrome, { way: 'v', lift: 0.01 });
    // The tail repeats the face: two red lines in round-cornered blocks, joined by a dark band.
    patch(-1, 0, [[0, 0.568], [0.7, 0.568], [0.7, 0.6], [0, 0.6]], black, 0.008);
    lamp(-1, 0, [[0.62, 0.53], [0.65, 0.512], [1.05, 0.512], [1.13, 0.53], [1.14, 0.6], [1.08, 0.618], [0.65, 0.618], [0.62, 0.602]], [
      [[[0.65, 0.59], [1.1, 0.59], [1.1, 0.606], [0.65, 0.606]], red],
      [[[0.65, 0.524], [1.09, 0.524], [1.1, 0.54], [0.65, 0.54]], red],
      [[[0.68, 0.552], [0.84, 0.552], [0.84, 0.578], [0.68, 0.578]], reversing],
      [[[0.88, 0.552], [1.08, 0.552], [1.08, 0.578], [0.88, 0.578]], amber],
    ]);
    line(-1, 0, [[0, 0.584], [0.64, 0.584]], 0.007, red, 0.014);
    // Cladding that rises a step ahead of the rear wheel.
    sidePatch(0, [[0.2, 0.15], [0.2, 0.235], [-0.12, 0.235], [-0.15, 0.275], [-0.2, 0.275], [-0.2, 0.15]], black, 0.008);
  },
  interior: {
    layout: 'bendy-family',
    wheel: { rim: 'square', hub: 'small', spokes: 'two', trim: 'accent' },
    dashForm: 'shelf',
    clusterForm: 'blade',
    seats: 'lounge',
    rearSeats: 'split',
    doorCard: 'sweep',
    consoleForm: 'walk',
  },
};
