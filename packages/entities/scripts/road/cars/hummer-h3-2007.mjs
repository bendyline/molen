/** 2007 Hummer H3: tall slab sides with three small painted-in windows, broad squared arch panels
 * in body colour, a flat bright grille between square lamps and an upright tail. */
/** A broad painted arch: flat facets round the opening, standing off the side with a bevelled edge.
 * `legs` are the heights (m) of its feet ahead of and behind the wheel. */
function archPanel({ quadMesh, kits, sideX, materials }, side, axle, legs) {
  const lift = 0.034,
    // [z ahead of the axle, y] of the inner edge, the outer edge and the foot of its bevel.
    row = [
      [0.575, legs[0], 0.74, 0.765],
      [0.555, 0.85, 0.7, 0.725, 0.96, 0.965],
      [0.45, 0.945, 0.59, 0.6, 1.07, 1.098],
      [0, 0.945, 0, 0, 1.07, 1.098],
      [-0.45, 0.945, -0.59, -0.6, 1.07, 1.098],
      [-0.555, 0.85, -0.7, -0.725, 0.96, 0.965],
      [-0.575, legs[1], -0.74, -0.765],
    ].map(([zi, yi, zo, zb, yo = yi, yb = yo]) =>
      [
        [zi, yi, lift],
        [zo, yo, lift],
        [zb, yb, 0.002],
      ].map(([z, y, up]) => [side * (sideX(axle + z, y) + up), y, axle + z]),
    );
  quadMesh(
    kits.details,
    row.slice(1).flatMap((r, i) => [0, 1].map((k) => [row[i][k], r[k], r[k + 1], row[i][k + 1]])),
    materials.paint,
    [side, 0, 0],
  );
}

export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.236, 0.668], [0.34, 0.662], [0.43, 0.63], [0.48, 0.595], [0.5, 0.565]],
    hoodSections: [
      { at: 0.236, lift: [[0, 0.055], [0.42, 0.052], [0.58, 0.03], [0.9, 0.022], [1, 0]] },
      { at: 0.4, lift: [[0, 0.07], [0.44, 0.066], [0.58, 0.026], [0.9, 0.02], [1, 0]] },
      { at: 0.5, lift: [[0, 0.03], [0.5, 0.028], [0.62, 0.014], [0.92, 0.01], [1, 0]] },
    ],
    belt: [[-0.488, 0.692], [-0.2, 0.686], [0.236, 0.668]],
    deck: [[-0.5, 0.692], [-0.488, 0.692]],
    roof: [[-0.455, 0.945], [-0.3, 0.965], [-0.05, 0.962], [0.08, 0.95], [0.148, 0.93]],
    roofHalf: [[-0.455, 0.405], [0.148, 0.4]],
    plan: [[-0.5, 0.94], [-0.42, 0.965], [0, 0.97], [0.4, 0.965], [0.46, 0.93], [0.5, 0.89]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.12, 0.99], [0.55, 1], [0.8, 0.995], [0.93, 0.97], [1, 0.94]] },
      { at: 0.0, knots: [[0, 0.95], [0.12, 0.99], [0.55, 1], [0.8, 0.995], [0.93, 0.97], [1, 0.94]] },
      { at: 0.3, knots: [[0, 0.95], [0.12, 0.99], [0.55, 1], [0.8, 0.995], [0.93, 0.965], [1, 0.925]] },
      { at: 0.5, knots: [[0, 0.95], [0.12, 0.99], [0.55, 1], [0.8, 0.99], [0.93, 0.955], [1, 0.91]] },
    ],
    nose: [[0.29, 0.05], [0.31, 0, 1], [0.405, 0, 1], [0.412, 0.06, 1], [0.5, 0.062], [0.57, 0.08]],
    tail: [[0.31, 0.08, 1], [0.318, 0, 1], [0.405, 0, 1], [0.412, 0.07, 1], [0.7, 0.08]],
    windows: {
      outline: [[0.142, 0.6], [-0.42, 0.6], [-0.416, 0.885], [0.095, 0.875], [0.142, 0.755]],
      posts: [[-0.0595, -0.0585, 0.2, 'body'], [-0.2535, -0.2525, 0.19, 'body']],
      frame: 0.02,
      radius: 0.05,
      margin: 0.045,
      lift: 0.015,
      quarter: 'body',
      header: 'body',
    },
  },
  omit: ['grille', 'intake', 'valance', 'lamps', 'tail', 'badges'],
  // biome-ignore format: point tables read best a row at a time
  dress(kit) {
    const { block, opening, lamp, patch, hoodLine, ellipse, axleFront, axleRear, W, H, materials: m } = kit;
    const { black, light, red, reversing, amber, polished } = m;
    hoodLine([[0.95, 0.245], [0.95, 0.44], [0.9, 0.485], [0, 0.49]], 0.007, black);
    // A bright flat panel with nine short upright slots, square lamps set in its ends.
    block(1, 0, [[0, 0.43], [0.9, 0.43], [0.94, 0.45], [0.94, 0.545], [0.9, 0.562], [0, 0.562]], polished, 0.02);
    for (let i = 0; i < 5; i++) {
      const u = i * 0.125;
      patch(1, i ? 0 : 1, [[u - 0.036, 0.45], [u + 0.036, 0.45], [u + 0.036, 0.543], [u - 0.036, 0.543]], black, 0.024);
    }
    const round = (k) => ellipse(0.755, 0.497, (0.078 * k) / (W / 2 - 0.08), (0.078 * k) / H, 16);
    opening(1, 0, [[0.63, 0.443], [0.88, 0.443], [0.88, 0.55], [0.63, 0.55]], { lift: 0.024 });
    patch(1, 0, round(1), polished, 0.028);
    patch(1, 0, round(0.72), light, 0.032);
    lamp(1, 0, [[0.95, 0.45], [1.1, 0.45], [1.1, 0.545], [0.95, 0.545]], [[[[0.965, 0.46], [1.09, 0.46], [1.09, 0.535], [0.965, 0.535]], amber]]);
    patch(1, 0, ellipse(0.72, 0.36, 0.06, 0.028, 12), light, 0.012);
    opening(1, 0, [[0, 0.33], [0.45, 0.33], [0.45, 0.39], [0, 0.39]]);
    // Tall narrow lamps up the tail's corners.
    lamp(-1, 0, [[0.88, 0.43], [1.05, 0.43], [1.08, 0.45], [1.08, 0.675], [0.88, 0.675]], [
      [[[0.895, 0.56], [1.065, 0.56], [1.065, 0.665], [0.895, 0.665]], red],
      [[[0.895, 0.505], [1.065, 0.505], [1.065, 0.552], [0.895, 0.552]], reversing],
      [[[0.895, 0.442], [1.065, 0.442], [1.065, 0.497], [0.895, 0.497]], red],
    ]);
    for (const side of [-1, 1]) {
      archPanel(kit, side, axleFront, [0.77, 0.56]);
      archPanel(kit, side, axleRear, [0.56, 0.77]);
    }
  },
  interior: {
    wheel: { rim: 'round', hub: 'shield', spokes: 'four', trim: 'none' },
    seats: 'truck',
    dashForm: 'arch',
    clusterForm: 'round',
    consoleForm: 'tunnel',
    doorCard: 'slab',
  },
};
