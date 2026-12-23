/** 2025 Jeep Wrangler: a narrow hood tapering to an upright face, flat fenders standing clear of
 * it over the wheels, a plain tub with hung doors and a black hard top on a near-upright screen. */

/** A fender: a flat shelf from the body skin out to the full width, with a rolled lip. */
function fender({ quadMesh, kits, sideX, L, H }, side, points, { outer, material, lip = 0.07 }) {
  const n = points.length,
    middle = points.reduce(([a, b], [z, y]) => [a + z / n, b + y / n], [0, 0]),
    row = points.map(([z, y], i) => {
      const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(n - 1, i + 1)]],
        run = Math.hypot((b[0] - a[0]) * L, (b[1] - a[1]) * H),
        // Inward: at right angles to the outline, toward the wheel.
        inward = [((b[1] - a[1]) * H) / run, (-(b[0] - a[0]) * L) / run],
        toward = Math.sign(inward[0] * (middle[0] - z) * L + inward[1] * (middle[1] - y) * H) || 1,
        at = (x, k) => [side * x, y * H + inward[1] * toward * k, z * L + inward[0] * toward * k],
        body = Math.max(0.64, sideX(z * L, y * H) - 0.012);
      return [
        at(body, -0.012),
        at(outer - 0.03, 0),
        at(outer, 0.022),
        at(outer, lip),
        at(body, lip),
      ];
    });
  const hub = [side * outer * 0.8, middle[1] * H - 0.25, middle[0] * L];
  for (let k = 0; k < 4; k++)
    quadMesh(
      kits.details,
      row.slice(1).map((r, i) => [row[i][k], r[k], r[k + 1], row[i][k + 1]]),
      material,
      k === 2
        ? [side, 0, 0]
        : (q) => q[0].map((v, a) => (a ? (v + q[2][a]) / 2 - hub[a] : 0) * (k === 3 ? -1 : 1)),
    );
  for (const r of [row[0], row.at(-1)])
    quadMesh(
      kits.details,
      [
        [r[0], r[1], r[2], r[4]],
        [r[2], r[3], r[4], r[4]],
      ],
      material,
      [0, -1, 0],
    );
}

