/** 2024 Fiat Strada: a small car's nose and swept lamps ahead of a double cab, black sails
 * running from the roof down to the bed rails, dark arches and a deep dark rear bumper. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.285, 0.672], [0.35, 0.662], [0.42, 0.632], [0.465, 0.59], [0.5, 0.535]],
    hoodSections: [
      { at: 0.285, lift: [[0, 0.06], [0.44, 0.052], [0.6, 0.03], [0.84, 0.026], [1, 0]] },
      { at: 0.4, lift: [[0, 0.062], [0.42, 0.054], [0.58, 0.03], [0.84, 0.024], [1, 0]] },
      { at: 0.5, lift: [[0, 0.04], [0.42, 0.036], [0.56, 0.022], [0.84, 0.012], [1, 0]] },
    ],
    belt: [[-0.226, 0.752], [-0.12, 0.728], [0.03, 0.705], [0.18, 0.686], [0.285, 0.672]],
    deck: [[-0.5, 0.728], [-0.4, 0.738], [-0.226, 0.74]],
    roof: [[-0.2, 0.912], [-0.12, 0.935], [-0.02, 0.943], [0.05, 0.935], [0.104, 0.908]],
    plan: [[-0.5, 0.9], [-0.42, 0.975], [-0.3, 1], [-0.12, 0.965], [0.12, 0.965], [0.28, 1], [0.38, 0.98], [0.45, 0.92], [0.5, 0.86]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.14, 0.98], [0.34, 1], [0.58, 0.99], [0.78, 0.955], [0.91, 0.9], [1, 0.86]] },
      { at: -0.3, knots: [[0, 0.95], [0.14, 0.985], [0.34, 1], [0.6, 1], [0.8, 0.975], [0.92, 0.93], [1, 0.9]] },
      { at: -0.13, knots: [[0, 0.94], [0.14, 0.985], [0.3, 0.965], [0.55, 0.975], [0.78, 1], [0.9, 0.965], [1, 0.925]] },
      { at: 0.12, knots: [[0, 0.94], [0.12, 0.985], [0.24, 0.96], [0.48, 0.97], [0.7, 1], [0.88, 0.965], [1, 0.925]] },
      { at: 0.28, knots: [[0, 0.95], [0.12, 0.985], [0.32, 1], [0.58, 1], [0.76, 0.98], [0.9, 0.925], [1, 0.88]] },
      { at: 0.5, knots: [[0, 0.94], [0.14, 0.98], [0.34, 1], [0.6, 1], [0.78, 0.975], [0.92, 0.93], [1, 0.89]] },
    ],
    nose: [[0.14, 0.1], [0.21, 0.03], [0.28, 0, 1], [0.35, 0.005, 1], [0.38, 0.025], [0.48, 0.045], [0.56, 0.12]],
    tail: [[0.16, 0.07], [0.24, 0, 1], [0.36, 0, 1], [0.375, 0.07, 1], [0.55, 0.085], [0.68, 0.06, 1], [0.728, 0.07]],
    windows: {
      outline: [[0.232, 0.6, 0.02], [-0.16, 0.6, 0.03], [-0.196, 0.82, 0.04], [-0.178, 1, 0.05], [0.22, 1]],
      posts: [[-0.018, -0.026, 0.085]],
      frame: 0.02,
      radius: 0.04,
      margin: 0.036,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake'],
  // biome-ignore format: point tables read best a row at a time
  dress({ L, H, lamp, line, bars, block, opening, hoodLine, sidePatch, ellipse, quadMesh, sideX, kits, materials: { black, light, red, reversing, amber, chrome, polished } }) {
    hoodLine([[0.88, 0.29], [0.86, 0.42], [0.72, 0.476], [0, 0.49]], 0.006, black);
    // Broad dark grille under a thin bright lip, separate wide intake in the dark bumper.
    const mouth = [[0, 0.405], [0.4, 0.405], [0.52, 0.47], [0.5, 0.535], [0, 0.545]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 4, 0.008, chrome, { lift: 0.012 });
    line(1, 0, [[0, 0.55], [0.5, 0.54], [0.56, 0.5]], 0.012, polished, 0.014);
    const lower = [[0, 0.26], [0.54, 0.26], [0.62, 0.34], [0, 0.34]];
    opening(1, 0, lower, { lift: 0.012 });
    bars(1, 0, lower, 3, 0.012, black, { lift: 0.022 });
    block(1, 0, [[0, 0.205], [0.62, 0.21], [0.7, 0.245], [0, 0.24]], chrome, 0.018);
    // Lamps start beside the grille and sweep far back over the fenders.
    lamp(1, 0, [[0.55, 0.468], [0.96, 0.474], [1.3, 0.54], [1.62, 0.612], [1.2, 0.592], [0.86, 0.562], [0.56, 0.54]], [
      [[[0.6, 0.526], [0.88, 0.548], [1.2, 0.578], [1.5, 0.598], [1.2, 0.568], [0.88, 0.536], [0.6, 0.514]], light, 0.022],
      [[[0.66, 0.482], [0.77, 0.485], [0.77, 0.508], [0.66, 0.505]], chrome, 0.022],
      [[[0.82, 0.486], [0.93, 0.489], [0.95, 0.518], [0.82, 0.511]], chrome, 0.022],
      [[[1.1, 0.512], [1.24, 0.54], [1.12, 0.533]], amber, 0.022],
    ]);
    lamp(1, 0, [[0.78, 0.27], [1.06, 0.275], [1.1, 0.35], [0.86, 0.35]], [[ellipse(0.93, 0.31, 0.06, 0.026, 10), light, 0.022]]);
    // Tapering tail lamps running forward along the bed sides.
    lamp(-1, 0, [[0.62, 0.575], [1.0, 0.555], [1.3, 0.6], [1.62, 0.68], [1.0, 0.7], [0.62, 0.69]], [
      [[[0.66, 0.655], [1.0, 0.665], [1.5, 0.668], [1.0, 0.69], [0.66, 0.68]], red, 0.022],
      [[[0.86, 0.572], [1.02, 0.57], [1.3, 0.618], [1.36, 0.652], [1.0, 0.648], [0.86, 0.642]], red, 0.022],
      [[[0.66, 0.588], [0.82, 0.582], [0.82, 0.638], [0.66, 0.642]], reversing, 0.022],
    ]);
    line(-1, 0, [[0.6, 0.39], [0.6, 0.72]], 0.004, black, 0.004);
    block(-1, 0, [[0, 0.21], [1.5, 0.21], [1.5, 0.366], [0, 0.366]], black, 0.014);
    // Small dark vent on the fender ahead of the door.
    sidePatch(0, [[0.192, 0.548], [0.226, 0.556], [0.224, 0.572], [0.19, 0.566]], black, 0.01);
    // Rising dark guard along the doors.
    sidePatch(0, [[0.17, 0.225], [0.17, 0.262], [0.02, 0.272], [-0.14, 0.315], [-0.185, 0.32], [-0.17, 0.225]], black, 0.02);
    // A sail each side from the roof's rear corner down to the bed rail.
    for (const side of [1, -1]) {
      const at = ([z, y], x) => [side * x, y * H, z * L],
        inner = (y) => sideX(-0.27 * L, 0.7 * H) - 0.07 - Math.max(0, y - 0.74) * 0.95,
        sail = [[-0.196, 0.93], [-0.226, 0.93], [-0.345, 0.742], [-0.285, 0.742]],
        out = sail.map((p) => at(p, inner(p[1]) + 0.045)),
        back = sail.map((p) => at(p, inner(p[1]) - 0.02));
      quadMesh(kits.details, [out], black, [side, 0.3, 0]);
      quadMesh(kits.details, [back], black, [-side, 0, 0]);
      for (const [a, b, toward] of [[0, 1, [0, 1, 0]], [1, 2, [0, 0.6, -1]], [3, 0, [0, -0.6, 1]]])
        quadMesh(kits.details, [[out[a], out[b], back[b], back[a]]], black, toward);
    }
  },
  interior: {
    trim: '#3a3d3f',
    dash: '#292b2d',
    band: '#5b5f62',
    seatInsert: '#6d7073',
    seatStitch: '#a33a35',
    wheel: { rim: 'flat', hub: 'round', spokes: 'three', trim: 'gloss' },
    dashForm: 'wave',
    clusterForm: 'visor',
    seats: 'slim',
    rearSeats: 'bench',
    consoleForm: 'low',
    doorCard: 'utility',
  },
};
