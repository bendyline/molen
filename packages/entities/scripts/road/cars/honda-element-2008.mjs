/** 2008 Honda Element: an upright box with grey unpainted bumpers, sills and roof, body-colour
 * frames round the two door windows, a dark cargo bay under a stepped roof and square eyes. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.29, 0.668], [0.37, 0.65], [0.44, 0.622], [0.48, 0.592], [0.5, 0.565]],
    hoodSections: [
      { at: 0.29, lift: [[0, 0.045], [0.46, 0.042], [0.6, 0.026], [0.86, 0.018], [1, 0]] },
      { at: 0.42, lift: [[0, 0.04], [0.46, 0.036], [0.62, 0.02], [0.86, 0.014], [1, 0]] },
      { at: 0.5, lift: [[0, 0.02], [0.46, 0.018], [0.64, 0.01], [0.86, 0.006], [1, 0]] },
    ],
    belt: [[-0.477, 0.69], [-0.22, 0.684], [0.06, 0.67], [0.29, 0.664]],
    deck: [[-0.477, 0.69], [-0.5, 0.672]],
    roof: [[-0.44, 0.935], [-0.3, 0.952], [-0.225, 0.957], [-0.05, 0.965], [0.06, 0.957], [0.168, 0.925]],
    plan: [[-0.5, 0.92], [-0.4, 0.975], [-0.28, 1], [0, 0.985], [0.24, 0.995], [0.36, 0.995], [0.44, 0.955], [0.5, 0.88]],
    sections: [
      { at: -0.5, knots: [[0, 0.97], [0.16, 1], [0.34, 1], [0.62, 0.99], [0.84, 0.965], [1, 0.925]] },
      { at: -0.3, knots: [[0, 0.97], [0.16, 0.99], [0.34, 1], [0.64, 1], [0.8, 0.965], [1, 0.925]] },
      { at: -0.1, knots: [[0, 0.985], [0.16, 0.99], [0.24, 0.958], [0.62, 0.975], [0.84, 0.965], [1, 0.925]] },
      { at: 0.14, knots: [[0, 0.985], [0.16, 0.99], [0.24, 0.955], [0.62, 0.975], [0.84, 0.965], [1, 0.925]] },
      { at: 0.31, knots: [[0, 0.97], [0.16, 0.99], [0.34, 1], [0.64, 1], [0.8, 0.96], [1, 0.915]] },
      { at: 0.5, knots: [[0, 0.97], [0.16, 1], [0.34, 1], [0.62, 0.985], [0.84, 0.965], [1, 0.935]] },
    ],
    nose: [[0.16, 0.04], [0.21, 0, 1], [0.355, 0, 1], [0.372, 0.03, 1], [0.39, 0.055], [0.52, 0.075], [0.565, 0.105]],
    tail: [[0.16, 0.05], [0.2, 0, 1], [0.315, 0, 1], [0.33, 0.055, 1], [0.5, 0.062], [0.672, 0.085]],
    windows: {
      outline: [[0.215, 0.6, 0.02], [-0.432, 0.6, 0.03], [-0.42, 0.918, 0.03], [-0.216, 0.918], [-0.212, 0.9], [-0.05, 0.91], [0.105, 0.9, 0.04]],
      posts: [[-0.058, -0.064, 0.14, 'body'], [-0.236, -0.228, 0.11, 'body']],
      frame: 0.02,
      radius: 0.04,
      margin: 0.03,
      header: 'body',
      quarter: 'body',
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ H, L, lamp, line, opening, bars, patch, block, sideBlock, sidePatch, hoodLine, ellipse, quadMesh, kits, roofPoint, roofEdge, roofWAt, glassX, beltLine, materials: { black, light, red, reversing, amber, chrome, greyTrim, roofPaint, darkAlloy } }) {
    hoodLine([[0.9, 0.3], [0.9, 0.44], [0.84, 0.482], [0, 0.488]], 0.006, black);
    // The cargo bay's roof stands over the front one: a cap with its own leading edge, running
    // down the sides to the head of the quarter window.
    const side = (s, z, y, lift) => {
        const t = (y - beltLine(z)) / (roofEdge(z) - beltLine(z));
        return [s * (glassX(z) + (roofWAt(z) - glassX(z)) * t + lift), y, z];
      },
      us = [-1, -0.75, -0.4, 0, 0.4, 0.75, 1],
      front = -0.222 * L,
      cap = [front, -0.3 * L, -0.38 * L, -0.4395 * L],
      top = (z, u, up = 0.02) => { const p = roofPoint(z, u); return [p[0] + Math.sign(u) * (Math.abs(u) === 1 ? 0.012 : 0), p[1] + up, z]; };
    quadMesh(kits.shell, cap.slice(1).flatMap((z, i) => us.slice(1).map((u, j) => [top(cap[i], us[j]), top(cap[i], u), top(z, u), top(z, us[j])])), roofPaint, [0, 1, 0]);
    quadMesh(kits.shell, us.slice(1).map((u, j) => [top(front, us[j]), top(front, u), top(front + 0.05, u, -0.003), top(front + 0.05, us[j], -0.003)]), roofPaint, [0, 0.6, 1]);
    quadMesh(kits.shell, us.slice(1).map((u, j) => [top(cap[3], us[j]), top(cap[3], u), top(cap[3], u, -0.01), top(cap[3], us[j], -0.01)]), roofPaint, [0, 0, -1]);
    for (const s of [1, -1]) {
      quadMesh(kits.shell, cap.slice(1).map((z, i) => [top(cap[i], s), top(z, s), side(s, z, 0.915 * H, 0.012), side(s, cap[i], 0.915 * H, 0.012)]), roofPaint, [s, 0.1, 0]);
      quadMesh(kits.shell, [[top(front, s), side(s, front, 0.915 * H, 0.012), side(s, front, 0.915 * H, 0), top(front + 0.02, s, -0.004)]], roofPaint, [s * 0.2, 0, 1]);
    }
    // Two broad bars in a plain opening between square, deep-set lamps.
    const grille = [[0, 0.44], [0.46, 0.44], [0.52, 0.53], [0, 0.53]];
    opening(1, 0, grille);
    line(1, 0, grille, 0.008, greyTrim, 0.014);
    bars(1, 0, grille, 2, 0.026, darkAlloy, { lift: 0.02 });
    lamp(1, 0, [[0.62, 0.42], [1.0, 0.424], [1.03, 0.44], [1.03, 0.538], [0.98, 0.548], [0.62, 0.542], [0.585, 0.52], [0.585, 0.44]], [
      [ellipse(0.8, 0.482, 0.13, 0.046, 12), reversing],
      [ellipse(0.8, 0.482, 0.085, 0.03, 10), light, 0.02],
      [ellipse(0.965, 0.445, 0.035, 0.014, 8), chrome],
    ]);
    // Grey bumper: a wide mouth under the grille and a round well in each corner.
    const mouth = [[0, 0.245], [0.42, 0.245], [0.5, 0.36], [0, 0.36]];
    opening(1, 0, mouth, { lift: 0.022 });
    bars(1, 0, mouth, 3, 0.008, greyTrim, { lift: 0.028 });
    opening(1, 0, ellipse(0.86, 0.29, 0.1, 0.038, 12), { trim: darkAlloy, trimWidth: 0.006, lift: 0.022 });
    // Amber side lamps ahead of the front arch.
    sidePatch(0, [[0.375, 0.545], [0.4, 0.542], [0.418, 0.556], [0.41, 0.574], [0.378, 0.572]], amber, 0.008);
    // Unpainted sill cladding from arch to arch.
    sideBlock(0, [[-0.176, 0.152], [0.208, 0.152], [0.205, 0.222], [-0.173, 0.222]], greyTrim, 0.012);
    // Tail: lamps clear at the head, a lower gate split from the upper hatch, a grey step.
    lamp(-1, 0, [[0.8, 0.365], [1.06, 0.355], [1.12, 0.4], [1.12, 0.535], [1.05, 0.56], [0.8, 0.56]], [
      [[[0.82, 0.49], [1.05, 0.49], [1.05, 0.548], [0.82, 0.548]], reversing],
      [[[0.82, 0.378], [1.05, 0.37], [1.1, 0.405], [1.1, 0.48], [0.82, 0.48]], red],
    ]);
    line(-1, 0, [[0.77, 0.668], [0.77, 0.345], [0, 0.345]], 0.005, black, 0.004);
    line(-1, 0, [[0, 0.56], [0.77, 0.56]], 0.006, black, 0.004);
    patch(-1, 0, [[0, 0.4], [0.32, 0.4], [0.32, 0.5], [0, 0.5]], black, 0.003);
    block(-1, 0, [[0, 0.515], [0.2, 0.515], [0.2, 0.535], [0, 0.535]], black, 0.01);
    block(-1, 0, [[0, 0.27], [0.72, 0.27], [0.76, 0.312], [0, 0.312]], darkAlloy, 0.03);
  },
  interior: {
    wheel: { rim: 'round', hub: 'shield', spokes: 'four', trim: 'none' },
    seats: 'utility',
    rearSeats: 'split',
    dashForm: 'upright',
    clusterForm: 'visor',
    consoleForm: 'walk',
    doorCard: 'utility',
    seatInsert: '#3f6b86',
  },
};
