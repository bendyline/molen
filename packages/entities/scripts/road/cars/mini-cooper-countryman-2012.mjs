/** 2012 MINI Cooper Countryman: a flat lid of a roof on an unbroken black glass band, upright
 * tail, domed hood carrying big egg-shaped lamps and dark cladding round every arch. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.25, 0.672], [0.33, 0.652], [0.41, 0.625], [0.465, 0.588], [0.5, 0.545]],
    hoodSections: [
      { at: 0.25, lift: [[0, 0.055], [0.4, 0.05], [0.66, 0.036], [0.86, 0.018], [1, 0]] },
      { at: 0.4, lift: [[0, 0.062], [0.36, 0.056], [0.6, 0.034], [0.84, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.32, 0.026], [0.58, 0.012], [0.84, 0.004], [1, 0]] },
    ],
    belt: [[-0.435, 0.706], [-0.2, 0.694], [0.06, 0.676], [0.25, 0.664]],
    deck: [[-0.435, 0.706], [-0.47, 0.698], [-0.5, 0.672]],
    roof: [[-0.385, 0.914], [-0.26, 0.93], [-0.1, 0.942], [0.02, 0.938], [0.092, 0.916]],
    plan: [[-0.5, 0.87], [-0.43, 0.955], [-0.35, 1], [-0.1, 0.96], [0.1, 0.96], [0.28, 1], [0.39, 0.965], [0.5, 0.92]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.16, 0.985], [0.4, 1], [0.62, 0.99], [0.8, 0.945], [0.92, 0.88], [1, 0.82]] },
      { at: -0.34, knots: [[0, 0.96], [0.18, 0.99], [0.42, 1], [0.64, 0.995], [0.8, 0.96], [0.92, 0.905], [1, 0.85]] },
      { at: -0.1, knots: [[0, 0.98], [0.12, 1], [0.26, 0.97], [0.56, 0.985], [0.78, 1], [0.92, 0.955], [1, 0.9]] },
      { at: 0.1, knots: [[0, 0.98], [0.12, 1], [0.26, 0.97], [0.56, 0.985], [0.78, 1], [0.92, 0.955], [1, 0.9]] },
      { at: 0.29, knots: [[0, 0.96], [0.18, 0.99], [0.42, 1], [0.64, 1], [0.8, 0.965], [0.92, 0.91], [1, 0.85]] },
      { at: 0.5, knots: [[0, 0.94], [0.16, 0.985], [0.4, 1], [0.62, 0.99], [0.8, 0.95], [0.92, 0.9], [1, 0.84]] },
    ],
    nose: [[0.13, 0.08], [0.18, 0.012, 1], [0.28, 0, 1], [0.3, 0.014, 1], [0.46, 0.05], [0.545, 0.125]],
    tail: [[0.13, 0.1], [0.19, 0.012, 1], [0.31, 0, 1], [0.33, 0.03, 1], [0.5, 0.034], [0.6, 0.05], [0.672, 0.1]],
    windows: {
      outline: [[0.235, 0.6, 0.015], [-0.41, 0.6, 0.02], [-0.375, 1, 0.02], [0.085, 1]],
      posts: [[-0.066, -0.068, 0.09], [-0.286, -0.272, 0.07]],
      margin: 0.022,
      radius: 0.02,
      quarter: 'black',
      header: 'black',
      trim: 'chrome',
      trimEdge: 'lower',
      trimWidth: 0.016,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, bars, hoodLine, sideLine, sideBlock, ellipse, materials: { black, light, red, reversing, amber, chrome, polished } }) {
    // The hood wraps down round the lamps; its shut line runs back along the wing.
    sideLine(0, [[0.255, 0.612], [0.35, 0.59], [0.4, 0.552]], 0.006, black, 0.006);
    hoodLine([[0.98, 0.448], [0.7, 0.482], [0, 0.488]], 0.005, black);
    // A wide flattened grille of level bars in a bright rim.
    const grille = [[0, 0.315], [0.44, 0.315], [0.56, 0.35], [0.6, 0.395], [0.52, 0.44], [0.4, 0.458], [0, 0.462]];
    opening(1, 0, grille, { lift: 0.01 });
    line(1, 0, grille, 0.014, polished, 0.022);
    bars(1, 0, grille, 4, 0.011, chrome, { lift: 0.02 });
    // Upright egg-shaped lamps leaning back into the wings, a bright rim round each.
    const egg = (rx, ry, n = 12) => ellipse(0, 0, rx, ry, n).map(([u, y]) => [0.9 + u * (1 + y * 2) + y * 0.4, 0.462 + y]);
    lamp(1, 0, egg(0.22, 0.1), [
      [egg(0.195, 0.088), black],
      [ellipse(0.89, 0.455, 0.08, 0.043, 10), light, 0.02],
      [[[1.02, 0.5], [1.12, 0.51], [1.09, 0.528], [1.0, 0.522]], amber, 0.022],
    ], { rim: polished, housing: polished });
    line(1, 0, ellipse(0.89, 0.455, 0.11, 0.058, 12), 0.014, polished, 0.022, true);
    // Lower mouth with a bright line and small round lamps beside it.
    const mouth = [[0, 0.19], [0.6, 0.19], [0.66, 0.225], [0.6, 0.262], [0, 0.262]];
    opening(1, 0, mouth, { lift: 0.012 });
    bars(1, 0, mouth, 2, 0.006, chrome, { lift: 0.018 });
    lamp(1, 0, ellipse(0.86, 0.228, 0.07, 0.036, 10), [[ellipse(0.86, 0.228, 0.05, 0.026, 8), light]], { rim: polished });
    // Leaning side repeater behind the front arch.
    sideBlock(0, [[0.165, 0.52], [0.182, 0.518], [0.206, 0.59], [0.19, 0.596]], polished, 0.012);
    sideBlock(0, [[0.172, 0.535], [0.181, 0.534], [0.198, 0.582], [0.19, 0.584]], amber, 0.016);
    // Tall oval tail lamps in bright rims.
    lamp(-1, 0, ellipse(0.93, 0.505, 0.145, 0.13, 14), [
      [ellipse(0.93, 0.505, 0.13, 0.118, 14), red],
      [ellipse(0.93, 0.527, 0.055, 0.03, 8), amber, 0.018],
      [ellipse(0.93, 0.436, 0.05, 0.024, 8), reversing, 0.018],
    ], { rim: polished, housing: polished });
    line(-1, 0, [[0.74, 0.665], [0.74, 0.37], [0.66, 0.335], [0, 0.33]], 0.005, black, 0.004);
    line(-1, 0, [[0, 0.585], [0.26, 0.585]], 0.018, polished, 0.014);
  },
  interior: {
    wheel: { rim: 'round', hub: 'round', spokes: 'two', trim: 'metal' },
    seats: 'bucket',
    rearSeats: 'split',
    dashForm: 'roll',
    clusterForm: 'round',
    consoleForm: 'bridge',
    vents: 'round',
    doorCard: 'retro',
  },
};
