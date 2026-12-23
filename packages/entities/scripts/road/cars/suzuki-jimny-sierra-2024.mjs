/** 2024 Suzuki Jimny Sierra: a tiny upright box with a flat hood, two square side windows in thick
 * painted pillars, squared black arches and round lamps in a black face. */
/** Painted frame round the tailgate glass, `w` wide as a share of the pane. */
function glassFrame({ screenPoint, screens, quadMesh, kits }, material, w, foot) {
  const at = (t, u) => screenPoint(screens.rear, t, u).map((v, i) => (i === 2 ? v - 0.006 : v)),
    strips = [];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [i / 4, (i + 1) / 4],
      [c, d] = [-1 + i / 2, -0.5 + i / 2];
    for (const s of [-1, 1])
      strips.push([at(a, s), at(b, s), at(b, s * (1 - w)), at(a, s * (1 - w))]);
    strips.push(
      [at(0, c), at(0, d), at(foot, d), at(foot, c)],
      [at(1, c), at(1, d), at(1 - w * 0.8, d), at(1 - w * 0.8, c)],
    );
  }
  quadMesh(kits.details, strips, material, [0, 0, -1]);
}

export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.182, 0.665], [0.3, 0.66], [0.41, 0.642], [0.47, 0.622], [0.5, 0.602]],
    hoodSections: [
      { at: 0.182, lift: [[0, 0.03], [0.55, 0.028], [0.66, 0.024], [0.78, 0.004], [1, 0]] },
      { at: 0.4, lift: [[0, 0.034], [0.55, 0.032], [0.68, 0.026], [0.8, 0.004], [1, 0]] },
      { at: 0.5, lift: [[0, 0.018], [0.6, 0.016], [0.72, 0.012], [0.84, 0.002], [1, 0]] },
    ],
    belt: [[-0.488, 0.652], [-0.15, 0.652, 1], [-0.13, 0.638, 1], [0.14, 0.634], [0.182, 0.656]],
    deck: [[-0.5, 0.652], [-0.488, 0.652]],
    roof: [[-0.47, 0.942], [-0.3, 0.952], [-0.05, 0.952], [0.06, 0.945], [0.098, 0.93]],
    roofHalf: [[-0.47, 0.43], [0.098, 0.425]],
    plan: [[-0.5, 0.975], [-0.42, 0.985], [0.4, 0.985], [0.47, 0.975], [0.5, 0.965]],
    sections: [
      { at: -0.5, knots: [[0, 0.96], [0.1, 0.985], [0.62, 1], [0.9, 0.99], [1, 0.965]] },
      { at: 0.0, knots: [[0, 0.96], [0.1, 0.985], [0.62, 1], [0.9, 0.99], [1, 0.965]] },
      { at: 0.5, knots: [[0, 0.96], [0.1, 0.985], [0.62, 1], [0.9, 0.99], [1, 0.965]] },
    ],
    nose: [[0.24, 0.03], [0.27, 0, 1], [0.38, 0, 1], [0.39, 0.055, 1], [0.6, 0.062]],
    tail: [[0.279, 0.15, 1], [0.287, 0.075, 1], [0.385, 0.075, 1], [0.395, 0.145, 1], [0.65, 0.15]],
    windows: {
      outline: [[0.138, 0.6], [-0.372, 0.6], [-0.368, 1], [0.085, 1]],
      posts: [[-0.1665, -0.1665, 0.21, 'body']],
      frame: 0.022,
      radius: 0.04,
      margin: 0.075,
      lift: 0.012,
      quarter: 'body',
      header: 'body',
    },
  },
  omit: ['grille', 'intake', 'valance', 'lamps', 'tail', 'badges'],
  // biome-ignore format: point tables read best a row at a time
  dress(kit) {
    const { patch, opening, lamp, hoodLine, ellipse, W, H, materials: m } = kit;
    const { black, light, red, reversing, amber, chrome } = m;
    hoodLine([[0.78, 0.19], [0.81, 0.488], [0, 0.49]], 0.006, black);
    // A black face from lamp to lamp with six plain upright slots.
    opening(1, 0, [[0, 0.41], [0.97, 0.41], [1, 0.43], [1, 0.57], [0.97, 0.588], [0, 0.588]]);
    for (const u of [0.065, 0.195, 0.325]) {
      patch(1, 0, [[u - 0.045, 0.44], [u + 0.045, 0.44], [u + 0.045, 0.57], [u - 0.045, 0.57]], chrome, 0.009);
      patch(1, 0, [[u - 0.038, 0.444], [u + 0.038, 0.444], [u + 0.038, 0.566], [u - 0.038, 0.566]], black, 0.012);
    }
    const round = (k) => ellipse(0.7, 0.5, (0.098 * k) / (W / 2 - 0.03), (0.098 * k) / H, 18);
    lamp(1, 0, round(1.06), [[round(1), chrome], [round(0.88), light, 0.018], [round(0.45), chrome, 0.021]], { rim: chrome });
    patch(1, 0, ellipse(0.92, 0.52, 0.045, 0.021, 10), amber, 0.012);
    glassFrame(kit, m.paint, 0.13, 0.12);
    // Level lamps let into the rear bumper, clear of the tailgate.
    lamp(-1, 0, [[0.6, 0.302], [0.98, 0.302], [1.06, 0.308], [1.06, 0.362], [0.98, 0.368], [0.6, 0.368]], [
      [[[0.78, 0.312], [0.97, 0.312], [0.97, 0.358], [0.78, 0.358]], red],
      [[[0.99, 0.314], [1.045, 0.318], [1.045, 0.353], [0.99, 0.357]], amber],
      [[[0.615, 0.312], [0.765, 0.312], [0.765, 0.358], [0.615, 0.358]], reversing],
    ]);
    patch(1, 0, ellipse(0.8, 0.32, 0.05, 0.023, 10), light, 0.012);
  },
  interior: {
    wheel: { rim: 'round', hub: 'round', spokes: 'three', trim: 'none' },
    seats: 'slim',
    dashForm: 'plank',
    clusterForm: 'twin',
    consoleForm: 'low',
    doorCard: 'utility',
  },
};
