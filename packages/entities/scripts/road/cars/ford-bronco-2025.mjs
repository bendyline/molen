/** 2025 Ford Bronco: a flat-sided square tub, round painted arches, round lamps at the ends of a
 * full-width black band and a black lift-off top on a painted windshield frame. */
/** A round painted arch from the bumper's top to the sill, standing off the side with a bevelled edge. */
function arch({ quadMesh, kits, sideX, R, materials }, side, axle, ahead, behind) {
  const count = 12,
    row = Array.from({ length: count + 1 }, (_, i) => {
      const at = (r) => {
        // Straight legs under the hub's height plus a hand, a half circle above.
        const a = (i / count) * Math.PI,
          y = R + 0.02 + Math.sin(a) * r;
        return [
          axle + Math.cos(a) * r,
          i === 0 ? ahead : i === count ? behind : Math.max(y, i < count / 2 ? ahead : behind),
        ];
      };
      return [
        [at(0.488), 0.038],
        [at(0.57), 0.038],
        [at(0.598), 0.002],
      ].map(([[z, y], up]) => [side * (sideX(z, y) + up), y, z]);
    });
  const quads = (k) => row.slice(1).map((r, i) => [row[i][k], r[k], r[k + 1], row[i][k + 1]]);
  quadMesh(kits.details, [...quads(0), ...quads(1)], materials.paint, [side, 0, 0]);
  // The lip turns in to the wheel well.
  quadMesh(
    kits.details,
    row
      .slice(1)
      .map((r, i) => [
        row[i][0],
        r[0],
        [r[0][0] - side * 0.06, r[0][1], r[0][2]],
        [row[i][0][0] - side * 0.06, row[i][0][1], row[i][0][2]],
      ]),
    materials.black,
    [0, -1, 0],
  );
}

export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.178, 0.7], [0.31, 0.692], [0.42, 0.668], [0.475, 0.648], [0.5, 0.63]],
    hoodSections: [
      { at: 0.178, lift: [[0, 0.03], [0.5, 0.028], [0.6, 0.008], [0.9, 0.006], [1, 0]] },
      { at: 0.4, lift: [[0, 0.036], [0.54, 0.034], [0.64, 0.01], [0.92, 0.008], [1, 0]] },
      { at: 0.5, lift: [[0, 0.018], [0.62, 0.016], [0.7, 0.006], [0.94, 0.005], [1, 0]] },
    ],
    belt: [[-0.488, 0.7], [-0.215, 0.7, 1], [-0.2, 0.688, 1], [0.178, 0.688]],
    deck: [[-0.5, 0.7], [-0.488, 0.7]],
    roof: [[-0.45, 0.945], [-0.3, 0.965], [-0.05, 0.968], [0.05, 0.962], [0.095, 0.945]],
    roofHalf: [[-0.45, 0.425], [0.095, 0.425]],
    plan: [[-0.5, 0.965], [-0.42, 1], [0.4, 1], [0.47, 0.985], [0.5, 0.965]],
    sections: [
      { at: -0.5, knots: [[0, 0.95], [0.12, 0.985], [0.6, 1], [0.86, 1], [0.92, 0.975], [1, 0.945]] },
      { at: -0.15, knots: [[0, 0.95], [0.12, 0.985], [0.6, 0.99], [0.86, 1], [0.92, 0.975], [1, 0.945]] },
      { at: 0.18, knots: [[0, 0.95], [0.12, 0.985], [0.6, 0.99], [0.84, 1], [0.91, 0.978], [1, 0.95]] },
      { at: 0.5, knots: [[0, 0.95], [0.12, 0.985], [0.6, 1], [0.84, 1], [0.92, 0.98], [1, 0.955]] },
    ],
    nose: [[0.27, 0.04], [0.285, 0, 1], [0.385, 0, 1], [0.392, 0.05, 1], [0.5, 0.05], [0.63, 0.065]],
    tail: [[0.302, 0.22, 1], [0.312, 0.14, 1], [0.395, 0.14, 1], [0.402, 0.22, 1], [0.7, 0.225]],
    windows: {
      outline: [[0.155, 0.6], [-0.385, 0.6], [-0.378, 1], [0.1, 1]],
      posts: [[-0.0415, -0.041, 0.12], [-0.2165, -0.215, 0.18]],
      frame: 0.02,
      radius: 0.045,
      margin: 0.06,
    },
  },
  omit: ['grille', 'intake', 'valance', 'lamps', 'tail', 'badges'],
  // biome-ignore format: point tables read best a row at a time
  dress(kit) {
    const { opening, bars, lamp, patch, block, hoodLine, ellipse, axleFront, axleRear, W, H, materials: m } = kit;
    const { black, light, red, reversing, amber, chrome } = m;
    hoodLine([[0.95, 0.185], [0.95, 0.47], [0.93, 0.488], [0, 0.49]], 0.007, black);
    // One black panel from corner to corner holds the lamps and a plain two-bar grille.
    opening(1, 0, [[0, 0.462], [0.97, 0.462], [1.03, 0.48], [1.03, 0.605], [0.98, 0.622], [0, 0.622]], { lift: 0.009 });
    block(1, 0, [[0, 0.53], [0.64, 0.53], [0.6, 0.556], [0, 0.556]], chrome, 0.02);
    bars(1, 0, [[0, 0.468], [0.62, 0.468], [0.62, 0.522], [0, 0.522]], 2, 0.007, chrome, { lift: 0.01 });
    const r = 0.092, round = (k) => ellipse(0.815, 0.545, (r * k) / (W / 2 - 0.03), (r * k) / H, 18);
    lamp(1, 0, round(1.12), [[round(1), light], [round(0.78), black, 0.018], [round(0.5), chrome, 0.02]], { rim: chrome });
    patch(1, 0, [[0.955, 0.505], [1.01, 0.505], [1.01, 0.585], [0.955, 0.585]], amber, 0.016);
    block(1, 0, [[0.62, 0.3], [0.86, 0.3], [0.86, 0.345], [0.62, 0.345]], black, 0.014);
    patch(1, 0, [[0.68, 0.31], [0.8, 0.31], [0.8, 0.335], [0.68, 0.335]], light, 0.019);
    // Upright tail lamps on the corners of a flat tailgate.
    lamp(-1, 0, [[0.86, 0.47], [1.03, 0.47], [1.07, 0.48], [1.07, 0.64], [1.03, 0.65], [0.86, 0.65]], [
      [[[0.885, 0.485], [1.05, 0.485], [1.05, 0.545], [0.885, 0.545]], red],
      [[[0.885, 0.6], [1.05, 0.6], [1.05, 0.637], [0.885, 0.637]], red],
      [[[0.9, 0.553], [1.0, 0.553], [1.0, 0.59], [0.9, 0.59]], reversing],
    ]);
    for (const side of [-1, 1]) {
      arch(kit, side, axleFront, 0.7, 0.535);
      arch(kit, side, axleRear, 0.535, 0.735);
    }
  },
  interior: {
    wheel: { rim: 'round', hub: 'wide', spokes: 'split', trim: 'metal' },
    seats: 'truck',
    dashForm: 'plank',
    clusterForm: 'visor',
    consoleForm: 'truck',
    doorCard: 'utility',
  },
};
