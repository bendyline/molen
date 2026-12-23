/** 2019 Mercedes-Benz Sprinter: a rounded nose running up into a raked windshield, a high roof
 * swept back from it, a small door window over a falling sill and long pressed blind sides. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.362, 0.52], [0.42, 0.494], [0.46, 0.463], [0.485, 0.442], [0.5, 0.42]],
    hoodSections: [
      { at: 0.362, lift: [[0, 0.075], [0.4, 0.07], [0.68, 0.052], [0.87, 0.02], [1, 0]] },
      { at: 0.44, lift: [[0, 0.062], [0.4, 0.056], [0.68, 0.036], [0.87, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.04], [0.4, 0.034], [0.68, 0.018], [0.87, 0.006], [1, 0]] },
    ],
    belt: [[-0.492, 0.545], [-0.16, 0.55], [0.15, 0.558, 1], [0.285, 0.51], [0.335, 0.486, 1], [0.362, 0.514]],
    deck: [[-0.5, 0.545], [-0.492, 0.545]],
    roof: [[-0.482, 0.955], [-0.4, 0.97], [-0.15, 0.979], [0.05, 0.978], [0.243, 0.95]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.1, 0.985], [0.3, 1], [0.5, 1], [0.7, 0.995], [0.9, 0.985], [1, 0.975]] },
      { at: -0.28, knots: [[0, 0.955], [0.1, 0.99], [0.3, 1], [0.5, 1], [0.7, 0.998], [0.9, 0.988], [1, 0.978]] },
      { at: 0.02, knots: [[0, 0.95], [0.1, 0.985], [0.3, 0.99], [0.5, 0.986], [0.7, 0.988], [0.9, 0.998], [1, 0.978]] },
      { at: 0.33, knots: [[0, 0.955], [0.1, 0.99], [0.3, 1], [0.5, 1], [0.7, 0.99], [0.9, 0.955], [1, 0.915]] },
      { at: 0.5, knots: [[0, 0.95], [0.1, 0.99], [0.3, 1], [0.5, 0.99], [0.7, 0.965], [0.9, 0.92], [1, 0.87]] },
    ],
    nose: [[0.11, 0.09], [0.15, 0.015], [0.2, 0], [0.28, 0.012, 1], [0.29, 0.03, 1], [0.35, 0.045], [0.41, 0.085], [0.46, 0.17]],
    tail: [[0.11, 0], [0.196, 0, 1], [0.202, 0.05, 1], [0.5, 0.055], [0.97, 0.09]],
    windows: {
      outline: [[0.342, 0.45, 0.01], [0.163, 0.45, 0.1], [0.152, 0.8, 0.09], [0.25, 0.8, 0.14]],
      posts: [[0.292, 0.262, 0.045]],
      frame: 0.028,
      margin: 0.05,
    },
  },
  omit: ['lamps', 'tail', 'rail', 'grille'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, opening, bars, hoodLine, sideLine, glassLine, glassPoint, shrink, L, H, quadMesh, kits, mat, materials: { paint, black, light, red, reversing, amber, chrome } }) {
    hoodLine([[0.95, 0.37], [0.9, 0.44], [0.72, 0.476], [0, 0.489]], 0.007, black);
    // Door shuts carried up the blind side, and the slide rail on the quarter.
    glassLine(0, [[0.145, 0.56], [0.136, 0.8], [0.15, 0.84], [0.225, 0.842]], 0.007, black, 0.005);
    glassLine(0, [[0.122, 0.56], [0.116, 0.955]], 0.006, black, 0.005);
    sideLine(0, [[0.122, 0.552], [0.124, 0.13]], 0.006, black);
    glassLine(0, [[-0.16, 0.555], [-0.16, 0.955]], 0.007, black, 0.005);
    sideLine(0, [[-0.165, 0.524], [-0.42, 0.522]], 0.045, black, 0.004);
    sideLine(0, [[-0.165, 0.524], [-0.42, 0.522]], 0.02, chrome, 0.012);
    // One long pressing on the sliding door, one on the quarter, under a ridge along the roof.
    for (const [z0, z1] of [[0.106, -0.15], [-0.172, -0.46]])
      for (const side of [1, -1]) {
        const ring = [[z0 - 0.012, 0.572], [z1, 0.572], [z1, 0.815], [z0, 0.82]], inner = shrink(ring, 0.011, L / H);
        const foot = ring.map((p) => glassPoint(side, p, 0)), face = inner.map((p) => glassPoint(side, p, 0.012));
        quadMesh(kits.shell, ring.map((_, i) => [foot[i], foot[(i + 1) % 4], face[(i + 1) % 4], face[i]]), paint, [side, 0, 0]);
        quadMesh(kits.shell, [face], paint, [side, 0, 0]);
      }
    glassLine(0, [[0.1, 0.9], [-0.47, 0.89]], 0.022, paint, 0.012);
    // A plain dark grille of broad slats between the lamps.
    const slat = mat('grille-slat', '#3a4043', 0.05, 0.8);
    const port = [[0, 0.268], [0.46, 0.268], [0.6, 0.31], [0.64, 0.4], [0.58, 0.412], [0, 0.418]];
    opening(1, 0, port, { trim: slat, trimWidth: 0.01 });
    bars(1, 0, [[0, 0.28], [0.45, 0.28], [0.58, 0.32], [0.6, 0.4], [0, 0.406]], 4, 0.018, slat, { lift: 0.018 });
    lamp(1, 0, [[0.66, 0.318], [0.94, 0.312], [1.1, 0.338], [1.36, 0.43], [1.2, 0.432], [0.96, 0.416], [0.69, 0.404]], [
      [[[0.69, 0.327], [0.92, 0.322], [1.06, 0.344], [1.24, 0.415], [0.96, 0.405], [0.71, 0.394]], chrome],
      [[[0.76, 0.336], [0.9, 0.334], [0.92, 0.384], [0.78, 0.38]], light, 0.02],
      [[[1.12, 0.372], [1.2, 0.396], [1.26, 0.42], [1.14, 0.408]], amber, 0.02],
    ]);
    // Tall narrow corner lamps, wider at the foot.
    lamp(-1, 0, [[0.86, 0.29], [1.12, 0.285], [1.13, 0.5], [1.05, 0.525], [0.9, 0.515]], [
      [[[0.88, 0.3], [1.1, 0.296], [1.1, 0.34], [0.885, 0.342]], reversing],
      [[[0.885, 0.35], [1.105, 0.348], [1.11, 0.42], [0.895, 0.42]], red],
      [[[0.897, 0.428], [1.11, 0.428], [1.11, 0.494], [1.04, 0.514], [0.915, 0.505]], red],
    ]);
  },
  interior: {
    dashForm: 'twin',
    clusterForm: 'visor',
    seats: 'truck',
    doorCard: 'utility',
    consoleForm: 'walk',
    trim: '#40464a',
    seatInsert: '#5d6467',
    band: '#6d7375',
    headliner: '#c3c5c0',
    wheel: { hub: 'round', spokes: 'split', trim: 'metal' },
  },
};
