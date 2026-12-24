/** 2014 Chevrolet Corvette (C7): long creased hood between peaked wings, a cut-back cabin over a
 * rising waist with a separate quarter window, slashed vents and a square-cut tail. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.15, 0.69], [0.25, 0.692], [0.33, 0.684], [0.4, 0.64], [0.455, 0.575], [0.5, 0.475]],
    hoodSections: [
      { at: 0.15, lift: [[0, 0.03], [0.3, 0.026], [0.46, -0.002], [0.8, -0.004], [1, 0]] },
      { at: 0.34, lift: [[0, 0.018], [0.3, 0.012], [0.46, -0.026], [0.8, -0.002], [1, 0]] },
      { at: 0.5, lift: [[0, 0.012], [0.3, 0.008], [0.5, -0.008], [0.8, 0], [1, 0]] },
    ],
    belt: [[-0.43, 0.79], [-0.28, 0.8], [-0.15, 0.762], [0, 0.712], [0.08, 0.695], [0.15, 0.69]],
    deck: [[-0.43, 0.79], [-0.47, 0.778], [-0.5, 0.762]],
    deckSections: [
      { at: -0.43, lift: [[0, 0.02], [0.4, 0.018], [0.66, 0.01], [0.86, 0.008], [1, 0]] },
      { at: -0.5, lift: [[0, 0.018], [0.4, 0.016], [0.66, 0.012], [0.86, 0.008], [1, 0]] },
    ],
    roof: [[-0.215, 0.892], [-0.16, 0.922], [-0.08, 0.938], [-0.03, 0.93], [0.012, 0.905]],
    plan: [
      [-0.5, 0.93], [-0.4, 0.985], [-0.28, 1], [-0.12, 0.945], [0.08, 0.915],
      [0.2, 0.935], [0.33, 0.96], [0.43, 0.9], [0.5, 0.82],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.92], [0.16, 0.97], [0.34, 0.99], [0.6, 1], [0.8, 0.985], [0.91, 0.94], [1, 0.87]] },
      { at: -0.29, knots: [[0, 0.95], [0.14, 0.985], [0.34, 1], [0.6, 1], [0.8, 0.985], [0.91, 0.93], [1, 0.8]] },
      { at: -0.1, knots: [[0, 0.94], [0.17, 0.985], [0.3, 0.935], [0.58, 0.95], [0.78, 1], [0.91, 0.955], [1, 0.84]] },
      { at: 0.12, knots: [[0, 0.94], [0.12, 0.98], [0.26, 0.92], [0.58, 0.94], [0.8, 1], [0.92, 0.965], [1, 0.89]] },
      { at: 0.32, knots: [[0, 0.95], [0.12, 0.985], [0.32, 1], [0.6, 1], [0.8, 0.985], [0.92, 0.945], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.94], [0.14, 0.98], [0.34, 1], [0.6, 1], [0.8, 0.98], [0.92, 0.94], [1, 0.89]] },
    ],
    nose: [[0.1, 0.12], [0.17, 0.02, 1], [0.28, 0], [0.36, 0.015], [0.43, 0.055], [0.475, 0.1]],
    tail: [[0.14, 0.12], [0.2, 0.1], [0.25, 0.04, 1], [0.45, 0, 1], [0.6, 0.01], [0.7, 0.05], [0.76, 0.12]],
    windows: {
      outline: [[0.13, 0.6], [-0.265, 0.6], [-0.287, 0.822, 0.02], [-0.22, 0.905, 0.12], [-0.15, 1], [0.1, 1]],
      posts: [[-0.163, -0.168, 0.085, 'body']],
      trim: 'black',
      trimWidth: 0.01,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({
    lamp, line, patch, opening, bars, sideLine, sidePatch, hoodLine, hoodPatch, wingLamp,
    materials: { black, red, light, chrome, reversing, darkAlloy, amber },
  }) {
    // The hood's shut line, and the bulge's edges running forward to the nose.
    hoodLine([[0.9, 0.152], [0.82, 0.3], [0.62, 0.42], [0.4, 0.462], [0, 0.468]], 0.006, black);
    // A broad outlet let into the hood behind the engine's crown, slatted across.
    hoodPatch([[-0.26, 0.31], [0.26, 0.31], [0.3, 0.262], [-0.3, 0.262]], black, 0.01);
    for (const z of [0.274, 0.286, 0.298]) hoodLine([[0.26, z], [0, z]], 0.012, darkAlloy, 0.016);
    // Long lamps lying back in the wing tops, a lit edge along the inner side.
    for (const s of [1, -1]) {
      const on = (points) => points.map(([u, z]) => [s * u, z]);
      wingLamp(on([[0.66, 0.478], [0.72, 0.43], [0.84, 0.375], [0.985, 0.33], [0.995, 0.4], [0.97, 0.45], [0.86, 0.476]]), black, 0.014);
      wingLamp(on([[0.67, 0.474], [0.73, 0.432], [0.85, 0.378], [0.87, 0.386], [0.77, 0.43], [0.72, 0.47]]), light, 0.019);
      wingLamp(on([[0.79, 0.455], [0.82, 0.435], [0.9, 0.435], [0.88, 0.457]]), chrome, 0.019);
      wingLamp(on([[0.85, 0.42], [0.88, 0.4], [0.95, 0.4], [0.93, 0.42]]), chrome, 0.019);
    }
    // A wide shallow mouth with one bright blade across it, brake ducts beside it.
    const mouth = [[0, 0.36], [0.6, 0.355], [0.74, 0.3], [0.68, 0.185], [0, 0.185]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 4, 0.008, darkAlloy);
    line(1, 0, [[0.2, 0.276], [0.68, 0.276]], 0.014, chrome, 0.02);
    patch(1, 0, [[0, 0.108], [1.1, 0.108], [1.06, 0.14], [0, 0.14]], black, 0.016);
    sidePatch(0, [[0.442, 0.36], [0.428, 0.36], [0.42, 0.45], [0.433, 0.45]], amber, 0.006);
    // Two dark slashes behind the front wheel, leaning back down to the sill crease.
    sidePatch(0, [[0.255, 0.6], [0.228, 0.605], [0.158, 0.375], [0.17, 0.335]], black, 0.014);
    sideLine(0, [[0.244, 0.575], [0.172, 0.355]], 0.014, darkAlloy, 0.022);
    // Cooling intakes on the haunches behind the quarter windows.
    sidePatch(0, [[-0.225, 0.755], [-0.3, 0.775], [-0.312, 0.75], [-0.235, 0.725]], black, 0.006);
    // Square tail lamps in pairs, a black vent outboard of each.
    lamp(
      -1,
      0,
      [[0.44, 0.61], [0.95, 0.585], [1.0, 0.6], [1.02, 0.7], [0.96, 0.716], [0.42, 0.71]],
      [
        [[[0.47, 0.625], [0.68, 0.614], [0.69, 0.695], [0.46, 0.695]], red],
        [[[0.73, 0.61], [0.95, 0.6], [0.97, 0.698], [0.735, 0.696]], red],
        [[[0.5, 0.648], [0.655, 0.641], [0.657, 0.662], [0.5, 0.668]], black, 0.02],
        [[[0.765, 0.638], [0.93, 0.631], [0.935, 0.655], [0.767, 0.66]], reversing, 0.02],
      ],
    );
    // A black lower panel rising into the corners round the centre pipes.
    patch(-1, 0, [[0, 0.14], [0.84, 0.15], [0.98, 0.42], [0.86, 0.445], [0.5, 0.4], [0, 0.4]], black, 0.005);
    line(-1, 0, [[0.52, 0.36], [0.9, 0.41]], 0.012, red, 0.016);
  },
  interior: {
    trim: '#a8232b',
    wheel: { rim: 'flat', hub: 'small', spokes: 'three', trim: 'metal' },
    dashForm: 'cockpit',
    clusterForm: 'box',
    seats: 'shell',
    doorCard: 'sweep',
    consoleForm: 'bridge',
  },
};
