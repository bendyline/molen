/** Bendy Offroad: the house trail car. A chamfered box with a belt that kicks up behind the rear
 * doors, a leaning painted pillar, twin hood ribs and paired round lamps in a black visor. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.165, 0.66], [0.3, 0.648], [0.42, 0.618], [0.47, 0.598], [0.5, 0.572]],
    hoodSections: [
      { at: 0.165, lift: [[0, 0.018], [0.3, 0.018], [0.4, 0.052], [0.62, 0.052], [0.74, 0.02], [1, 0]] },
      { at: 0.4, lift: [[0, 0.016], [0.34, 0.016], [0.42, 0.05], [0.62, 0.05], [0.74, 0.016], [1, 0]] },
      { at: 0.5, lift: [[0, 0.008], [0.38, 0.008], [0.46, 0.022], [0.62, 0.022], [0.74, 0.008], [1, 0]] },
    ],
    belt: [[-0.485, 0.735], [-0.285, 0.735, 1], [-0.21, 0.668, 1], [0.165, 0.656]],
    deck: [[-0.5, 0.732], [-0.485, 0.735]],
    roof: [[-0.445, 0.928], [-0.3, 0.955], [-0.05, 0.96], [0.04, 0.95], [0.09, 0.925]],
    roofHalf: [[-0.445, 0.385], [-0.2, 0.41], [0.09, 0.405]],
    plan: [[-0.5, 0.92], [-0.42, 0.98], [-0.28, 1], [0, 0.98], [0.3, 1], [0.42, 0.98], [0.5, 0.9]],
    sections: [
      { at: -0.5, knots: [[0, 0.93], [0.16, 0.985], [0.5, 1], [0.7, 0.99], [0.84, 0.94], [1, 0.9]] },
      { at: -0.1, knots: [[0, 0.93], [0.16, 0.985], [0.5, 0.985], [0.74, 1], [0.84, 0.965], [1, 0.925]] },
      { at: 0.25, knots: [[0, 0.93], [0.16, 0.985], [0.5, 0.995], [0.76, 1], [0.86, 0.96], [1, 0.91]] },
      { at: 0.5, knots: [[0, 0.93], [0.16, 0.985], [0.5, 1], [0.76, 0.985], [0.88, 0.94], [1, 0.89]] },
    ],
    nose: [[0.295, 0.08], [0.335, 0, 1], [0.42, 0, 1], [0.435, 0.07, 1], [0.54, 0.06], [0.575, 0.08]],
    tail: [[0.316, 0.1, 1], [0.326, 0, 1], [0.42, 0, 1], [0.43, 0.06, 1], [0.6, 0.07], [0.73, 0.1]],
    windows: {
      outline: [[0.14, 0.6], [-0.418, 0.6], [-0.39, 1], [0.082, 1]],
      posts: [[-0.045, -0.055, 0.085], [-0.262, -0.205, 0.2, 'body']],
      frame: 0.02,
      radius: 0.03,
      margin: 0.05,
      quarter: 'body',
      header: 'body',
    },
  },
  omit: ['grille', 'intake', 'valance', 'lamps', 'tail', 'badges'],
  // biome-ignore format: point tables read best a row at a time
  dress({ block, opening, bars, lamp, patch, hoodLine, sidePatch, ellipse, kits, L, W, H, materials: m }) {
    const { black, light, red, reversing, amber, chrome } = m;
    hoodLine([[0.86, 0.172], [0.86, 0.45], [0.74, 0.487], [0, 0.489]], 0.006, black);
    // A six-sided black visor holds a pair of round lamps each side of three plain bars.
    opening(1, 0, [[0, 0.452], [0.9, 0.452], [1.04, 0.505], [0.96, 0.556], [0, 0.556]]);
    bars(1, 0, [[0, 0.462], [0.42, 0.462], [0.45, 0.5], [0.42, 0.546], [0, 0.546]], 3, 0.011, chrome, { lift: 0.014 });
    for (const [u, k] of [[0.58, 0.066], [0.79, 0.078]]) {
      const round = (r) => ellipse(u, 0.504, (k * r) / (W / 2 - 0.08), (k * r) / H, 16);
      lamp(1, 0, round(1.1), [[round(1), light], [round(0.72), black, 0.018], [round(0.46), chrome, 0.021]]);
    }
    patch(1, 0, [[0.92, 0.485], [1.0, 0.505], [0.94, 0.538], [0.92, 0.538]], amber, 0.012);
    block(1, 0, [[0.62, 0.345], [0.9, 0.345], [0.9, 0.385], [0.62, 0.385]], black, 0.014);
    patch(1, 0, [[0.66, 0.355], [0.86, 0.355], [0.86, 0.375], [0.66, 0.375]], light, 0.018);
    // The house brand's plain ring on the visor's top edge and its name low on the tailgate.
    kits.front.ring(0.036, 0.006, [0, 0.575 * H, L / 2 + 0.012], chrome);
    kits.rear.text('BENDY', [-0.58, 0.49 * H, -L / 2 - 0.01], 0.075, Math.PI, black);
    // Two level bars of light at each corner of the tail.
    lamp(-1, 0, [[0.62, 0.575], [1.02, 0.575], [1.1, 0.59], [1.1, 0.66], [1.02, 0.675], [0.62, 0.675]], [
      [[[0.64, 0.64], [1.08, 0.64], [1.08, 0.662], [0.64, 0.662]], red],
      [[[0.64, 0.588], [1.08, 0.588], [1.08, 0.61], [0.64, 0.61]], red],
      [[[0.64, 0.616], [0.8, 0.616], [0.8, 0.633], [0.64, 0.633]], reversing],
    ]);
    // Three slashes in the skin behind the rear doors, under the kick in the belt.
    for (const z of [-0.36, -0.38, -0.4]) sidePatch(0, [[z, 0.66], [z + 0.009, 0.66], [z + 0.018, 0.7], [z + 0.009, 0.7]], black);
  },
  interior: {
    wheel: { rim: 'flat', hub: 'small', spokes: 'two', trim: 'accent' },
    seats: 'truck',
    dashForm: 'twin',
    clusterForm: 'round',
    consoleForm: 'walk',
    doorCard: 'utility',
  },
};
