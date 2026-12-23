/** 2021 Audi TT: a round-backed coupe on ringed wheel arches, a hood shut line that runs along the
 * tops of the front wings, a hexagonal mouth between blade lamps and a crisp shelf round the tail. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.196, 0.69], [0.3, 0.645], [0.39, 0.592], [0.45, 0.545], [0.5, 0.495]],
    hoodSections: [
      { at: 0.196, lift: [[0, 0.035], [0.5, 0.03], [0.76, 0.018], [0.9, 0.008], [1, 0]] },
      { at: 0.36, lift: [[0, 0.045], [0.5, 0.04], [0.76, 0.028], [0.9, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.5, 0.026], [0.76, 0.016], [0.9, 0.006], [1, 0]] },
    ],
    belt: [[-0.4, 0.742], [-0.27, 0.752], [-0.1, 0.735], [0.05, 0.713], [0.196, 0.69]],
    deck: [[-0.4, 0.742], [-0.45, 0.722], [-0.5, 0.692]],
    deckSections: [
      { at: -0.4, lift: [[0, 0.04], [0.5, 0.036], [0.76, 0.024], [0.9, 0.01], [1, 0]] },
      { at: -0.5, lift: [[0, 0.03], [0.5, 0.028], [0.76, 0.02], [0.9, 0.01], [1, 0]] },
    ],
    roof: [[-0.18, 0.868], [-0.12, 0.902], [-0.05, 0.92], [0, 0.914], [0.038, 0.89]],
    plan: [
      [-0.5, 0.89], [-0.4, 0.97], [-0.28, 1], [-0.12, 0.965], [0.06, 0.95],
      [0.2, 0.965], [0.33, 0.985], [0.43, 0.95], [0.5, 0.9],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.16, 0.98], [0.36, 1], [0.6, 0.985], [0.78, 0.955], [0.9, 0.91], [1, 0.83]] },
      { at: -0.29, knots: [[0, 0.95], [0.14, 0.985], [0.36, 1], [0.6, 1], [0.8, 0.985], [0.91, 0.93], [1, 0.82]] },
      { at: -0.08, knots: [[0, 0.93], [0.12, 0.975], [0.33, 0.965], [0.6, 0.985], [0.82, 1], [0.92, 0.955], [1, 0.88]] },
      { at: 0.14, knots: [[0, 0.93], [0.12, 0.975], [0.33, 0.963], [0.6, 0.982], [0.84, 1], [0.93, 0.965], [1, 0.9]] },
      { at: 0.33, knots: [[0, 0.95], [0.14, 0.985], [0.36, 1], [0.6, 1], [0.83, 0.99], [0.93, 0.955], [1, 0.9]] },
      { at: 0.5, knots: [[0, 0.94], [0.14, 0.98], [0.36, 1], [0.6, 1], [0.8, 0.985], [0.92, 0.955], [1, 0.91]] },
    ],
    nose: [[0.1, 0.1], [0.155, 0.02, 1], [0.24, 0], [0.4, 0.012], [0.46, 0.045], [0.5, 0.09]],
    tail: [[0.12, 0.07], [0.2, 0.04], [0.32, 0.008], [0.47, 0, 1], [0.505, 0.035, 1], [0.6, 0.06], [0.69, 0.1]],
    windows: {
      outline: [[0.18, 0.6], [-0.225, 0.6], [-0.278, 0.778, 0.03], [-0.215, 0.862, 0.2], [-0.12, 1], [0.15, 1]],
      posts: [[-0.108, -0.118, 0.032]],
      trim: 'black',
      trimWidth: 0.01,
      frame: 0.014,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    L, H, R, axleFront, axleRear, lamp, line, patch, opening, bars, sideLine, sidePatch, hoodLine,
    materials: { paint, black, red, light, chrome, reversing, darkAlloy, amber, greyTrim },
  }) {
    // The hood wraps over the wings: its shut line runs along the body side to the lamps.
    sideLine(0, [[0.44, 0.545], [0.36, 0.588], [0.27, 0.622], [0.2, 0.645]], 0.007, black);
    hoodLine([[1, 0.47], [0.7, 0.478], [0, 0.482]], 0.006, black);
    // Flat raised rings round both wheel arches.
    for (const axle of [axleFront, axleRear]) {
      const ring = (r, from, to) =>
        Array.from({ length: 11 }, (_, i) => {
          const a = from + ((to - from) * i) / 10;
          return [(axle + Math.cos(a) * r) / L, (R + Math.sin(a) * r) / H];
        });
      sidePatch(0, [...ring(R + 0.05, 0.02, 3.12), ...ring(R + 0.115, 3.12, 0.02)], paint, 0.012);
      sideLine(0, ring(R + 0.116, 0.02, 3.12), 0.005, greyTrim, 0.007);
    }
    // Blade lamps: deep at the corner, drawn down to a point beside the mouth.
    lamp(
      1,
      0,
      [[0.52, 0.402], [0.9, 0.437], [1.16, 0.49], [1.36, 0.548], [1.02, 0.532], [0.56, 0.478]],
      [
        [[[0.6, 0.47], [1.02, 0.52], [1.3, 0.54], [1.24, 0.526], [1.02, 0.508], [0.6, 0.459]], light],
        [[[0.66, 0.43], [0.74, 0.437], [0.74, 0.459], [0.66, 0.449]], chrome],
        [[[0.8, 0.443], [0.88, 0.452], [0.88, 0.476], [0.8, 0.466]], chrome],
        [[[1.05, 0.483], [1.16, 0.506], [1.06, 0.503]], amber],
      ],
    );
    // A six-sided mouth of level bars in a thin satin edge, and barred ducts at the corners.
    const mouth = [[0, 0.468], [0.33, 0.468], [0.45, 0.37], [0.36, 0.17], [0, 0.17]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 6, 0.01, darkAlloy);
    line(1, 0, [[0, 0.471], [0.33, 0.471], [0.455, 0.37], [0.362, 0.165], [0, 0.165]], 0.009, chrome, 0.016);
    const duct = [[0.56, 0.165], [1.04, 0.17], [1.1, 0.3], [0.98, 0.33], [0.6, 0.285]];
    opening(1, 0, duct);
    bars(1, 0, duct, 3, 0.009, darkAlloy);
    patch(1, 0, [[0, 0.112], [1.08, 0.112], [1.06, 0.135], [0, 0.135]], black, 0.014);
    // Wedge tail lamps at the lid's corners, over the shelf that runs round the tail.
    lamp(
      -1,
      0,
      [[0.5, 0.575], [0.98, 0.548], [1.22, 0.585], [1.52, 0.665], [1.02, 0.672], [0.44, 0.655]],
      [
        [[[0.48, 0.642], [1.02, 0.66], [1.44, 0.657], [1.3, 0.632], [1.02, 0.636], [0.5, 0.624]], red],
        [[[0.54, 0.585], [0.98, 0.56], [1.18, 0.59], [1.26, 0.617], [1.0, 0.62], [0.68, 0.61]], red],
        [[[0.51, 0.594], [0.6, 0.59], [0.64, 0.609], [0.5, 0.613]], reversing],
      ],
    );
    line(-1, 0, [[0.62, 0.572], [0.48, 0.508], [0, 0.508]], 0.006, black, 0.005);
    patch(-1, 0, [[0, 0.13], [0.86, 0.13], [0.78, 0.235], [0, 0.235]], black, 0.01);
    patch(-1, 0, [[0.86, 0.25], [1.04, 0.255], [1.04, 0.272], [0.86, 0.27]], red, 0.008);
  },
  interior: {
    wheel: { rim: 'flat', hub: 'round', spokes: 'split', trim: 'metal' },
    dashForm: 'wave',
    clusterForm: 'visor',
    seats: 'sport',
    rearSeats: 'split',
    doorCard: 'sport',
    consoleForm: 'sport',
  },
};
