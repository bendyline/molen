/** 2005 Ford GT: a waist-high mid-engined coupe with tall front wings either side of a sunken,
 * vented nose, a narrow cabin, deep scoops ahead of broad hips and a flat tail. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.205, 0.7], [0.285, 0.722], [0.35, 0.718], [0.41, 0.678], [0.46, 0.59], [0.5, 0.46]],
    hoodSections: [
      { at: 0.205, lift: [[0, 0.025], [0.34, 0.018], [0.54, 0], [0.8, 0.002], [1, 0]] },
      { at: 0.34, lift: [[0, -0.065], [0.34, -0.07], [0.54, -0.055], [0.8, 0.012], [1, 0]] },
      { at: 0.43, lift: [[0, -0.055], [0.34, -0.06], [0.54, -0.04], [0.8, 0.01], [1, 0]] },
      { at: 0.5, lift: [[0, 0.004], [0.34, 0], [0.54, 0], [0.8, 0.002], [1, 0]] },
    ],
    belt: [[-0.36, 0.782], [-0.25, 0.79], [-0.14, 0.752], [0, 0.712], [0.12, 0.7], [0.205, 0.7]],
    deck: [[-0.36, 0.782], [-0.44, 0.745], [-0.5, 0.758]],
    deckSections: [
      { at: -0.36, lift: [[0, 0.006], [0.4, 0.004], [0.62, 0.002], [0.84, 0.006], [1, 0]] },
      { at: -0.5, lift: [[0, 0.012], [0.4, 0.01], [0.62, 0.006], [0.84, 0.004], [1, 0]] },
    ],
    roof: [[-0.13, 0.905], [-0.08, 0.94], [-0.02, 0.958], [0.03, 0.95], [0.06, 0.925]],
    roofHalf: [[-0.13, 0.27], [-0.04, 0.29], [0.06, 0.295]],
    plan: [
      [-0.5, 0.9], [-0.42, 0.965], [-0.28, 1], [-0.12, 0.955], [0.05, 0.93],
      [0.2, 0.95], [0.31, 0.975], [0.42, 0.935], [0.5, 0.87],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.92], [0.16, 0.96], [0.36, 1], [0.6, 1], [0.8, 0.975], [0.91, 0.93], [1, 0.86]] },
      { at: -0.28, knots: [[0, 0.95], [0.12, 0.985], [0.34, 1], [0.6, 1], [0.79, 0.98], [0.9, 0.92], [1, 0.78]] },
      { at: -0.1, knots: [[0, 0.96], [0.17, 0.99], [0.3, 0.935], [0.55, 0.95], [0.77, 1], [0.9, 0.95], [1, 0.84]] },
      { at: 0.12, knots: [[0, 0.95], [0.17, 0.985], [0.28, 0.925], [0.55, 0.945], [0.79, 1], [0.91, 0.955], [1, 0.87]] },
      { at: 0.31, knots: [[0, 0.95], [0.12, 0.985], [0.34, 1], [0.58, 1], [0.78, 0.98], [0.9, 0.925], [1, 0.82]] },
      { at: 0.5, knots: [[0, 0.94], [0.14, 0.98], [0.34, 1], [0.58, 1], [0.8, 0.98], [0.92, 0.94], [1, 0.88]] },
    ],
    nose: [[0.11, 0.1], [0.17, 0.02, 1], [0.32, 0], [0.4, 0.035], [0.45, 0.08]],
    tail: [[0.13, 0.12], [0.22, 0.1], [0.27, 0.05, 1], [0.3, 0, 1], [0.45, 0, 1], [0.475, 0.05, 1], [0.69, 0.055, 1], [0.76, 0.02]],
    windows: {
      outline: [[0.185, 0.6], [-0.142, 0.6], [-0.148, 0.8, 0.02], [-0.122, 0.9, 0.03], [-0.1, 1], [0.18, 1]],
      posts: [[-0.09, -0.077, 0.075, 'body']],
      margin: 0.03,
      trim: 'black',
      trimWidth: 0.008,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    L, W, H, topX, lacquer, patch, opening, bars, line, sidePatch, hoodLine, hoodPatch, wingLamp, ellipse,
    materials: { black, red, light, chrome, darkAlloy, amber },
  }) {
    const stripe = lacquer('racing-stripe', '#eceeec');
    hoodLine([[0.96, 0.21], [0.94, 0.33], [0.6, 0.362], [0.54, 0.44], [0.5, 0.478], [0, 0.482]], 0.006, black);
    for (const s of [1, -1]) {
      const on = (points) => points.map(([u, z]) => [s * u, z]);
      // Radiator outlets sunk either side of the stripes.
      hoodPatch(on([[0.36, 0.365], [0.55, 0.31], [0.56, 0.262], [0.36, 0.262]]), black, 0.01);
      // The stripes follow the sunken centre panel down to the nose.
      hoodPatch(
        [0.207, 0.25, 0.285, 0.318, 0.35, 0.38, 0.41, 0.43, 0.445, 0.46, 0.478]
          .map((z) => [(s * 0.025) / topX(z * L), z])
          .concat([0.478, 0.46, 0.445, 0.43, 0.41, 0.38, 0.35, 0.318, 0.285, 0.25, 0.207].map((z) => [(s * 0.265) / topX(z * L), z])),
        stripe,
        0.014,
      );
      // Big clear lamps lying up the front of the wings, three projectors in each.
      wingLamp(on([[0.57, 0.472], [0.82, 0.474], [0.97, 0.455], [1, 0.41], [0.95, 0.358], [0.84, 0.35], [0.7, 0.39], [0.6, 0.435]]), black, 0.015);
      wingLamp(on([[0.6, 0.467], [0.81, 0.469], [0.945, 0.451], [0.97, 0.41], [0.93, 0.366], [0.85, 0.359], [0.725, 0.396], [0.63, 0.437]]), chrome, 0.021);
      for (const [u, z, k] of [[0.72, 0.45, 1.1], [0.87, 0.433, 1.1], [0.85, 0.392, 1]]) {
        wingLamp(ellipse(s * u, z, 0.062 * k, 0.0125 * k, 10), black, 0.026);
        wingLamp(ellipse(s * u, z, 0.04 * k, 0.008 * k, 10), light, 0.031);
      }
    }
    // A wide mouth low in the nose, fogs in black pockets, a deep splitter.
    const mouth = [[0, 0.335], [0.6, 0.33], [0.68, 0.225], [0, 0.215]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 3, 0.008, darkAlloy);
    opening(1, 0, [[0.76, 0.215], [1.02, 0.225], [1.08, 0.345], [0.8, 0.34]]);
    const round = (u, y, r) => ellipse(u, y, (2 * r) / W, r / H, 14);
    patch(1, 0, round(0.905, 0.285, 0.055), chrome, 0.012);
    patch(1, 0, round(0.905, 0.285, 0.042), light, 0.016);
    patch(1, 0, [[0, 0.118], [1.12, 0.118], [1.1, 0.165], [0, 0.165]], black, 0.02);
    patch(1, 0, [[1.18, 0.4], [1.34, 0.405], [1.34, 0.44], [1.18, 0.435]], amber, 0.006);
    // The big scoop ahead of the rear wheel, set into the undercut door.
    sidePatch(0, [[-0.112, 0.56], [-0.128, 0.66], [-0.185, 0.67], [-0.198, 0.6], [-0.186, 0.42], [-0.15, 0.36]], black, 0.006);
    // A flat tail: round lamps outboard of a black mesh panel, bumper bar and diffuser below.
    patch(-1, 0, [[0, 0.495], [0.64, 0.495], [0.64, 0.68], [0, 0.68]], black, 0.005);
    bars(-1, 0, [[0.2, 0.5], [0.62, 0.5], [0.62, 0.675], [0.2, 0.675]], 4, 0.007, darkAlloy);
    patch(-1, 0, round(0.82, 0.587, 0.104), black, 0.01);
    patch(-1, 0, round(0.82, 0.587, 0.092), red, 0.017);
    patch(-1, 0, round(0.82, 0.587, 0.056), black, 0.026);
    patch(-1, 0, round(0.82, 0.587, 0.042), red, 0.034);
    patch(-1, 0, [[0, 0.13], [0.98, 0.135], [1.0, 0.265], [0, 0.265]], black, 0.006);
    for (const u of [0.24, 0.42, 0.6]) line(-1, 0, [[u, 0.14], [u, 0.255]], 0.014, darkAlloy, 0.018);
    patch(-1, 0, [[1.2, 0.4], [1.36, 0.405], [1.36, 0.44], [1.2, 0.435]], red, 0.006);
  },
  interior: {
    trim: '#26282b',
    wheel: { rim: 'round', hub: 'round', spokes: 'three', trim: 'metal' },
    dashForm: 'roll',
    clusterForm: 'visor',
    seats: 'shell',
    doorCard: 'minimal',
    consoleForm: 'tunnel',
  },
};
