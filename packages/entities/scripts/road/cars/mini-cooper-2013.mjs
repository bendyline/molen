/** 2013 MINI Cooper: short overhangs, a domed hood holding big round lamps, an upright cab
 * glazed right round under a flat contrast roof and thick black wheel-arch lips. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.215, 0.655], [0.3, 0.642], [0.38, 0.602], [0.44, 0.584], [0.475, 0.572], [0.5, 0.545]],
    hoodSections: [
      { at: 0.215, lift: [[0, 0.085], [0.38, 0.076], [0.64, 0.056], [0.84, 0.03], [1, 0]] },
      { at: 0.36, lift: [[0, 0.09], [0.36, 0.08], [0.6, 0.056], [0.82, 0.03], [1, 0]] },
      { at: 0.46, lift: [[0, 0.075], [0.34, 0.064], [0.58, 0.04], [0.8, 0.02], [1, 0]] },
      { at: 0.5, lift: [[0, 0.05], [0.32, 0.042], [0.56, 0.026], [0.78, 0.012], [1, 0]] },
    ],
    belt: [[-0.425, 0.682], [-0.2, 0.67], [0, 0.661], [0.215, 0.653]],
    deck: [[-0.425, 0.682], [-0.5, 0.645]],
    roof: [[-0.383, 0.922], [-0.25, 0.945], [-0.1, 0.956], [0.01, 0.956], [0.075, 0.935]],
    plan: [[-0.5, 0.86], [-0.42, 0.965], [-0.34, 1], [-0.1, 0.975], [0.12, 0.975], [0.31, 1], [0.42, 0.93], [0.5, 0.82]],
    sections: [
      { at: -0.5, knots: [[0, 0.92], [0.14, 0.97], [0.36, 1], [0.56, 0.99], [0.74, 0.95], [0.9, 0.91], [1, 0.87]] },
      { at: -0.34, knots: [[0, 0.95], [0.14, 0.985], [0.36, 1], [0.58, 1], [0.76, 0.975], [0.9, 0.93], [1, 0.875]] },
      { at: -0.1, knots: [[0, 0.95], [0.14, 0.985], [0.34, 0.992], [0.56, 1], [0.76, 0.985], [0.9, 0.95], [1, 0.9]] },
      { at: 0.14, knots: [[0, 0.95], [0.14, 0.985], [0.34, 0.992], [0.56, 1], [0.76, 0.985], [0.9, 0.95], [1, 0.9]] },
      { at: 0.31, knots: [[0, 0.95], [0.14, 0.985], [0.36, 1], [0.58, 1], [0.76, 0.975], [0.9, 0.92], [1, 0.85]] },
      { at: 0.5, knots: [[0, 0.93], [0.14, 0.98], [0.36, 1], [0.58, 1], [0.76, 0.965], [0.9, 0.9], [1, 0.82]] },
    ],
    nose: [[0.14, 0.08], [0.2, 0.012], [0.26, 0], [0.35, 0.004, 1], [0.365, 0.02], [0.44, 0.04], [0.52, 0.095], [0.6, 0.19]],
    tail: [[0.14, 0.08], [0.21, 0.01], [0.28, 0], [0.4, 0.004, 1], [0.415, 0.035, 1], [0.5, 0.07], [0.6, 0.125], [0.67, 0.19]],
    windows: {
      outline: [[0.205, 0.6], [-0.418, 0.6], [-0.38, 1], [0.065, 1]],
      posts: [[-0.158, -0.15, 0.1]],
      quarter: 'black',
      margin: 0.03,
      radius: 0.03,
      frame: 0.022,
      trim: 'chrome',
      trimEdge: 'lower',
      trimWidth: 0.014,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, opening, bars, line, patch, ellipse, materials: { black, light, polished, chrome, amber, red, reversing, greyTrim } }) {
    // Big upright round lamps in bright rims, an indicator at the foot of each.
    const eye = (y, rx, ry, n) => ellipse(0.86, y, rx, ry, n).map(([u, v]) => [u + (v - 0.49) * 0.4, v]);
    lamp(1, 0, eye(0.482, 0.2, 0.08, 18), [
      [eye(0.482, 0.172, 0.068, 18), greyTrim, 0.024],
      [eye(0.493, 0.108, 0.043, 14), light, 0.038],
      [eye(0.435, 0.068, 0.013, 10), amber, 0.034],
    ], { rim: polished, housing: polished, lift: 0.018 });
    // A wide mouth with rounded ends and level bright bars.
    opening(1, 0, [[0, 0.372], [0.42, 0.374], [0.54, 0.394], [0.56, 0.418], [0.46, 0.452], [0.3, 0.468], [0, 0.474]], { lift: 0.01 });
    line(1, 0, [[0, 0.369], [0.42, 0.371], [0.545, 0.392], [0.567, 0.418], [0.465, 0.455], [0.3, 0.471], [0, 0.477]], 0.013, polished, 0.018);
    bars(1, 0, [[0, 0.382], [0.42, 0.384], [0.53, 0.4], [0.54, 0.416], [0.44, 0.444], [0.3, 0.458], [0, 0.464]], 4, 0.009, polished, { lift: 0.018 });
    // Bumper: plate shelf seam, one slim framed slot and round fog lamps.
    line(1, 0, [[0, 0.352], [1.06, 0.352]], 0.006, black, 0.005);
    opening(1, 0, [[0, 0.205], [0.5, 0.205], [0.56, 0.226], [0.5, 0.25], [0, 0.25]], { lift: 0.008 });
    line(1, 0, [[0, 0.203], [0.5, 0.203], [0.567, 0.226], [0.5, 0.252], [0, 0.252]], 0.008, chrome, 0.014);
    for (const side of [1, -1])
      lamp(1, side, ellipse(0.82, 0.3, 0.082, 0.044, 14), [[ellipse(0.82, 0.3, 0.056, 0.03, 12), light]], { lift: 0.014, rim: polished });
    // Upright tail lamps in bright frames.
    lamp(-1, 0, [[0.78, 0.468], [1.02, 0.464], [1.1, 0.48], [1.08, 0.61], [1, 0.626], [0.8, 0.622]], [
      [[[0.81, 0.48], [1.01, 0.477], [1.075, 0.488], [1.058, 0.602], [0.99, 0.614], [0.825, 0.61]], red],
      [[[0.855, 0.53], [1.0, 0.529], [0.995, 0.562], [0.86, 0.562]], amber, 0.022],
      [[[0.85, 0.492], [1.01, 0.49], [1.0, 0.517], [0.855, 0.518]], reversing, 0.022],
    ], { housing: polished, rim: polished });
    // Tailgate shut line, the bright grip over the plate and one low fog lamp.
    line(-1, 0, [[0, 0.404], [1.2, 0.404]], 0.006, black, 0.005);
    line(-1, 0, [[0, 0.598], [0.36, 0.594]], 0.022, polished, 0.016);
    patch(-1, 1, [[-0.13, 0.252], [0.13, 0.252], [0.13, 0.284], [-0.13, 0.284]], red, 0.01);
  },
  interior: {
    wheel: { rim: 'round', hub: 'round', spokes: 'three', trim: 'gloss' },
    seats: 'retro',
    dashForm: 'roll',
    consoleForm: 'low',
    doorCard: 'retro',
    clusterForm: 'round',
  },
};
