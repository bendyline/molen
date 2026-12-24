/** 2025 Toyota RAV4: everything cut at an angle. Eight-sided black arches, a chamfered nose over a
 * deep dark bumper, a thick painted rear pillar and square lamps standing out of the corners. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.25, 0.678], [0.34, 0.665], [0.42, 0.638], [0.465, 0.605], [0.5, 0.56]],
    hoodSections: [
      { at: 0.25, lift: [[0, 0.034], [0.34, 0.052], [0.52, 0.048], [0.68, 0.016], [1, 0]] },
      { at: 0.4, lift: [[0, 0.03], [0.34, 0.05], [0.52, 0.044], [0.68, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.01], [0.34, 0.024], [0.52, 0.02], [0.68, 0.006], [1, 0]] },
    ],
    belt: [[-0.478, 0.735], [-0.3, 0.713], [-0.1, 0.69], [0.13, 0.676], [0.25, 0.664]],
    deck: [[-0.5, 0.722], [-0.478, 0.735]],
    roof: [[-0.4, 0.895], [-0.27, 0.935], [-0.1, 0.956], [0.02, 0.954], [0.08, 0.928]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.12, 0.985], [0.36, 1], [0.56, 1], [0.72, 0.985], [0.9, 0.925], [1, 0.87]] },
      { at: -0.31, knots: [[0, 0.95], [0.12, 0.985], [0.36, 1], [0.58, 1], [0.74, 0.985], [0.9, 0.935], [1, 0.89]] },
      { at: -0.15, knots: [[0, 0.93], [0.12, 0.985], [0.3, 0.94], [0.56, 0.955], [0.8, 0.995], [0.9, 0.955], [1, 0.91]] },
      { at: 0.1, knots: [[0, 0.93], [0.12, 0.985], [0.22, 0.95], [0.56, 0.965], [0.8, 0.995], [0.9, 0.955], [1, 0.915]] },
      { at: 0.3, knots: [[0, 0.95], [0.12, 0.985], [0.36, 1], [0.58, 1], [0.74, 0.985], [0.9, 0.94], [1, 0.89]] },
      { at: 0.5, knots: [[0, 0.95], [0.12, 0.985], [0.36, 1], [0.58, 0.995], [0.76, 0.975], [0.9, 0.94], [1, 0.89]] },
    ],
    nose: [[0.16, 0.13], [0.22, 0.03], [0.3, 0, 1], [0.32, 0.02, 1], [0.41, 0.006, 1], [0.48, 0.045, 1], [0.55, 0.05], [0.585, 0.08]],
    tail: [[0.17, 0.12, 1], [0.25, 0.012, 1], [0.375, 0, 1], [0.4, 0.045, 1], [0.52, 0.075], [0.62, 0.04], [0.72, 0.05]],
    windows: {
      outline: [[0.235, 0.6], [-0.262, 0.6, 0.02], [-0.33, 0.785, 0.035], [-0.285, 0.9, 0.05], [-0.235, 1], [0.21, 1]],
      posts: [[-0.048, -0.056, 0.1], [-0.236, -0.206, 0.06]],
      quarter: 'body',
      header: 'body',
      radius: 0.02,
      margin: 0.05,
      trim: 'black',
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ mat, lamp, opening, bars, line, hoodLine, glassPatch, materials: { black, light, red, reversing, amber, chrome, polished } }) {
    hoodLine([[0.87, 0.26], [0.86, 0.42], [0.8, 0.472], [0, 0.486]], 0.007, black);
    const darkGrille = mat('graphite-alloy', '#3b4247', 0.6, 0.4);
    // A dark opening wider at its foot, set under the painted hood edge.
    const mouth = [[0, 0.405], [0.62, 0.405], [0.66, 0.43], [0.5, 0.525], [0, 0.525]];
    opening(1, 0, mouth, { lift: 0.006 });
    bars(1, 0, mouth, 4, 0.014, darkGrille, { lift: 0.012 });
    // Lamps chamfered like the rest, their tails kicked up along the wings.
    lamp(1, 0, [[0.62, 0.482], [0.92, 0.462], [1.06, 0.472], [1.34, 0.592], [1.2, 0.6], [1.0, 0.572], [0.6, 0.538]], [
      [[[0.64, 0.487], [0.92, 0.468], [1.05, 0.477], [1.22, 0.548], [1.2, 0.556], [1.04, 0.487], [0.92, 0.478], [0.64, 0.496]], light],
      [[[0.68, 0.503], [0.76, 0.499], [0.76, 0.538], [0.68, 0.531]], chrome],
      [[[0.8, 0.497], [0.88, 0.493], [0.88, 0.549], [0.8, 0.542]], chrome],
      [[[0.92, 0.492], [1.0, 0.496], [1.0, 0.56], [0.92, 0.553]], chrome],
      [[[1.13, 0.52], [1.24, 0.567], [1.24, 0.58], [1.13, 0.555]], amber],
    ]);
    // Upright fog lamp notches in the painted corners.
    lamp(1, 0, [[0.84, 0.335], [0.98, 0.34], [0.98, 0.395], [0.88, 0.395]], [[[[0.89, 0.352], [0.95, 0.354], [0.95, 0.382], [0.9, 0.382]], light]]);
    // Slats across the bumper's wide lower mouth.
    bars(1, 0, [[0, 0.225], [0.62, 0.225], [0.7, 0.285], [0, 0.295]], 3, 0.008, darkGrille, { lift: 0.009 });
    // Tail lamps cut square, their points forward, joined by a bright bar over the plate.
    line(-1, 0, [[0, 0.662], [0.52, 0.655]], 0.016, polished, 0.016);
    lamp(-1, 0, [[0.5, 0.632], [0.72, 0.598], [1.0, 0.588], [1.42, 0.602], [1.3, 0.665], [1.02, 0.69], [0.52, 0.68]], [
      [[[0.55, 0.655], [1.0, 0.665], [1.28, 0.645], [1.25, 0.66], [1.02, 0.68], [0.55, 0.671]], red],
      [[[0.86, 0.601], [1.0, 0.597], [1.34, 0.61], [1.3, 0.634], [1.0, 0.652], [0.86, 0.648]], red],
      [[[0.6, 0.628], [0.8, 0.604], [0.8, 0.647], [0.58, 0.644]], reversing],
    ]);
    // The black wedge between the roof and the painted pillar.
    glassPatch(0, [[-0.352, 0.902], [-0.392, 0.898], [-0.425, 0.84], [-0.412, 0.838]], black, 0.006);
  },
  interior: {
    wheel: { rim: 'round', hub: 'shield', spokes: 'three', trim: 'metal' },
    dashForm: 'plank',
    clusterForm: 'visor',
    seats: 'bucket',
    doorCard: 'utility',
    consoleForm: 'sport',
  },
};
