/** 2022 Lucid Air: a smooth barrel of a body with almost no creases, a short wide nose under a slim
 * bright band, black glass from cowl to tail and one bright arch over each side window. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.215, 0.7], [0.31, 0.69], [0.39, 0.652], [0.45, 0.592], [0.485, 0.535], [0.5, 0.5]],
    hoodSections: [
      { at: 0.215, lift: [[0, 0.055], [0.4, 0.052], [0.62, 0.04], [0.84, 0.022], [1, 0]] },
      { at: 0.4, lift: [[0, 0.04], [0.4, 0.042], [0.62, 0.032], [0.84, 0.022], [1, 0]] },
      { at: 0.5, lift: [[0, 0.022], [0.4, 0.02], [0.62, 0.014], [0.84, 0.008], [1, 0]] },
    ],
    belt: [[-0.415, 0.742], [-0.33, 0.732], [-0.26, 0.715], [0, 0.692], [0.215, 0.69]],
    deck: [[-0.415, 0.742], [-0.46, 0.712], [-0.49, 0.69], [-0.5, 0.688]],
    deckSections: [
      { at: -0.5, lift: [[0, 0.035], [0.5, 0.032], [0.8, 0.018], [1, 0]] },
      { at: -0.415, lift: [[0, 0.02], [0.5, 0.02], [0.8, 0.014], [1, 0]] },
    ],
    roof: [[-0.29, 0.868], [-0.22, 0.914], [-0.14, 0.943], [-0.06, 0.95], [0.02, 0.936], [0.075, 0.9]],
    sections: [
      { at: -0.5, knots: [[0, 0.88], [0.18, 0.96], [0.36, 1], [0.56, 0.995], [0.74, 0.95], [0.88, 0.88], [1, 0.8]] },
      { at: -0.29, knots: [[0, 0.94], [0.18, 0.985], [0.36, 1], [0.56, 1], [0.74, 0.975], [0.88, 0.915], [1, 0.84]] },
      { at: -0.1, knots: [[0, 0.93], [0.18, 0.97], [0.36, 0.985], [0.56, 0.998], [0.74, 0.99], [0.88, 0.945], [1, 0.88]] },
      { at: 0.1, knots: [[0, 0.93], [0.18, 0.97], [0.36, 0.985], [0.56, 0.998], [0.74, 0.99], [0.88, 0.95], [1, 0.895]] },
      { at: 0.31, knots: [[0, 0.94], [0.16, 0.985], [0.36, 1], [0.56, 1], [0.74, 0.98], [0.88, 0.925], [1, 0.85]] },
      { at: 0.5, knots: [[0, 0.92], [0.16, 0.98], [0.36, 1], [0.56, 0.995], [0.74, 0.97], [0.88, 0.92], [1, 0.86]] },
    ],
    nose: [[0.1, 0.1], [0.14, 0.02], [0.24, 0], [0.36, 0.008], [0.45, 0.02, 1], [0.47, 0.045], [0.51, 0.06], [0.54, 0.14]],
    tail: [[0.12, 0.16], [0.2, 0.05], [0.33, 0], [0.46, 0.025], [0.56, 0.06], [0.64, 0.05], [0.7, 0]],
    windows: {
      outline: [[0.19, 0.6], [-0.255, 0.6], [-0.305, 0.735, 0.006], [-0.26, 0.835], [-0.2, 0.89], [-0.12, 0.925], [0.0, 0.93], [0.05, 0.9]],
      posts: [[-0.05, -0.068, 0.035], [-0.232, -0.196, 0.02]],
      trim: 'black',
      quarter: 'roof',
      header: 'roof',
      radius: 0.012,
      margin: 0.05,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, hoodLine, patch, opening, bars, sideLine, glassPatch, materials: { black, light, red, reversing, amber, chrome, polished, darkAlloy } }) {
    // A clamshell hood shuts along the wing top, then straight down behind the front wheel.
    hoodLine([[0.92, 0.222], [0.92, 0.4], [0.86, 0.46], [0, 0.492]], 0.006, black);
    // The satin band across the nose with a slim lamp let into each end of it.
    patch(1, 0, [[0, 0.462], [0.66, 0.458], [0.66, 0.508], [0, 0.512]], chrome, 0.012);
    line(1, 0, [[0, 0.459], [0.66, 0.455]], 0.006, black, 0.016);
    lamp(
      1,
      0,
      [[0.62, 0.456], [0.98, 0.45], [1.16, 0.47], [1.4, 0.545], [1.2, 0.545], [0.98, 0.52], [0.62, 0.51]],
      [
        ...[0.67, 0.78, 0.89, 1.0].map((u) => [[[u, 0.466], [u + 0.08, 0.465], [u + 0.084, 0.485], [u + 0.004, 0.486]], chrome]),
        [[[1.12, 0.478], [1.18, 0.488], [1.32, 0.532], [1.2, 0.526]], amber],
        [[[0.66, 0.493], [0.98, 0.497], [1.2, 0.528], [1.18, 0.532], [0.98, 0.506], [0.66, 0.501]], light],
      ],
      { rim: chrome },
    );
    // A dark slit upright in each corner, two level ones over a bright chin line.
    opening(1, 0, [[1.0, 0.2], [1.05, 0.2], [1.08, 0.4], [1.02, 0.4]]);
    const lower = [[0, 0.15], [0.62, 0.15], [0.76, 0.185], [0.72, 0.225], [0, 0.215]];
    opening(1, 0, lower, { lift: 0.006 });
    bars(1, 0, lower, 2, 0.01, darkAlloy, { lift: 0.014 });
    patch(1, 0, [[0, 0.112], [0.96, 0.112], [1.5, 0.12], [1.36, 0.15], [0.96, 0.135], [0, 0.135]], black, 0.008);
    line(1, 0, [[0, 0.118], [0.9, 0.118], [1.3, 0.14]], 0.012, polished, 0.014);
    // One unbroken lamp across the tail, bright chin line under it.
    const band = [[0, 0.605], [0.98, 0.59], [1.2, 0.592], [1.44, 0.6], [1.3, 0.628], [1.0, 0.64], [0, 0.652]];
    lamp(-1, 0, band, [
      [[[0, 0.618], [0.98, 0.605], [1.2, 0.605], [1.36, 0.608], [1.2, 0.62], [1.0, 0.627], [0, 0.64]], red],
      [[[1.02, 0.595], [1.16, 0.596], [1.16, 0.603], [1.02, 0.602]], reversing],
    ]);
    line(-1, 0, [[0, 0.597], [0.98, 0.582], [1.4, 0.592]], 0.007, polished, 0.014);
    patch(-1, 0, [[0, 0.115], [1.0, 0.12], [1.36, 0.17], [1.0, 0.21], [0, 0.215]], black, 0.006);
    line(-1, 0, [[0, 0.165], [0.96, 0.17], [1.3, 0.19]], 0.012, polished, 0.014);
    // Black glass carries on behind the bright arch to the tail.
    glassPatch(0, [[-0.332, 0.74], [-0.299, 0.815], [-0.302, 0.848], [-0.398, 0.752], [-0.392, 0.746]], black, 0.006);
    // The clamshell's side shut runs level over the arch and drops to the sill.
    sideLine(0, [[0.33, 0.52], [0.27, 0.51], [0.215, 0.508]], 0.006, black, 0.003);
    sideLine(0, [[0.24, 0.142], [-0.2, 0.158]], 0.016, polished, 0.008);
  },
  interior: {
    wheel: { rim: 'square', hub: 'small', spokes: 'two', trim: 'metal' },
    dashForm: 'shelf',
    clusterForm: 'blade',
    seats: 'shell',
    doorCard: 'luxury',
    consoleForm: 'bridge',
  },
};
