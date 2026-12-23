/** 2023 Land Rover Defender 90: a short upright box, almost no tail behind the rear wheels, wide
 * smooth shoulders, a square painted panel hung over the quarter glass and slim roof lights. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.186, 0.672], [0.3, 0.664], [0.4, 0.638], [0.46, 0.616], [0.485, 0.604], [0.5, 0.588]],
    hoodSections: [
      { at: 0.186, lift: [[0, 0.03], [0.4, 0.026], [0.5, 0.046], [0.82, 0.04], [1, 0]] },
      { at: 0.4, lift: [[0, 0.034], [0.42, 0.03], [0.54, 0.046], [0.84, 0.036], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.46, 0.028], [0.6, 0.026], [0.86, 0.014], [1, 0]] },
    ],
    belt: [[-0.488, 0.68], [-0.1, 0.678], [0.186, 0.672]],
    deck: [[-0.5, 0.68], [-0.488, 0.68]],
    roof: [[-0.458, 0.925], [-0.3, 0.95], [-0.1, 0.955], [0, 0.945], [0.055, 0.915]],
    roofHalf: [[-0.458, 0.4], [0.055, 0.395]],
    plan: [
      [-0.5, 0.95], [-0.4, 0.995], [-0.28, 1], [0, 0.975], [0.2, 0.985], [0.34, 1], [0.43, 0.975], [0.5, 0.9],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.96], [0.12, 0.99], [0.5, 1], [0.76, 0.99], [0.92, 0.945], [1, 0.885]] },
      { at: -0.26, knots: [[0, 0.96], [0.12, 0.99], [0.5, 1], [0.74, 1], [0.91, 0.95], [1, 0.885]] },
      { at: 0.0, knots: [[0, 0.95], [0.12, 0.985], [0.5, 0.985], [0.76, 1], [0.91, 0.96], [1, 0.9]] },
      { at: 0.33, knots: [[0, 0.96], [0.12, 0.99], [0.5, 1], [0.74, 1], [0.91, 0.95], [1, 0.87]] },
      { at: 0.5, knots: [[0, 0.95], [0.12, 0.985], [0.5, 1], [0.72, 0.99], [0.9, 0.93], [1, 0.85]] },
    ],
    nose: [[0.28, 0.08], [0.32, 0.01, 1], [0.41, 0, 1], [0.42, 0.03, 1], [0.54, 0.04], [0.59, 0.075]],
    tail: [[0.3, 0.06, 1], [0.307, 0, 1], [0.4, 0, 1], [0.41, 0.05, 1], [0.68, 0.06]],
    windows: {
      outline: [[0.155, 0.6], [-0.425, 0.6], [-0.42, 0.885], [0.075, 0.885]],
      posts: [[-0.125, -0.124, 0.1]],
      frame: 0.02,
      radius: 0.03,
      margin: 0.05,
      quarter: 'black',
      header: 'roof',
    },
  },
  omit: ['grille', 'intake', 'valance', 'lamps', 'tail', 'badges'],
  // biome-ignore format: point tables read best a row at a time
  dress(kit) {
    const { block, opening, bars, lamp, patch, hoodLine, hoodPatch, glassPatch, ellipse, W, H, materials: m } = kit,
      { black, paint, light, red, reversing, chrome } = m;
    hoodLine([[0.93, 0.194], [0.92, 0.42], [0.86, 0.472], [0, 0.482]], 0.006, black);
    for (const s of [1, -1]) hoodPatch([[s * 0.55, 0.215], [s * 0.78, 0.225], [s * 0.76, 0.34], [s * 0.6, 0.33]], black, 0.004);
    // Slim grille slot between two rounded-square lamps, a painted bar below, a mesh intake.
    opening(1, 0, [[0, 0.518], [0.6, 0.518], [0.62, 0.53], [0.6, 0.558], [0, 0.558]]);
    patch(1, 0, [[0, 0.534], [0.56, 0.534], [0.56, 0.541], [0, 0.541]], chrome, 0.012);
    opening(1, 0, [[0, 0.468], [0.5, 0.468], [0.5, 0.482], [0, 0.482]]);
    const lampBox = [[0.68, 0.478], [0.72, 0.46], [0.95, 0.463], [1.04, 0.485], [1.05, 0.555], [1.0, 0.572], [0.72, 0.57], [0.68, 0.555]],
      round = (k) => ellipse(0.83, 0.517, (0.085 * k) / (W / 2 - 0.1), (0.085 * k) / H, 16);
    lamp(1, 0, lampBox, [[round(1), light], [round(0.76), black, 0.018], [round(0.48), chrome, 0.021], [[[0.96, 0.49], [1.01, 0.497], [1.01, 0.545], [0.96, 0.548]], chrome, 0.02]]);
    opening(1, 0, [[0, 0.355], [0.6, 0.355], [0.64, 0.4], [0, 0.4]]);
    bars(1, 0, [[0, 0.355], [0.6, 0.355], [0.64, 0.4], [0, 0.4]], 3, 0.005, chrome, { lift: 0.009 });
    block(1, 0, [[0.7, 0.335], [0.95, 0.342], [0.95, 0.398], [0.7, 0.4]], black, 0.01);
    patch(1, 0, [[0.76, 0.36], [0.9, 0.362], [0.9, 0.378], [0.76, 0.378]], light, 0.014);
    // Two small square lamps, one above the other, on each side of the tail.
    lamp(-1, 0, [[0.87, 0.46], [1.02, 0.46], [1.02, 0.665], [0.87, 0.665]], [
      [[[0.89, 0.6], [1.0, 0.6], [1.0, 0.652], [0.89, 0.652]], red],
      [[[0.89, 0.535], [1.0, 0.535], [1.0, 0.587], [0.89, 0.587]], red],
      [[[0.89, 0.475], [1.0, 0.475], [1.0, 0.522], [0.89, 0.522]], reversing],
    ]);
    // A square painted panel hangs over the quarter glass; slim lights are let into the roof above it.
    glassPatch(0, [[-0.27, 0.69], [-0.19, 0.69], [-0.19, 0.875], [-0.27, 0.875]], paint, 0.014);
    for (const [a, b] of [[-0.41, -0.315], [-0.295, -0.2]]) glassPatch(0, [[a, 0.902], [b, 0.906], [b, 0.93], [a, 0.924]], black, 0.005);
  },
  interior: {
    wheel: { rim: 'round', hub: 'block', spokes: 'four', trim: 'metal' },
    seats: 'comfort',
    dashForm: 'plank',
    clusterForm: 'blade',
    consoleForm: 'bridge',
    doorCard: 'utility',
  },
};
