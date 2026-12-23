/** 2024 Hyundai Casper Electric: a stubby upright crossover on squared black arches, a wide
 * painted post between two separate side windows, slim dashes of light over big round lamps. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.3, 0.65], [0.38, 0.632], [0.45, 0.602], [0.485, 0.572], [0.5, 0.54]],
    hoodSections: [
      { at: 0.3, lift: [[0, 0.055], [0.44, 0.05], [0.58, 0.032], [0.86, 0.022], [1, 0]] },
      { at: 0.42, lift: [[0, 0.055], [0.44, 0.05], [0.58, 0.03], [0.86, 0.02], [1, 0]] },
      { at: 0.5, lift: [[0, 0.022], [0.44, 0.02], [0.6, 0.012], [0.86, 0.006], [1, 0]] },
    ],
    belt: [[-0.463, 0.7], [-0.28, 0.69], [-0.06, 0.66], [0.3, 0.645]],
    deck: [[-0.463, 0.7], [-0.485, 0.692], [-0.5, 0.67]],
    roof: [[-0.38, 0.938], [-0.25, 0.958], [-0.05, 0.968], [0.08, 0.962], [0.155, 0.94]],
    plan: [[-0.5, 0.9], [-0.42, 0.965], [-0.33, 1], [-0.1, 0.96], [0.12, 0.96], [0.32, 1], [0.43, 0.955], [0.5, 0.86]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.16, 0.985], [0.4, 1], [0.66, 0.985], [0.82, 0.945], [0.92, 0.89], [1, 0.84]] },
      { at: -0.33, knots: [[0, 0.96], [0.18, 1], [0.44, 1], [0.7, 0.99], [0.8, 0.945], [0.92, 0.905], [1, 0.86]] },
      { at: -0.1, knots: [[0, 0.98], [0.12, 0.995], [0.3, 0.965], [0.6, 0.985], [0.82, 1], [0.92, 0.965], [1, 0.92]] },
      { at: 0.12, knots: [[0, 0.98], [0.12, 0.995], [0.3, 0.965], [0.6, 0.985], [0.82, 1], [0.92, 0.965], [1, 0.92]] },
      { at: 0.32, knots: [[0, 0.96], [0.18, 1], [0.44, 1], [0.7, 0.995], [0.82, 0.96], [0.92, 0.92], [1, 0.87]] },
      { at: 0.5, knots: [[0, 0.94], [0.16, 0.985], [0.4, 1], [0.66, 0.99], [0.82, 0.965], [0.92, 0.935], [1, 0.9]] },
    ],
    nose: [[0.14, 0.05], [0.18, 0, 1], [0.27, 0, 1], [0.29, 0.03, 1], [0.46, 0.05, 1], [0.54, 0.075]],
    tail: [[0.14, 0.06], [0.19, 0, 1], [0.27, 0, 1], [0.29, 0.03, 1], [0.44, 0.03, 1], [0.46, 0.05, 1], [0.6, 0.06], [0.67, 0.085]],
    windows: {
      outline: [[0.262, 0.6, 0.02], [-0.262, 0.6, 0.03], [-0.332, 0.76, 0.03], [-0.29, 1, 0.03], [0.14, 1]],
      posts: [[-0.062, -0.052, 0.15, 'body'], [-0.262, -0.236, 0.05]],
      margin: 0.045,
      radius: 0.03,
      quarter: 'body',
      header: 'body',
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance', 'handles'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, bars, patch, block, hoodLine, sideBlock, sidePatch, glassPatch, ellipse, materials: { black, light, red, reversing, amber, chrome, paint, greyTrim } }) {
    hoodLine([[0.88, 0.31], [0.88, 0.44], [0.84, 0.488], [0, 0.492]], 0.006, black);
    // Front handles on the skin; the rear ones are pads in the window's trailing corner.
    sidePatch(0, [[-0.012, 0.572], [0.03, 0.572], [0.03, 0.602], [-0.012, 0.602]], black, 0.004);
    sideBlock(0, [[-0.02, 0.584], [0.036, 0.584], [0.036, 0.598], [-0.02, 0.598]], paint, 0.026);
    glassPatch(0, [[-0.262, 0.7], [-0.312, 0.752], [-0.288, 0.9], [-0.244, 0.9]], black, 0.004);
    // A black band across the nose's edge with three plain dashes of light at each end.
    patch(1, 0, [[0, 0.462], [0.98, 0.466], [1.02, 0.52], [0, 0.522]], black, 0.008);
    for (const u of [0.4, 0.59, 0.78]) patch(1, 0, [[u, 0.484], [u + 0.16, 0.484], [u + 0.16, 0.504], [u, 0.504]], light, 0.014);
    // Round lamps joined by a gloss panel.
    patch(1, 0, [[0, 0.3], [0.72, 0.3], [0.78, 0.34], [0.78, 0.41], [0.72, 0.445], [0, 0.445]], black, 0.008);
    lamp(1, 0, ellipse(0.83, 0.372, 0.155, 0.078, 18), [
      [[[0.76, 0.375], [0.9, 0.375], [0.9, 0.398], [0.76, 0.398]], reversing, 0.024],
      [[[0.76, 0.344], [0.9, 0.344], [0.9, 0.366], [0.76, 0.366]], chrome, 0.024],
    ]);
    line(1, 0, ellipse(0.83, 0.372, 0.122, 0.061, 18), 0.013, light, 0.022, true);
    // Lower mouth framed by a bright guard that turns up at both corners.
    const mouth = [[0, 0.185], [0.62, 0.185], [0.74, 0.265], [0, 0.265]];
    opening(1, 0, mouth, { lift: 0.024 });
    bars(1, 0, mouth, 3, 0.006, greyTrim, { lift: 0.028 });
    block(1, 0, [[0, 0.155], [0.66, 0.155], [0.92, 0.2], [0.98, 0.275], [0.8, 0.27], [0.64, 0.182], [0, 0.182]], chrome, 0.034);
    // The rear glass runs into a black band with a plain bar of light at each end.
    patch(-1, 0, [[0, 0.605], [0.8, 0.605], [0.86, 0.665], [0, 0.668]], black, 0.008);
    patch(-1, 0, [[0.34, 0.624], [0.77, 0.624], [0.79, 0.65], [0.34, 0.65]], red, 0.013);
    line(-1, 0, [[0.86, 0.66], [0.8, 0.5], [0.62, 0.45], [0, 0.448]], 0.005, black, 0.004);
    // Round signal lamps in the dark bumper, a bright guard under the plate.
    lamp(-1, 0, ellipse(0.86, 0.365, 0.125, 0.063, 16), [
      [[[0.82, 0.372], [0.9, 0.372], [0.9, 0.386], [0.82, 0.386]], amber, 0.032],
      [[[0.82, 0.344], [0.9, 0.344], [0.9, 0.358], [0.82, 0.358]], reversing, 0.032],
    ], { lift: 0.022 });
    line(-1, 0, ellipse(0.86, 0.365, 0.098, 0.049, 16), 0.012, red, 0.032, true);
    block(-1, 0, [[0, 0.155], [0.7, 0.155], [0.94, 0.215], [0.96, 0.262], [0.78, 0.255], [0.66, 0.19], [0, 0.19]], chrome, 0.034);
  },
  interior: {
    wheel: { rim: 'flat', hub: 'wide', spokes: 'two', trim: 'none' },
    seats: 'shell',
    rearSeats: 'split',
    dashForm: 'shelf',
    clusterForm: 'blade',
    consoleForm: 'bench',
    doorCard: 'minimal',
    seatStitch: '#7d8a4e',
  },
};
