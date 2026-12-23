/** 2011 Saab 9-3 SportCombi: a clamshell hood whose edge runs along the flank, a rising window
 * line ending in an upright quarter light, and clear lamp columns beside a leaning tailgate. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.242, 0.622], [0.32, 0.606], [0.4, 0.57], [0.45, 0.532], [0.48, 0.492], [0.5, 0.452]],
    hoodSections: [
      { at: 0.242, lift: [[0, 0.084], [0.4, 0.078], [0.64, 0.056], [0.85, 0.024], [1, 0]] },
      { at: 0.38, lift: [[0, 0.066], [0.34, 0.058], [0.6, 0.04], [0.84, 0.018], [1, 0]] },
      { at: 0.5, lift: [[0, 0.042], [0.26, 0.036], [0.52, 0.02], [0.82, 0.006], [1, 0]] },
    ],
    belt: [[-0.466, 0.73], [-0.36, 0.71], [-0.2, 0.668], [-0.05, 0.64], [0.1, 0.622], [0.242, 0.62]],
    roof: [[-0.37, 0.915], [-0.25, 0.942], [-0.1, 0.957], [0.0, 0.955], [0.088, 0.925]],
    plan: [[-0.5, 0.88], [-0.42, 0.96], [-0.27, 1], [-0.1, 0.97], [0.12, 0.965], [0.3, 1], [0.4, 0.93], [0.5, 0.72]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.16, 0.985], [0.36, 1], [0.6, 0.985], [0.82, 0.93], [1, 0.84]] },
      { at: -0.28, knots: [[0, 0.95], [0.18, 0.985], [0.42, 1], [0.66, 0.99], [0.85, 0.94], [1, 0.87]] },
      { at: -0.06, knots: [[0, 0.93], [0.14, 0.985], [0.32, 0.99], [0.68, 1], [0.86, 0.965], [1, 0.9]] },
      { at: 0.12, knots: [[0, 0.93], [0.14, 0.985], [0.32, 0.99], [0.68, 1], [0.86, 0.965], [1, 0.91]] },
      { at: 0.32, knots: [[0, 0.95], [0.18, 0.985], [0.42, 1], [0.7, 0.99], [0.87, 0.945], [1, 0.885]] },
      { at: 0.5, knots: [[0, 0.94], [0.18, 0.985], [0.4, 1], [0.64, 0.985], [0.84, 0.94], [1, 0.88]] },
    ],
    nose: [[0.13, 0.09], [0.19, 0.03], [0.27, 0.006], [0.36, 0, 1], [0.41, 0.03], [0.46, 0.09]],
    tail: [[0.14, 0.14], [0.22, 0.02], [0.33, 0], [0.42, 0.012, 1], [0.46, 0.05], [0.6, 0.08], [0.72, 0.13]],
    windows: {
      outline: [[0.215, 0.6], [-0.325, 0.6], [-0.34, 0.76], [-0.315, 1], [0.21, 1]],
      posts: [[-0.028, -0.046, 0.08], [-0.182, -0.196, 0.11]],
      margin: 0.035,
      radius: 0.05,
      trim: 'chrome',
      trimEdge: 'lower',
      trimWidth: 0.012,
    },
  },
  omit: ['lamps', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    lamp,
    line,
    patch,
    ellipse,
    opening,
    bars,
    hoodLine,
    sideLine,
    materials: { black, light, amber, chrome, greyTrim },
  }) {
    // The clamshell's edge runs down the flank from the windshield to the lamps.
    sideLine(0, [[0.232, 0.588], [0.3, 0.578], [0.38, 0.548], [0.43, 0.518]], 0.007, black, 0.009);
    hoodLine([[0.62, 0.472], [0.3, 0.482], [0, 0.485]], 0.006, black);
    // Clear lamps: a brow of light over two round projectors, amber at the outer end.
    lamp(
      1,
      0,
      [[0.5, 0.4], [0.9, 0.378], [1.06, 0.39], [1.42, 0.5], [1.05, 0.488], [0.72, 0.466], [0.52, 0.452]],
      [
        [[[0.55, 0.44], [0.74, 0.452], [1.04, 0.472], [1.3, 0.488], [1.02, 0.46], [0.74, 0.441], [0.55, 0.428]], light],
        [[[0.62, 0.405], [0.72, 0.4], [0.77, 0.418], [0.7, 0.432], [0.62, 0.426]], chrome],
        [[[0.84, 0.4], [0.96, 0.396], [1.02, 0.424], [0.96, 0.442], [0.85, 0.435]], chrome],
        [[[1.12, 0.43], [1.32, 0.482], [1.14, 0.462]], amber],
      ],
      { rim: chrome },
    );
    // Three plain ports: a deep middle one and a lower one on each side, all with level bars.
    const middle = [[0, 0.455], [0.17, 0.455], [0.13, 0.345], [0, 0.345]],
      wing = [[0.26, 0.436], [0.46, 0.428], [0.38, 0.362], [0.22, 0.354]];
    for (const [port, count] of [[middle, 4], [wing, 3]]) {
      opening(1, 0, port, { lift: 0.008 });
      line(1, 0, port[0][0] ? [...port, port[0]] : port, 0.012, chrome, 0.018);
      bars(1, 0, port, count, 0.007, greyTrim, { lift: 0.014 });
    }
    // Round fog lamps in dark sockets.
    patch(1, 0, ellipse(0.8, 0.205, 0.075, 0.042, 10), black, 0.006);
    patch(1, 0, ellipse(0.8, 0.205, 0.048, 0.027, 8), light, 0.011);
    // Full-width lower intake, and the body crease over the tail's bumper.
    opening(1, 0, [[0, 0.225], [0.62, 0.225], [0.7, 0.17], [0, 0.165]]);
    bars(1, 0, [[0, 0.225], [0.62, 0.225], [0.7, 0.17], [0, 0.165]], 2, 0.008, black, { lift: 0.012 });
    line(-1, 0, [[0, 0.445], [0.98, 0.445], [1.2, 0.44]], 0.008, black, 0.004);
  },
  interior: {
    dashForm: 'cockpit',
    clusterForm: 'visor',
    seats: 'comfort',
    doorCard: 'sweep',
    consoleForm: 'tunnel',
    wheel: { hub: 'shield', spokes: 'three', trim: 'metal' },
    trim: '#cdc6b4',
    seatInsert: '#d8d2c2',
    lowerDash: '#b9b2a1',
  },
};
