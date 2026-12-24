/** 2005 Chevrolet SSR: a 1950s stepside revived, pontoon fenders standing clear of the doors,
 * a domed little cab with a D-shaped window and round lamps joined by one bright bar. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.24, 0.715], [0.3, 0.7], [0.36, 0.672], [0.42, 0.62], [0.465, 0.55], [0.5, 0.46]],
    hoodSections: [
      { at: 0.24, lift: [[0, 0.12], [0.34, 0.1], [0.62, 0.035], [0.72, 0.008], [0.88, 0.006], [1, 0]] },
      { at: 0.36, lift: [[0, 0.1], [0.32, 0.082], [0.58, 0.012], [0.68, -0.01], [0.85, 0.012], [1, 0]] },
      { at: 0.45, lift: [[0, 0.115], [0.3, 0.092], [0.52, 0.02], [0.62, -0.004], [0.82, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.09], [0.28, 0.072], [0.48, 0.014], [0.6, 0], [0.82, 0.006], [1, 0]] },
    ],
    belt: [[-0.128, 0.745], [0, 0.735], [0.24, 0.715]],
    deck: [[-0.5, 0.735], [-0.42, 0.755], [-0.128, 0.75]],
    roof: [[-0.075, 0.929], [-0.02, 0.961], [0.03, 0.961], [0.085, 0.926]],
    roofHalf: [[-0.075, 0.325], [0, 0.35], [0.085, 0.34]],
    nose: [[0.12, 0.14], [0.2, 0.04], [0.28, 0.0], [0.4, 0.01], [0.48, 0.06], [0.52, 0.12]],
    tail: [[0.12, 0.09], [0.22, 0.02], [0.3, 0], [0.4, 0.004, 1], [0.415, 0.03, 1], [0.6, 0.04], [0.74, 0.09]],
    windows: {
      outline: [[0.215, 0.6], [-0.055, 0.6, 0.1], [-0.077, 0.84, 0.12], [-0.045, 1, 0.12], [0.2, 1]],
      frame: 0.018,
      radius: 0.05,
      margin: 0.045,
    },
  },
  omit: ['lamps', 'tail', 'handles', 'badges', 'grille', 'intake'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, bars, block, opening, hoodLine, sidePatch, sideLine, ellipse, materials: { black, light, red, reversing, amber, chrome, polished, paint } }) {
    hoodLine([[0.64, 0.246], [0.62, 0.36], [0.56, 0.44], [0.42, 0.478], [0, 0.49]], 0.006, black);
    // A smiling grille of three painted slats, the bar above it running lamp to lamp.
    const mouth = [[0, 0.255], [0.34, 0.275], [0.55, 0.33], [0.62, 0.41], [0, 0.4]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 3, 0.02, paint, { lift: 0.02 });
    block(1, 0, [[0, 0.412], [0.62, 0.425], [0.62, 0.448], [0, 0.445]], polished, 0.024);
    lamp(1, 0, ellipse(0.79, 0.44, 0.155, 0.078, 14), [
      [ellipse(0.79, 0.44, 0.13, 0.066, 14), light, 0.024],
      [ellipse(0.77, 0.44, 0.075, 0.04, 10), chrome, 0.03],
      [ellipse(0.77, 0.44, 0.045, 0.025, 10), light, 0.036],
    ], { housing: polished, rim: polished, lift: 0.018 });
    sidePatch(0, [[0.41, 0.4], [0.445, 0.4], [0.445, 0.42], [0.405, 0.42]], amber, 0.008);
    lamp(1, 0, ellipse(0.72, 0.235, 0.055, 0.03, 10), [[ellipse(0.72, 0.235, 0.038, 0.021, 10), light, 0.018]], { rim: chrome });
    lamp(-1, 0, ellipse(0.86, 0.55, 0.11, 0.066, 14), [
      [ellipse(0.86, 0.55, 0.095, 0.057, 14), red, 0.02],
      [ellipse(0.86, 0.55, 0.035, 0.022, 10), reversing, 0.026],
    ], { rim: chrome });
    sidePatch(0, [[-0.45, 0.4], [-0.42, 0.4], [-0.425, 0.42], [-0.45, 0.42]], red, 0.008);
    // Tailgate shut lines and the body-colour bumper under it.
    line(-1, 0, [[0.7, 0.42], [0.72, 0.74]], 0.004, black, 0.004);
    line(-1, 0, [[0, 0.41], [0.96, 0.41]], 0.006, black, 0.005);
    // Push-button door pulls.
    sidePatch(0, ellipse(-0.045, 0.64, 0.009, 0.034, 10), polished, 0.006);
    // The bright step along the running board.
    sideLine(0, [[-0.17, 0.245], [0.19, 0.245]], 0.022, polished, 0.012);
  },
  interior: {
    trim: '#2c2d2f',
    seatInsert: '#3c3d40',
    wheel: { rim: 'slim', hub: 'round', spokes: 'four', trim: 'metal' },
    dashForm: 'roll',
    clusterForm: 'twin',
    seats: 'retro',
    consoleForm: 'sport',
    doorCard: 'retro',
  },
};
