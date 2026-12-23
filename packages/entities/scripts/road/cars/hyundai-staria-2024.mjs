/** 2024 Hyundai Staria: one curve from bumper to roof, no bonnet to speak of, huge side glass over
 * plain barrel sides, the lamps low in the corners of a wide grille and tall at the tail. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.39, 0.6], [0.43, 0.582], [0.468, 0.555], [0.5, 0.518]],
    hoodSections: [
      { at: 0.39, lift: [[0, 0.09], [0.4, 0.084], [0.7, 0.054], [0.88, 0.02], [1, 0]] },
      { at: 0.45, lift: [[0, 0.06], [0.4, 0.056], [0.7, 0.036], [0.88, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.035], [0.4, 0.032], [0.7, 0.02], [0.88, 0.008], [1, 0]] },
    ],
    belt: [[-0.488, 0.6], [-0.2, 0.6], [0.045, 0.594], [0.15, 0.572], [0.27, 0.55], [0.335, 0.547, 1], [0.39, 0.598]],
    deck: [[-0.5, 0.592], [-0.488, 0.6]],
    roof: [[-0.452, 0.93], [-0.32, 0.962], [-0.12, 0.979], [0.06, 0.974], [0.16, 0.952], [0.235, 0.918]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.1, 0.985], [0.3, 1], [0.55, 1], [0.76, 0.988], [0.9, 0.965], [1, 0.93]] },
      { at: -0.28, knots: [[0, 0.955], [0.1, 0.99], [0.3, 1], [0.55, 1], [0.76, 0.998], [0.9, 0.985], [1, 0.955]] },
      { at: 0, knots: [[0, 0.94], [0.1, 0.98], [0.3, 0.98], [0.55, 0.984], [0.76, 1], [0.9, 0.99], [1, 0.96]] },
      { at: 0.34, knots: [[0, 0.955], [0.1, 0.99], [0.3, 1], [0.55, 1], [0.76, 0.988], [0.9, 0.955], [1, 0.92]] },
      { at: 0.5, knots: [[0, 0.95], [0.1, 0.99], [0.3, 1], [0.55, 0.99], [0.76, 0.955], [0.9, 0.91], [1, 0.87]] },
    ],
    nose: [[0.104, 0.05], [0.13, 0.005], [0.17, 0], [0.3, 0.012], [0.42, 0.04], [0.5, 0.1], [0.55, 0.18]],
    tail: [[0.104, 0.04], [0.14, 0], [0.24, 0, 1], [0.25, 0.02, 1], [0.45, 0.025], [0.6, 0.05], [0.93, 0.06]],
    windows: {
      outline: [[0.342, 0.5, 0.01], [-0.433, 0.5, 0.11], [-0.42, 0.95, 0.11], [0.24, 0.95]],
      posts: [[0.285, 0.225, 0.05], [0.05, 0.043, 0.13], [-0.19, -0.193, 0.09]],
      margin: 0.042,
      frame: 0.026,
      quarter: 'body',
    },
  },
  omit: ['lamps', 'tail', 'rail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, hoodLine, hoodPatch, patch, quadMesh, kits, screenPoint, screens, mat, materials: { black, light, red, reversing, amber, chrome } }) {
    hoodLine([[0.95, 0.4], [0.93, 0.46], [0, 0.488]], 0.006, black);
    // The slim line under the hood's edge, lit only toward its ends.
    line(1, 0, [[0, 0.51], [0.6, 0.508], [0.98, 0.5]], 0.014, black, 0.01);
    line(1, 0, [[0.62, 0.508], [0.97, 0.5]], 0.007, light, 0.016);
    // A wide rounded grille of staggered dashes, square lamps let into its ends.
    opening(1, 0, [[0, 0.165], [0.9, 0.165], [0.99, 0.185], [1.05, 0.23], [1.06, 0.36], [1.0, 0.405], [0.9, 0.42], [0, 0.42]]);
    const dash = mat('grille-slat', '#6a7074', 0.5, 0.45);
    for (let i = 0; i < 7; i++) {
      const y = 0.185 + i * 0.0345;
      for (let u = i % 2 ? 0.075 : 0; u < (y < 0.235 || y > 0.39 ? 0.9 : 0.66); u += 0.15)
        line(1, u ? 0 : 1, [[u ? u - 0.05 : -0.05, y], [u + 0.05, y]], 0.011, dash, 0.014);
    }
    lamp(1, 0, [[0.72, 0.24], [1.0, 0.24], [1.0, 0.382], [0.72, 0.382]], [
      [[[0.745, 0.318], [0.975, 0.318], [0.975, 0.37], [0.745, 0.37]], chrome],
      [[[0.77, 0.329], [0.845, 0.329], [0.845, 0.36], [0.77, 0.36]], light, 0.03],
      [[[0.875, 0.329], [0.95, 0.329], [0.95, 0.36], [0.875, 0.36]], light, 0.03],
      [[[0.745, 0.272], [0.975, 0.272], [0.975, 0.306], [0.745, 0.306]], chrome],
      [[[0.745, 0.252], [0.975, 0.252], [0.975, 0.263], [0.745, 0.263]], amber],
    ], { rim: chrome, lift: 0.02 });
    line(1, 0, [[0, 0.142], [0.9, 0.142], [1.1, 0.158]], 0.014, chrome, 0.014);
    // Tail lamps stand the full height of the tailgate, up its glass and down to the bumper.
    lamp(-1, 0, [[0.84, 0.35], [1.03, 0.35], [0.99, 0.588], [0.84, 0.588]], [
      [[[0.86, 0.4], [1.01, 0.4], [0.965, 0.588], [0.865, 0.588]], red],
      [[[0.86, 0.358], [1.01, 0.358], [1.01, 0.392], [0.86, 0.392]], reversing],
    ]);
    for (const side of [1, -1]) {
      const at = (t, u, lift) => { const p = screenPoint(screens.rear, t, side * u); return [p[0], p[1], p[2] - lift]; };
      for (const [u0, u1, t0, t1, material, lift] of [[0.84, 1, 0, 0.94, black, 0.008], [0.87, 0.96, 0.02, 0.9, red, 0.014]])
        quadMesh(kits.rear, [0, 1, 2].map((i) => {
          const a = t0 + ((t1 - t0) * i) / 3, b = t0 + ((t1 - t0) * (i + 1)) / 3;
          return [at(a, u0, lift), at(a, u1, lift), at(b, u1, lift), at(b, u0, lift)];
        }), material, [0, 0.1, -1]);
    }
    patch(-1, 0, [[0, 0.49], [0.8, 0.49], [0.8, 0.592], [0, 0.592]], black, 0.006);
    hoodPatch([[0, -0.4995], [0.84, -0.4995], [0.84, -0.488], [0, -0.488]], black);
  },
  interior: {
    dashForm: 'arch',
    clusterForm: 'blade',
    seats: 'comfort',
    rearSeats: 'captain',
    doorCard: 'sweep',
    consoleForm: 'walk',
    trim: '#75685e',
    seatInsert: '#63574e',
    band: '#5d4a3d',
    wheel: { rim: 'flat', hub: 'round', spokes: 'four', trim: 'metal' },
  },
};
