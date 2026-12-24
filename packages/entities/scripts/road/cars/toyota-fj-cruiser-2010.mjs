/** 2010 Toyota FJ Cruiser: a shallow upright windshield wrapped round the front, a thick domed
 * white roof, a painted C pillar as wide as a door and a wedge of quarter glass behind it. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.203, 0.655], [0.32, 0.642], [0.41, 0.608], [0.465, 0.572], [0.5, 0.53]],
    hoodSections: [
      { at: 0.203, lift: [[0, 0.075], [0.45, 0.066], [0.62, 0.036], [0.86, 0.02], [1, 0]] },
      { at: 0.4, lift: [[0, 0.085], [0.42, 0.076], [0.6, 0.034], [0.86, 0.016], [1, 0]] },
      { at: 0.5, lift: [[0, 0.05], [0.46, 0.046], [0.64, 0.024], [0.88, 0.01], [1, 0]] },
    ],
    belt: [[-0.485, 0.706], [-0.3, 0.7], [-0.18, 0.692], [0, 0.672], [0.203, 0.645]],
    deck: [[-0.5, 0.704], [-0.485, 0.706]],
    roof: [[-0.445, 0.872], [-0.34, 0.908], [-0.19, 0.924], [0, 0.916], [0.09, 0.898], [0.15, 0.872]],
    roofHalf: [[-0.445, 0.375], [-0.2, 0.4], [0.15, 0.395]],
    plan: [
      [-0.5, 0.9], [-0.4, 0.965], [-0.28, 0.985], [0, 0.97], [0.3, 0.985], [0.4, 0.96], [0.46, 0.9], [0.5, 0.82],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.12, 0.98], [0.46, 1], [0.66, 0.995], [0.86, 0.95], [1, 0.885]] },
      { at: -0.2, knots: [[0, 0.94], [0.12, 0.975], [0.46, 0.99], [0.68, 1], [0.86, 0.97], [1, 0.9]] },
      { at: 0.12, knots: [[0, 0.94], [0.12, 0.975], [0.46, 0.985], [0.7, 1], [0.88, 0.97], [1, 0.91]] },
      { at: 0.32, knots: [[0, 0.95], [0.12, 0.985], [0.46, 1], [0.7, 0.995], [0.88, 0.95], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.95], [0.12, 0.985], [0.46, 1], [0.7, 0.98], [0.88, 0.93], [1, 0.86]] },
    ],
    nose: [[0.29, 0.05], [0.315, 0, 1], [0.405, 0, 1], [0.412, 0.06, 1], [0.5, 0.07], [0.54, 0.1]],
    tail: [[0.328, 0.09, 1], [0.336, 0, 1], [0.42, 0, 1], [0.428, 0.06, 1], [0.6, 0.07], [0.7, 0.11]],
    windows: {
      outline: [[0.175, 0.6], [-0.435, 0.6], [-0.402, 1], [0.13, 1]],
      posts: [[-0.052, -0.0515, 0.09], [-0.246, -0.2365, 0.56, 'body']],
      frame: 0.02,
      radius: 0.045,
      margin: 0.045,
      lift: 0.015,
      quarter: 'body',
      header: 'body',
    },
  },
  omit: ['grille', 'intake', 'valance', 'lamps', 'tail', 'badges', 'handles'],
  // biome-ignore format: point tables read best a row at a time
  dress({ block, opening, bars, lamp, patch, hoodLine, sideBlock, ellipse, W, H, L, bz, materials: m }) {
    const { black, light, red, reversing, amber, chrome, polished } = m;
    hoodLine([[0.94, 0.21], [0.93, 0.42], [0.82, 0.478], [0, 0.487]], 0.006, black);
    // A bright round-ended surround ties the two round lamps to a plain barred grille.
    const pill = (w, h) => {
      const top = [], foot = [];
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 12;
        top.push([0.66 + Math.sin(a) * w, 0.486 + Math.cos(a) * h]);
        foot.push([0.66 + Math.sin(a) * w, 0.486 - Math.cos(a) * h]);
      }
      return [[0, 0.486 + h], ...top, ...foot.reverse().slice(1), [0, 0.486 - h]];
    };
    block(1, 0, pill(0.17, 0.063), chrome, 0.026);
    patch(1, 0, [[0, 0.44], [0.46, 0.44], [0.46, 0.532], [0, 0.532]], black, 0.03);
    bars(1, 0, [[0, 0.445], [0.45, 0.445], [0.45, 0.527], [0, 0.527]], 3, 0.006, chrome, { lift: 0.034 });
    const round = (k) => ellipse(0.655, 0.486, (0.086 * k) / (W / 2 - 0.17), (0.086 * k) / H, 18);
    for (const [k, mat, lift] of [[1.08, black, 0.03], [1, polished, 0.033], [0.84, light, 0.036], [0.42, chrome, 0.039]]) patch(1, 0, round(k), mat, lift);
    lamp(1, 0, [[0.86, 0.452], [1.18, 0.456], [1.24, 0.47], [1.18, 0.515], [0.86, 0.52]], [
      [[[0.88, 0.46], [1.17, 0.463], [1.21, 0.472], [1.16, 0.507], [0.88, 0.511]], amber],
    ]);
    // Bright caps on the bumper's corners and a bright foot.
    block(1, 0, [[0.74, 0.325], [1.12, 0.328], [1.12, 0.392], [0.74, 0.392]], chrome, 0.03);
    opening(1, 0, [[0, 0.335], [0.55, 0.335], [0.6, 0.385], [0, 0.385]]);
    block(-1, 0, [[0.62, 0.345], [1.16, 0.345], [1.16, 0.408], [0.62, 0.408]], chrome, 0.03);
    // Lamps set high on the tail's corners and running round on to the side.
    lamp(-1, 0, [[0.66, 0.565], [1.0, 0.555], [1.2, 0.575], [1.2, 0.655], [1.0, 0.662], [0.66, 0.65]], [
      [[[0.78, 0.572], [1.0, 0.565], [1.18, 0.583], [1.18, 0.647], [1.0, 0.652], [0.78, 0.643]], red],
      [[[0.68, 0.574], [0.765, 0.573], [0.765, 0.642], [0.68, 0.641]], reversing],
    ]);
    // Only the front doors carry a handle; the rear ones open from their edge.
    const z = (bz + 0.14) / L;
    sideBlock(0, [[z - 0.018, 0.612], [z + 0.018, 0.612], [z + 0.018, 0.624], [z - 0.018, 0.624]], polished, 0.028);
  },
  interior: {
    wheel: { rim: 'round', hub: 'shield', spokes: 'three', trim: 'metal' },
    seats: 'utility',
    dashForm: 'upright',
    clusterForm: 'round',
    consoleForm: 'tunnel',
    doorCard: 'utility',
  },
};