export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.158, 0.672], [0.28, 0.664], [0.4, 0.632], [0.46, 0.606], [0.5, 0.58]],
    hoodSections: [
      { at: 0.158, lift: [[0, 0.075], [0.4, 0.07], [0.62, 0.05], [0.86, 0.034], [1, 0]] },
      { at: 0.36, lift: [[0, 0.075], [0.38, 0.07], [0.56, 0.045], [0.86, 0.03], [1, 0]] },
      { at: 0.5, lift: [[0, 0.05], [0.4, 0.046], [0.6, 0.034], [0.86, 0.022], [1, 0]] },
    ],
    belt: [[-0.488, 0.662], [0.158, 0.662]],
    deck: [[-0.5, 0.662], [-0.488, 0.662]],
    roof: [[-0.45, 0.945], [-0.3, 0.965], [-0.05, 0.968], [0.05, 0.958], [0.092, 0.94]],
    roofHalf: [[-0.45, 0.365], [0.092, 0.365]],
    plan: [
      [-0.5, 0.835], [-0.42, 0.855], [0, 0.86], [0.158, 0.855, 1],
      [0.21, 0.79], [0.34, 0.735], [0.5, 0.69],
    ],
    sections: [
      { at: -0.5, knots: [[0, 0.97], [0.1, 1], [0.7, 1], [0.94, 0.995], [1, 0.965]] },
      { at: 0.12, knots: [[0, 0.97], [0.1, 1], [0.7, 1], [0.94, 0.995], [1, 0.965]] },
      { at: 0.24, knots: [[0, 0.97], [0.1, 1], [0.7, 1], [0.92, 0.985], [1, 0.93]] },
      { at: 0.5, knots: [[0, 0.97], [0.1, 1], [0.7, 1], [0.92, 0.985], [1, 0.93]] },
    ],
    nose: [[0.27, 0.04], [0.285, 0, 1], [0.372, 0, 1], [0.38, 0.14, 1], [0.5, 0.145], [0.6, 0.165]],
    tail: [[0.31, 0.22, 1], [0.318, 0.1, 1], [0.395, 0.1, 1], [0.402, 0.22, 1], [0.67, 0.22]],
    windows: {
      outline: [[0.142, 0.6], [-0.372, 0.6], [-0.367, 1], [0.098, 1]],
      posts: [[-0.0425, -0.0415, 0.17, 'body'], [-0.2085, -0.2065, 0.17]],
      frame: 0.022,
      radius: 0.05,
      margin: 0.075,
      lift: 0.02,
      quarter: 'black',
      header: 'black',
    },
  },
  omit: ['grille', 'intake', 'valance', 'lamps', 'tail', 'badges'],
  // biome-ignore format: point tables read best a row at a time
  dress(kit) {
    const { opening, lamp, patch, block, hoodLine, sideLine, sideBlock, sidePatch, ellipse, kits, W, H, L, materials: m } = kit,
      { black, light, red, reversing, amber, chrome } = m;
    for (const side of [-1, 1]) {
      fender(kit, side, [
        [0.452, 0.462], [0.436, 0.505], [0.405, 0.535], [0.34, 0.545], [0.268, 0.535], [0.236, 0.46], [0.212, 0.3],
      ], { outer: W / 2, material: black });
      fender(kit, side, [
        [-0.163, 0.3], [-0.196, 0.49], [-0.228, 0.545], [-0.3, 0.556], [-0.352, 0.545], [-0.385, 0.48], [-0.405, 0.37],
      ], { outer: W / 2, material: black });
      // Turn signal on the fender's leading edge, clear of the face.
      kits.details.box([0.12, 0.05, 0.03], [side * (W / 2 - 0.13), 0.482 * H, 0.449 * L], amber);
      // The bumper runs on past the narrow body to the wheels.
      kits.details.box([0.28, 0.165, 0.17], [side * 0.7, 0.33 * H, L / 2 - 0.1], black);
      kits.details.box([0.3, 0.15, 0.2], [side * 0.7, 0.357 * H, -L / 2 + 0.09], black);
    }
    hoodLine([[0.9, 0.168], [0.9, 0.47]], 0.007, black);
    // Dark wells between the fenders and the narrow body.
    sidePatch(0, [[0.224, 0.3], [0.25, 0.47], [0.28, 0.52], [0.4, 0.52], [0.436, 0.48], [0.436, 0.38], [0.41, 0.3]], black, 0.008);
    sidePatch(0, [[-0.385, 0.38], [-0.372, 0.48], [-0.34, 0.535], [-0.24, 0.535], [-0.205, 0.48], [-0.175, 0.31]], black, 0.008);
    // The upright painted face: round lamps outboard of five broad bevelled openings.
    for (const [i, u] of [[0, 0], [1, 0.2], [2, 0.4]])
      opening(1, i ? 0 : 1, [
        [u - 0.065, 0.43], [u - 0.03, 0.415], [u + 0.03, 0.415], [u + 0.065, 0.43],
        [u + 0.065, 0.55], [u + 0.03, 0.565], [u - 0.03, 0.565], [u - 0.065, 0.55],
      ], { trim: chrome, trimWidth: 0.006 });
    const half = 0.62, round = (k) => ellipse(0.75, 0.5, (0.095 * k) / half, (0.095 * k) / H, 18);
    lamp(1, 0, round(1.1), [[round(1), chrome], [round(0.86), light, 0.018], [round(0.42), chrome, 0.021]]);
    patch(1, 0, ellipse(0.66, 0.318, 0.075, 0.025, 10), light, 0.012);
    // Square tail lamps stand proud of the tub's corners.
    block(-1, 0, [[0.86, 0.485], [1.07, 0.485], [1.07, 0.615], [0.86, 0.615]], black, 0.045);
    for (const [y0, y1, mat] of [[0.5, 0.535, red], [0.542, 0.562, reversing], [0.569, 0.603, red]])
      patch(-1, 0, [[0.885, y0], [1.045, y0], [1.045, y1], [0.885, y1]], mat, 0.049);
    sideBlock(0, [[-0.14, 0.292], [0.2, 0.292], [0.2, 0.33], [-0.14, 0.33]], black, 0.02);
    sideLine(0, [[0.165, 0.33], [0.165, 0.65]], 0.005, black);
  },
  interior: {
    wheel: { rim: 'round', hub: 'round', spokes: 'split', trim: 'metal' },
    seats: 'bucket',
    dashForm: 'plank',
    clusterForm: 'box',
    consoleForm: 'low',
    doorCard: 'utility',
  },
};
