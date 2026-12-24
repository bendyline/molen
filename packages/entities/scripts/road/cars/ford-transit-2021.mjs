/** 2021 Ford Transit: a short snub hood, a side window whose sill dives under the mirror, a raised
 * roof cap over the windshield and tall blind sides over grey bumpers, arches and door bands. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.366, 0.522], [0.42, 0.5], [0.462, 0.48], [0.485, 0.462], [0.5, 0.445]],
    hoodSections: [
      { at: 0.366, lift: [[0, 0.1], [0.4, 0.092], [0.66, 0.066], [0.86, 0.026], [1, 0]] },
      { at: 0.44, lift: [[0, 0.085], [0.4, 0.078], [0.66, 0.05], [0.86, 0.018], [1, 0]] },
      { at: 0.5, lift: [[0, 0.05], [0.4, 0.046], [0.66, 0.026], [0.86, 0.008], [1, 0]] },
    ],
    belt: [[-0.492, 0.6], [-0.2, 0.566], [0.1, 0.546, 1], [0.26, 0.512], [0.335, 0.486, 1], [0.366, 0.515]],
    deck: [[-0.5, 0.6], [-0.492, 0.6]],
    roof: [[-0.487, 0.95], [-0.42, 0.964], [-0.2, 0.976], [0.05, 0.978], [0.229, 0.966]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.1, 0.985], [0.33, 1], [0.48, 0.996], [0.72, 0.99], [0.88, 0.984], [1, 0.972]] },
      { at: -0.28, knots: [[0, 0.955], [0.1, 0.99], [0.33, 1], [0.48, 1], [0.72, 0.994], [0.88, 0.986], [1, 0.974]] },
      { at: 0.02, knots: [[0, 0.95], [0.1, 0.982], [0.33, 0.984], [0.48, 0.976], [0.72, 0.984], [0.88, 0.992], [1, 0.972]] },
      { at: 0.33, knots: [[0, 0.955], [0.1, 0.99], [0.33, 1], [0.48, 1], [0.72, 0.99], [0.88, 0.965], [1, 0.93]] },
      { at: 0.5, knots: [[0, 0.955], [0.1, 0.99], [0.33, 1], [0.48, 0.998], [0.72, 0.98], [0.88, 0.95], [1, 0.9]] },
    ],
    nose: [[0.14, 0.07], [0.18, 0.012], [0.22, 0], [0.3, 0.004, 1], [0.308, 0.06, 1], [0.4, 0.08], [0.45, 0.12], [0.5, 0.19]],
    tail: [[0.14, 0], [0.288, 0, 1], [0.294, 0.07, 1], [0.5, 0.075], [0.97, 0.085]],
    windows: {
      outline: [[0.342, 0.45, 0.01], [0.117, 0.45, 0.09], [0.112, 0.776, 0.07], [0.235, 0.776, 0.12]],
      posts: [[0.272, 0.244, 0.05]],
      frame: 0.03,
      margin: 0.05,
    },
  },
  omit: ['lamps', 'tail', 'rail'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, hoodLine, sideLine, glassLine, glassPoint, shrink, L, H, quadMesh, kits, materials: { paint, black, light, red, reversing, amber, chrome } }) {
    hoodLine([[0.96, 0.372], [0.93, 0.43], [0.78, 0.468], [0, 0.488]], 0.007, black);
    // Door shuts carried up the blind side, the slide rail, and the pressed panels.
    glassLine(0, [[0.1, 0.55], [0.099, 0.79], [0.11, 0.815], [0.18, 0.812]], 0.007, black, 0.005);
    glassLine(0, [[-0.2, 0.57], [-0.2, 0.945]], 0.007, black, 0.005);
    sideLine(0, [[-0.215, 0.545], [-0.455, 0.566]], 0.026, black, 0.006);
    for (const [z0, z1] of [[0.083, -0.183], [-0.218, -0.462]])
      for (const side of [1, -1]) {
        const ring = [[z0, 0.625], [z1, 0.632], [z1, 0.9], [z0, 0.91]], inner = shrink(ring, 0.013, L / H);
        const foot = ring.map((p) => glassPoint(side, p, 0)), face = inner.map((p) => glassPoint(side, p, 0.014));
        quadMesh(kits.shell, ring.map((_, i) => [foot[i], foot[(i + 1) % 4], face[(i + 1) % 4], face[i]]), paint, [side, 0, 0]);
        quadMesh(kits.shell, [face], paint, [side, 0, 0]);
      }
    // Deep swept headlamps on the corner of the wing, reflectors behind clear glass.
    lamp(1, 0, [[0.52, 0.388], [0.9, 0.384], [1.12, 0.412], [1.42, 0.488], [1.34, 0.494], [0.98, 0.462], [0.55, 0.437]], [
      [[[0.56, 0.398], [0.88, 0.395], [1.08, 0.418], [1.3, 0.47], [0.98, 0.452], [0.58, 0.43]], chrome],
      [[[0.66, 0.41], [0.82, 0.408], [0.86, 0.441], [0.7, 0.432]], light, 0.02],
      [[[1.04, 0.416], [1.12, 0.424], [1.33, 0.476], [1.12, 0.456]], amber, 0.02],
    ]);
    // Tall corner lamps beside the rear doors, a clear lamp between two red ones.
    lamp(-1, 0, [[0.9, 0.312], [1.13, 0.308], [1.15, 0.5], [1.09, 0.592], [0.93, 0.57]], [
      [[[0.92, 0.32], [1.11, 0.317], [1.115, 0.37], [0.925, 0.37]], red, 0.026],
      [[[0.925, 0.376], [1.115, 0.376], [1.125, 0.45], [0.93, 0.45]], reversing, 0.026],
      [[[0.93, 0.456], [1.125, 0.456], [1.13, 0.5], [1.075, 0.58], [0.945, 0.56]], red, 0.026],
    ]);
  },
  interior: {
    dashForm: 'upright',
    clusterForm: 'twin',
    seats: 'utility',
    doorCard: 'utility',
    consoleForm: 'walk',
    trim: '#4d5256',
    seatInsert: '#3b4044',
    dash: '#303437',
    headliner: '#b9bcb8',
    wheel: { hub: 'wide', spokes: 'three' },
  },
};
