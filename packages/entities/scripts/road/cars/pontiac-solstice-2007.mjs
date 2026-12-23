/** 2007 Pontiac Solstice: a full, rounded roadster with a clamshell hood, upright lamps set back in
 * swelling front wings, two low mouths, headrest humps on the deck and lamps riding the hips. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.13, 0.685], [0.22, 0.708], [0.31, 0.706], [0.39, 0.66], [0.45, 0.585], [0.5, 0.485]],
    hoodSections: [
      { at: 0.13, lift: [[0, 0.055], [0.4, 0.046], [0.62, 0.022], [0.84, 0.01], [1, 0]] },
      { at: 0.33, lift: [[0, 0.02], [0.4, 0.01], [0.62, -0.006], [0.84, 0.01], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.4, 0.024], [0.62, 0.01], [0.84, 0.004], [1, 0]] },
    ],
    belt: [[-0.25, 0.73], [-0.15, 0.702], [-0.02, 0.682], [0.13, 0.685]],
    deck: [[-0.25, 0.73], [-0.32, 0.752], [-0.39, 0.742], [-0.45, 0.7], [-0.5, 0.64]],
    deckSections: [
      { at: -0.25, lift: [[0, -0.004], [0.4, 0], [0.62, 0], [0.84, 0.008], [1, 0]] },
      { at: -0.5, lift: [[0, 0.05], [0.4, 0.044], [0.62, 0.03], [0.84, 0.012], [1, 0]] },
    ],
    plan: [
      [-0.5, 0.83], [-0.42, 0.95], [-0.3, 1], [-0.12, 0.935], [0.04, 0.92],
      [0.18, 0.95], [0.32, 1], [0.43, 0.93], [0.5, 0.83],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.16, 0.98], [0.36, 1], [0.6, 0.985], [0.78, 0.94], [0.9, 0.87], [1, 0.78]] },
      { at: -0.3, knots: [[0, 0.94], [0.12, 0.98], [0.34, 1], [0.6, 1], [0.79, 0.965], [0.9, 0.9], [1, 0.76]] },
      { at: -0.11, knots: [[0, 0.95], [0.1, 0.985], [0.32, 0.96], [0.56, 0.975], [0.76, 1], [0.9, 0.955], [1, 0.85]] },
      { at: 0.1, knots: [[0, 0.95], [0.1, 0.985], [0.3, 0.955], [0.56, 0.97], [0.78, 1], [0.91, 0.96], [1, 0.87]] },
      { at: 0.32, knots: [[0, 0.94], [0.12, 0.98], [0.34, 1], [0.6, 1], [0.79, 0.97], [0.9, 0.91], [1, 0.8]] },
      { at: 0.5, knots: [[0, 0.93], [0.14, 0.98], [0.34, 1], [0.58, 1], [0.8, 0.98], [0.92, 0.94], [1, 0.89]] },
    ],
    nose: [[0.14, 0.12], [0.22, 0.03], [0.33, 0], [0.42, 0.025], [0.49, 0.09]],
    tail: [[0.15, 0.07], [0.24, 0.04], [0.36, 0], [0.48, 0.005], [0.57, 0.035], [0.64, 0.08]],
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    L, W, H, topX, lamp, line, patch, opening, bars, sideLine, wingLamp, ellipse,
    materials: { black, red, light, chrome, reversing, darkAlloy, amber },
  }) {
    const round = (u, y, r) => ellipse(u, y, (2 * r) / W, r / H, 12);
    // The front-hinged hood takes the wing tops with it: its seam runs along the side to the door.
    sideLine(0, [[0.252, 0.505], [0.2, 0.508], [0.135, 0.515]], 0.007, black);
    // Tall clear lamps lying up the wings, one round projector over a small indicator.
    for (const side of [1, -1]) {
      const at = (points) =>
        points.map(([a, b]) => {
          const z = 0.435 + 0.043 * b;
          return [(side * (0.625 + 0.115 * a)) / topX(z * L), z];
        });
      const lens = [[-0.75, 0.85], [-0.2, 1], [0.45, 0.9], [0.9, 0.5], [1, -0.05], [0.85, -0.6], [0.45, -1], [0, -0.9], [-0.5, -0.45], [-0.9, 0.2]];
      wingLamp(at(lens), black, 0.008);
      wingLamp(at(lens.map((p) => p.map((v) => v * 0.88))), chrome, 0.011);
      wingLamp(at(ellipse(0.05, 0.2, 0.52, 0.42, 12)), black, 0.014);
      wingLamp(at(ellipse(0.05, 0.2, 0.36, 0.29, 12)), light, 0.017);
      wingLamp(at([[0.2, -0.75], [0.6, -0.4], [0.4, -0.28], [0.05, -0.6]]), amber, 0.014);
    }
    patch(1, 0, [[1.2, 0.395], [1.36, 0.44], [1.36, 0.475], [1.2, 0.43]], amber, 0.006);
    // Two rounded mesh mouths either side of a body-colour bar, fogs in dark corner scoops.
    const mouth = [[0.05, 0.37], [0.12, 0.4], [0.36, 0.392], [0.47, 0.35], [0.42, 0.24], [0.14, 0.22], [0.06, 0.25]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 5, 0.004, darkAlloy);
    opening(1, 0, [[0.74, 0.24], [0.98, 0.225], [1.12, 0.29], [1.1, 0.35], [0.9, 0.365], [0.76, 0.33]]);
    patch(1, 0, round(0.92, 0.292, 0.052), chrome, 0.012);
    patch(1, 0, round(0.92, 0.292, 0.04), light, 0.016);
    patch(1, 0, [[0, 0.165], [0.56, 0.17], [0.52, 0.19], [0, 0.185]], black, 0.006);
    // Lamps riding the tops of the hips, pointed forward.
    lamp(
      -1,
      0,
      [[0.6, 0.6], [0.8, 0.578], [1.02, 0.59], [1.3, 0.638], [1.56, 0.7], [1.2, 0.695], [0.96, 0.662], [0.66, 0.638]],
      [
        [[[0.64, 0.605], [0.8, 0.588], [1.02, 0.6], [1.28, 0.645], [1.48, 0.692], [1.2, 0.685], [0.97, 0.652], [0.68, 0.63]], red],
        [[[0.7, 0.603], [0.8, 0.596], [0.82, 0.62], [0.73, 0.622]], reversing, 0.02],
      ],
    );
    patch(-1, 0, round(1.0, 0.475, 0.036), chrome, 0.006);
    patch(-1, 0, round(1.0, 0.475, 0.028), red, 0.01);
    // A mesh-filled black valance between the pipes.
    patch(-1, 0, [[0, 0.17], [1.04, 0.18], [1.06, 0.29], [0.8, 0.345], [0, 0.345]], black, 0.006);
    bars(-1, 0, [[0, 0.25], [0.52, 0.25], [0.5, 0.32], [0, 0.32]], 3, 0.007, darkAlloy);
    line(-1, 0, [[0.4, 0.55], [0.36, 0.39], [0, 0.39]], 0.005, black, 0.005);
  },
  interior: {
    trim: '#34363a',
    wheel: { rim: 'round', hub: 'wide', spokes: 'three', trim: 'metal' },
    dashForm: 'wave',
    clusterForm: 'twin',
    seats: 'comfort',
    doorCard: 'sweep',
    consoleForm: 'low',
  },
};
