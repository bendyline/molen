/** Bendy Van: a house design of one and a half boxes. The windshield stands well forward over a
 * smooth blank nose, a cream upper body wraps one long window with a round rear end, and a shallow
 * scallop runs along the lower side from wheel to wheel. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.335, 0.592], [0.38, 0.578], [0.43, 0.545], [0.47, 0.502], [0.5, 0.445]],
    hoodSections: [
      { at: 0.335, lift: [[0, 0.07], [0.4, 0.064], [0.7, 0.04], [0.88, 0.014], [1, 0]] },
      { at: 0.43, lift: [[0, 0.06], [0.4, 0.055], [0.7, 0.034], [0.88, 0.012], [1, 0]] },
      { at: 0.5, lift: [[0, 0.035], [0.4, 0.032], [0.7, 0.02], [0.88, 0.008], [1, 0]] },
    ],
    belt: [[-0.478, 0.622], [-0.3, 0.607], [-0.05, 0.59], [0.18, 0.582], [0.335, 0.584]],
    deck: [[-0.5, 0.608], [-0.478, 0.622]],
    roof: [[-0.44, 0.935], [-0.36, 0.958], [-0.2, 0.976], [-0.02, 0.98], [0.1, 0.966], [0.195, 0.93]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.12, 0.98], [0.28, 1], [0.42, 1], [0.72, 0.99], [0.88, 0.96], [1, 0.9]] },
      { at: -0.3, knots: [[0, 0.95], [0.12, 0.99], [0.28, 1], [0.42, 1], [0.72, 1], [0.88, 0.982], [1, 0.93]] },
      { at: -0.12, knots: [[0, 0.93], [0.12, 0.985], [0.28, 0.985], [0.42, 0.955], [0.72, 0.985], [0.88, 1], [1, 0.95]] },
      { at: 0.12, knots: [[0, 0.93], [0.12, 0.985], [0.28, 0.985], [0.42, 0.955], [0.72, 0.985], [0.88, 1], [1, 0.95]] },
      { at: 0.31, knots: [[0, 0.95], [0.12, 0.99], [0.28, 1], [0.42, 1], [0.72, 0.995], [0.88, 0.97], [1, 0.92]] },
      { at: 0.5, knots: [[0, 0.94], [0.12, 0.99], [0.28, 1], [0.42, 1], [0.72, 0.975], [0.88, 0.935], [1, 0.87]] },
    ],
    nose: [[0.146, 0.04], [0.18, 0.005], [0.23, 0], [0.35, 0.012], [0.44, 0.05], [0.5, 0.13]],
    tail: [[0.146, 0.04], [0.18, 0.004], [0.25, 0, 1], [0.262, 0.02, 1], [0.45, 0.022], [0.62, 0.05]],
    windows: {
      outline: [[0.31, 0.5, 0.01], [-0.405, 0.5, 0.2], [-0.395, 0.95, 0.2], [0.21, 0.95]],
      posts: [[0.232, 0.178, 0.045], [-0.012, -0.016, 0.1], [-0.222, -0.226, 0.07]],
      margin: 0.055,
      frame: 0.024,
      trim: 'chrome',
      trimEdge: 'lower',
      quarter: 'roof',
      header: 'roof',
    },
  },
  omit: ['rail'],
  // biome-ignore format: point tables read best a row at a time
  dress({ hoodLine, sideLine, materials: { black, polished } }) {
    hoodLine([[0.93, 0.345], [0.88, 0.44], [0.7, 0.478], [0, 0.49]], 0.006, black);
    // The bright line that parts the two colours runs on from the window to the tail lamps.
    sideLine(0, [[-0.385, 0.607], [-0.477, 0.6145]], 0.012, polished, 0.006);
  },
  interior: {
    dashForm: 'roll',
    clusterForm: 'blade',
    seats: 'comfort',
    rearSeats: 'captain',
    doorCard: 'minimal',
    consoleForm: 'walk',
    trim: '#d8cdb6',
    seatInsert: '#8d9c88',
    lowerDash: '#94a28e',
    band: '#7c5672',
    headliner: '#ece6d8',
    wheel: { rim: 'square', hub: 'small', spokes: 'two', trim: 'metal' },
  },
};
