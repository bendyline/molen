/** 2025 Kia Sportage: a low wide nose filled by grille and lamps, a chrome window line that runs
 * level and then flicks up into a pointed rear window, and hips that swell over the rear wheels. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.25, 0.668], [0.34, 0.645], [0.42, 0.603], [0.465, 0.56], [0.5, 0.505]],
    hoodSections: [
      { at: 0.25, lift: [[0, 0.056], [0.34, 0.052], [0.5, 0.034], [0.84, 0.03], [1, 0]] },
      { at: 0.4, lift: [[0, 0.062], [0.3, 0.058], [0.46, 0.036], [0.84, 0.032], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.24, 0.028], [0.4, 0.014], [0.84, 0.01], [1, 0]] },
    ],
    belt: [[-0.466, 0.755], [-0.36, 0.755], [-0.24, 0.722], [-0.05, 0.692], [0.25, 0.666]],
    deck: [[-0.5, 0.725], [-0.466, 0.755]],
    roof: [[-0.39, 0.89], [-0.28, 0.925], [-0.12, 0.952], [0.0, 0.95], [0.06, 0.93]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.12, 0.98], [0.32, 1], [0.56, 0.995], [0.76, 0.98], [0.9, 0.93], [1, 0.87]] },
      { at: -0.33, knots: [[0, 0.94], [0.12, 0.985], [0.32, 1], [0.56, 1], [0.78, 1], [0.9, 0.95], [1, 0.89]] },
      { at: -0.17, knots: [[0, 0.93], [0.12, 0.985], [0.36, 0.945], [0.5, 0.962], [0.78, 0.985], [0.9, 0.955], [1, 0.91]] },
      { at: 0.1, knots: [[0, 0.93], [0.1, 0.985], [0.2, 0.95], [0.5, 0.972], [0.8, 0.992], [0.9, 0.96], [1, 0.92]] },
      { at: 0.32, knots: [[0, 0.94], [0.1, 0.985], [0.3, 1], [0.56, 1], [0.8, 0.99], [0.9, 0.945], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.93], [0.1, 0.98], [0.3, 1], [0.56, 1], [0.78, 0.985], [0.9, 0.94], [1, 0.89]] },
    ],
    nose: [[0.14, 0.1], [0.19, 0.02], [0.28, 0], [0.35, 0.01, 1], [0.37, 0.035, 1], [0.47, 0.03], [0.5, 0.05], [0.54, 0.12]],
    tail: [[0.16, 0.12], [0.22, 0.02], [0.34, 0, 1], [0.37, 0.05, 1], [0.52, 0.1], [0.62, 0.06], [0.72, 0.02]],
    windows: {
      quarter: 'body',
      header: 'body',
      outline: [[0.225, 0.6, 0], [-0.23, 0.6, 0.12], [-0.392, 0.812, 0], [-0.33, 0.888, 0.1], [-0.17, 1], [0.2, 1]],
      posts: [[-0.045, -0.055, 0.1], [-0.226, -0.196, 0.045]],
      radius: 0.03,
      margin: 0.05,
      trim: 'chrome',
      trimEdge: 'lower',
      trimWidth: 0.02,
    },
  },
  omit: ['lamps', 'tail'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, patch, glassPatch, sidePatch, hoodLine, materials: { black, light, red, reversing, amber, chrome, polished } }) {
    hoodLine([[0.88, 0.26], [0.86, 0.4], [0.72, 0.47], [0, 0.484]], 0.006, black);
    // A black brow over the grille joins the lamps.
    patch(1, 0, [[0, 0.508], [0.78, 0.508], [0.8, 0.524], [0, 0.528]], black, 0.008);
    // Tall lamps standing back from the grille's ends, a slanted running light on the inner edge.
    lamp(1, 0, [[0.86, 0.36], [1.0, 0.375], [1.16, 0.44], [1.24, 0.505], [1.0, 0.528], [0.78, 0.522], [0.78, 0.49]], [
      [[[0.815, 0.498], [0.905, 0.372], [0.935, 0.374], [0.845, 0.502]], light],
      [[[0.92, 0.468], [1.0, 0.468], [1.0, 0.505], [0.9, 0.503]], chrome],
      [[[0.965, 0.412], [1.04, 0.42], [1.04, 0.456], [0.94, 0.456]], chrome],
      [[[1.09, 0.468], [1.15, 0.468], [1.19, 0.496], [1.09, 0.501]], amber],
    ]);
    // Notched tail lamps pointing out along the hips, joined by a thin line.
    lamp(-1, 0, [[0.52, 0.6], [0.78, 0.55], [1.0, 0.545], [1.16, 0.58], [1.42, 0.65], [1.36, 0.672], [1.0, 0.674], [0.5, 0.66]], [
      [[[0.54, 0.64], [1.0, 0.65], [1.36, 0.656], [1.33, 0.666], [1.0, 0.668], [0.54, 0.654]], red],
      [[[0.8, 0.565], [1.0, 0.556], [1.14, 0.588], [1.3, 0.632], [1.02, 0.636], [0.84, 0.63]], red],
      [[[0.58, 0.602], [0.74, 0.572], [0.78, 0.625], [0.57, 0.628]], reversing],
    ]);
    patch(-1, 0, [[0, 0.645], [0.52, 0.638], [0.52, 0.648], [0, 0.655]], black, 0.008);
    // The bright strip climbing along the sill into the rear arch.
    sidePatch(0, [[0.185, 0.235], [-0.195, 0.286], [-0.195, 0.306], [0.0, 0.288], [0.185, 0.242]], polished, 0.012);
    // A bright blade closing the window's point.
    glassPatch(0, [[-0.322, 0.776], [-0.402, 0.81], [-0.332, 0.898], [-0.318, 0.9]], polished, 0.008);
  },
  interior: {
    wheel: { rim: 'flat', hub: 'round', spokes: 'split', trim: 'metal' },
    dashForm: 'cockpit',
    clusterForm: 'blade',
    seats: 'bucket',
    doorCard: 'sweep',
    consoleForm: 'bridge',
  },
};
