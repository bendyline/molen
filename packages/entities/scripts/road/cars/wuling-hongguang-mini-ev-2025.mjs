/** 2025 Wuling Hongguang MINI EV: a soft egg of a car with a short round nose, big oval lamps
 * tipped outward, one rounded side window in a white roof and body-colour rear quarters. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.302, 0.65], [0.37, 0.636], [0.43, 0.604], [0.475, 0.564], [0.5, 0.52]],
    hoodSections: [
      { at: 0.302, lift: [[0, 0.06], [0.36, 0.055], [0.66, 0.038], [0.86, 0.018], [1, 0]] },
      { at: 0.42, lift: [[0, 0.085], [0.34, 0.068], [0.62, 0.04], [0.84, 0.016], [1, 0]] },
      { at: 0.5, lift: [[0, 0.045], [0.3, 0.038], [0.58, 0.02], [0.84, 0.006], [1, 0]] },
    ],
    belt: [[-0.454, 0.7], [-0.3, 0.692], [0, 0.67], [0.302, 0.648]],
    deck: [[-0.454, 0.7], [-0.48, 0.69], [-0.5, 0.66]],
    roof: [[-0.401, 0.905], [-0.28, 0.936], [-0.12, 0.952], [0, 0.948], [0.095, 0.912]],
    plan: [[-0.5, 0.88], [-0.42, 0.96], [-0.3, 1], [0, 0.99], [0.3, 1], [0.4, 0.965], [0.5, 0.93]],
    sections: [
      { at: -0.5, knots: [[0, 0.92], [0.16, 0.975], [0.4, 1], [0.64, 0.99], [0.84, 0.94], [1, 0.85]] },
      { at: -0.3, knots: [[0, 0.95], [0.16, 0.985], [0.4, 1], [0.64, 1], [0.84, 0.965], [1, 0.885]] },
      { at: 0, knots: [[0, 0.95], [0.14, 0.99], [0.34, 0.985], [0.62, 1], [0.84, 0.975], [1, 0.905]] },
      { at: 0.32, knots: [[0, 0.95], [0.16, 0.985], [0.4, 1], [0.64, 1], [0.84, 0.955], [1, 0.86]] },
      { at: 0.5, knots: [[0, 0.92], [0.16, 0.975], [0.4, 1], [0.64, 0.985], [0.84, 0.93], [1, 0.85]] },
    ],
    nose: [[0.13, 0.08], [0.2, 0.015], [0.28, 0], [0.36, 0.014], [0.45, 0.055], [0.52, 0.12]],
    tail: [[0.13, 0.09], [0.21, 0.012], [0.3, 0], [0.4, 0.012, 1], [0.415, 0.032, 1], [0.55, 0.05], [0.66, 0.1]],
    windows: {
      outline: [[0.21, 0.6, 0.03], [-0.345, 0.6, 0.1], [-0.338, 0.9, 0.12], [0.07, 1, 0.03]],
      posts: [[-0.072, -0.07, 0.085]],
      margin: 0.045,
      frame: 0.022,
      radius: 0.05,
      quarter: 'body',
      header: 'roof',
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, patch, hoodLine, ellipse, materials: { black, light, red, reversing, amber } }) {
    hoodLine([[0.86, 0.308], [0.8, 0.41], [0.56, 0.462], [0, 0.476]], 0.006, black);
    // Big ovals leaning outward at the top, a plain light arc under one lens.
    const tipped = (cu, cy, rx, ry, n = 18, k = 0.16) => ellipse(0, 0, rx, ry, n).map(([u, y]) => [cu + u, cy + y + u * k]);
    lamp(1, 0, tipped(0.9, 0.478, 0.29, 0.09), [
      [tipped(0.82, 0.468, 0.05, 0.026, 10), reversing, 0.02],
      [tipped(0.97, 0.492, 0.05, 0.026, 10), reversing, 0.02],
      [tipped(1.1, 0.518, 0.022, 0.012, 6), amber, 0.02],
    ]);
    line(1, 0, tipped(0.9, 0.478, 0.25, 0.074), 0.013, light, 0.02, true);
    // Charging lid on the nose and a dark lip under a plain bumper.
    line(1, 0, [[0, 0.4], [0.24, 0.402], [0.26, 0.42], [0.24, 0.468], [0, 0.47]], 0.004, black, 0.004);
    patch(1, 0, [[0, 0.16], [0.62, 0.162], [0.74, 0.185], [0.66, 0.195], [0, 0.19]], black, 0.01);
    // Rounded square lamps set into the quarters.
    lamp(-1, 0, [[0.74, 0.5], [0.8, 0.486], [1.1, 0.494], [1.18, 0.52], [1.2, 0.63], [1.1, 0.652], [0.76, 0.648], [0.71, 0.62]], [
      [[[0.75, 0.512], [1.08, 0.508], [1.15, 0.53], [1.16, 0.62], [1.08, 0.638], [0.75, 0.634]], red],
      [[[0.84, 0.545], [1.02, 0.545], [1.02, 0.6], [0.84, 0.6]], black, 0.02],
      [[[0.87, 0.557], [0.99, 0.557], [0.99, 0.588], [0.87, 0.588]], reversing, 0.024],
    ]);
    line(-1, 0, [[0.68, 0.68], [0.68, 0.44], [0.6, 0.41], [0, 0.405]], 0.005, black, 0.004);
    patch(-1, 0, [[0, 0.158], [0.78, 0.16], [0.7, 0.2], [0, 0.198]], black, 0.01);
    patch(-1, 0, [[0.8, 0.27], [0.98, 0.274], [0.98, 0.29], [0.8, 0.286]], red, 0.007);
  },
  interior: {
    wheel: { rim: 'round', hub: 'round', spokes: 'two', trim: 'none' },
    seats: 'retro',
    rearSeats: 'bench',
    dashForm: 'roll',
    consoleForm: 'low',
    doorCard: 'minimal',
    seatStitch: '#b8a58f',
  },
};
