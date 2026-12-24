/** 2024 Suzuki Swift: a clamshell hood drawn round the front like a lid, a wraparound glasshouse
 * on black pillars that floats the roof, rounded haunches and a full, softly rounded tail. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.225, 0.668], [0.32, 0.638], [0.41, 0.592], [0.465, 0.545], [0.5, 0.49]],
    hoodSections: [
      { at: 0.225, lift: [[0, 0.06], [0.4, 0.054], [0.68, 0.036], [0.88, 0.016], [1, 0]] },
      { at: 0.4, lift: [[0, 0.066], [0.4, 0.058], [0.68, 0.036], [0.88, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.4, 0.026], [0.68, 0.014], [0.88, 0.006], [1, 0]] },
    ],
    belt: [[-0.452, 0.728], [-0.28, 0.712], [-0.05, 0.69], [0.12, 0.675], [0.225, 0.668]],
    deck: [[-0.452, 0.728], [-0.48, 0.716], [-0.5, 0.69]],
    roof: [[-0.345, 0.9], [-0.24, 0.926], [-0.1, 0.942], [0.02, 0.938], [0.09, 0.912]],
    plan: [[-0.5, 0.89], [-0.42, 0.965], [-0.3, 1], [-0.1, 0.975], [0.12, 0.97], [0.28, 0.99], [0.4, 0.955], [0.5, 0.92]],
    sections: [
      { at: -0.5, knots: [[0, 1], [0.16, 1], [0.36, 1], [0.6, 0.99], [0.8, 0.94], [0.92, 0.88], [1, 0.82]] },
      { at: -0.3, knots: [[0, 0.97], [0.16, 0.99], [0.36, 1], [0.6, 1], [0.76, 0.975], [0.9, 0.91], [1, 0.84]] },
      { at: -0.1, knots: [[0, 0.93], [0.12, 0.985], [0.28, 0.968], [0.56, 0.985], [0.76, 1], [0.86, 0.958], [1, 0.89]] },
      { at: 0.12, knots: [[0, 0.93], [0.12, 0.985], [0.28, 0.965], [0.56, 0.985], [0.76, 1], [0.86, 0.96], [1, 0.9]] },
      { at: 0.31, knots: [[0, 0.94], [0.16, 0.985], [0.36, 1], [0.6, 1], [0.78, 0.98], [0.9, 0.925], [1, 0.85]] },
      { at: 0.5, knots: [[0, 0.93], [0.16, 0.98], [0.36, 1], [0.6, 0.995], [0.8, 0.96], [0.92, 0.91], [1, 0.84]] },
    ],
    nose: [[0.12, 0.06], [0.165, 0.004, 1], [0.27, 0, 1], [0.42, 0.028, 1], [0.49, 0.09]],
    tail: [[0.12, 0.015], [0.19, 0.005], [0.28, 0], [0.4, 0.008, 1], [0.415, 0.035, 1], [0.56, 0.05], [0.68, 0.1]],
    windows: {
      outline: [[0.205, 0.6, 0.02], [-0.345, 0.6, 0.02], [-0.272, 1, 0.02], [0.08, 1]],
      posts: [[-0.045, -0.052, 0.12], [-0.268, -0.226, 0.06]],
      radius: 0.02,
      margin: 0.03,
      quarter: 'black',
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, patch, hoodLine, sideLine, sidePatch, ellipse, materials: { black, light, red, reversing, amber, chrome, greyTrim } }) {
    // The hood's lid: over the wings and down round the nose above the grille.
    sideLine(0, [[0.24, 0.628], [0.33, 0.606], [0.41, 0.568], [0.44, 0.545]], 0.007, black, 0.007);
    hoodLine([[0.98, 0.462], [0.8, 0.482], [0, 0.488]], 0.006, black);
    // A broad rounded grille filled with a lattice of zigzag bars.
    const grille = [[0, 0.195], [0.46, 0.195], [0.58, 0.225], [0.64, 0.3], [0.58, 0.385], [0.46, 0.415], [0, 0.418]];
    opening(1, 0, grille, { lift: 0.012 });
    for (let row = 0; row < 5; row++) {
      const y = 0.222 + row * 0.042,
        reach = [6, 7, 7, 7, 6][row],
        points = Array.from({ length: reach + 1 }, (_, i) => [i * 0.084, y + ((i + row) % 2 ? 0.012 : -0.012)]);
      line(1, 0, points, 0.006, greyTrim, 0.02);
    }
    // Kite-shaped lamps running back into the wings, an angled line light at the outer end.
    lamp(1, 0, [[0.66, 0.375], [0.74, 0.355], [1.08, 0.385], [1.42, 0.49], [1.46, 0.53], [1.1, 0.505], [0.76, 0.45]], [
      [[[0.98, 0.385], [1.09, 0.395], [1.41, 0.497], [1.42, 0.515], [1.36, 0.505], [1.07, 0.415], [0.98, 0.402]], light],
      [ellipse(0.8, 0.405, 0.05, 0.026, 10), chrome],
      [ellipse(0.94, 0.435, 0.05, 0.026, 10), chrome],
      [[[1.26, 0.488], [1.34, 0.508], [1.32, 0.514], [1.25, 0.498]], amber],
    ]);
    // Dark lip under the bumper.
    patch(1, 0, [[0, 0.122], [0.9, 0.125], [1.02, 0.17], [0.7, 0.165], [0, 0.155]], black, 0.012);
    // Tail lamps: dark housings with a squared red loop open to the inside.
    lamp(-1, 0, [[0.76, 0.6], [0.82, 0.465], [1.06, 0.455], [1.26, 0.49], [1.34, 0.61], [1.02, 0.625]], [
      [[[0.8, 0.59], [1.03, 0.607], [1.29, 0.6], [1.22, 0.505], [1.05, 0.475], [0.85, 0.483], [0.845, 0.503], [1.04, 0.497], [1.18, 0.52], [1.23, 0.58], [1.03, 0.585], [0.81, 0.57]], red],
      [[[0.85, 0.52], [1.02, 0.515], [1.02, 0.545], [0.84, 0.55]], reversing],
    ]);
    line(-1, 0, [[0.72, 0.69], [0.72, 0.43], [0.62, 0.408], [0, 0.4]], 0.005, black, 0.004);
    patch(-1, 0, [[0.76, 0.225], [1.0, 0.232], [1.0, 0.252], [0.76, 0.246]], red, 0.007);
    sidePatch(0, [[0.215, 0.565], [0.228, 0.565], [0.228, 0.582], [0.215, 0.582]], amber, 0.006);
  },
  interior: {
    wheel: { rim: 'flat', hub: 'round', spokes: 'three', trim: 'gloss' },
    seats: 'bucket',
    rearSeats: 'split',
    dashForm: 'cockpit',
    clusterForm: 'twin',
    consoleForm: 'tunnel',
    doorCard: 'sweep',
  },
};
