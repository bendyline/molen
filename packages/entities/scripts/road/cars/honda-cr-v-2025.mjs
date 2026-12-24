/** 2025 Honda CR-V: a long level hood over a plain dark grille, a bright line under the windows
 * that turns up round the quarter glass, and tail lamps standing up both sides of the rear glass. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.2, 0.696], [0.3, 0.686], [0.4, 0.665], [0.46, 0.638], [0.5, 0.595]],
    hoodSections: [
      { at: 0.2, lift: [[0, 0.045], [0.42, 0.043], [0.6, 0.032], [0.88, 0.024], [1, 0]] },
      { at: 0.4, lift: [[0, 0.042], [0.4, 0.04], [0.58, 0.026], [0.88, 0.022], [1, 0]] },
      { at: 0.5, lift: [[0, 0.022], [0.4, 0.021], [0.58, 0.012], [0.88, 0.008], [1, 0]] },
    ],
    belt: [[-0.445, 0.752], [-0.32, 0.732], [-0.18, 0.712], [0, 0.703], [0.2, 0.694]],
    deck: [[-0.5, 0.742], [-0.445, 0.752]],
    roof: [[-0.395, 0.892], [-0.28, 0.928], [-0.14, 0.952], [-0.05, 0.952], [0.0076, 0.932]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.16, 0.985], [0.36, 1], [0.6, 0.998], [0.8, 0.98], [0.93, 0.94], [1, 0.89]] },
      { at: -0.28, knots: [[0, 0.95], [0.16, 0.985], [0.36, 0.995], [0.6, 1], [0.8, 0.992], [0.93, 0.95], [1, 0.9]] },
      { at: -0.05, knots: [[0, 0.93], [0.15, 0.99], [0.32, 0.965], [0.6, 0.982], [0.84, 0.99], [0.94, 0.955], [1, 0.92]] },
      { at: 0.13, knots: [[0, 0.93], [0.15, 0.99], [0.32, 0.966], [0.6, 0.982], [0.84, 0.99], [0.94, 0.955], [1, 0.92]] },
      { at: 0.3, knots: [[0, 0.95], [0.16, 0.985], [0.36, 1], [0.6, 1], [0.84, 0.99], [0.94, 0.955], [1, 0.92]] },
      { at: 0.5, knots: [[0, 0.94], [0.16, 0.985], [0.36, 1], [0.6, 1], [0.84, 0.985], [0.94, 0.95], [1, 0.92]] },
    ],
    nose: [[0.16, 0.09], [0.21, 0.02], [0.27, 0, 1], [0.32, 0.03], [0.44, 0.02], [0.56, 0.03, 1], [0.615, 0.09]],
    tail: [[0.17, 0.1], [0.24, 0.01], [0.32, 0, 1], [0.36, 0.055, 1], [0.54, 0.07], [0.66, 0.065, 1], [0.745, 0.16]],
    windows: {
      outline: [[0.19, 0.6], [-0.21, 0.6], [-0.3, 0.77], [-0.322, 0.796, 0.03], [-0.272, 0.892, 0.05], [-0.24, 1], [0.1, 1]],
      posts: [[-0.012, -0.03, 0.09], [-0.2, -0.207, 0.045]],
      trim: 'chrome',
      trimEdge: 'lower',
      trimWidth: 0.026,
      radius: 0.025,
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, patch, opening, bars, hoodLine, sidePatch, glassPatch, quadMesh, kits, screenPoint, screens, materials: { black, light, red, reversing, amber, chrome, polished } }) {
    hoodLine([[0.93, 0.205], [0.93, 0.42], [0.86, 0.475], [0.56, 0.49], [0, 0.492]], 0.006, black);
    // A plain upright grille, level bars on black under one slim bright bar.
    const grille = [[0, 0.555], [0.56, 0.55], [0.6, 0.5], [0.55, 0.375], [0.48, 0.345], [0, 0.34]];
    opening(1, 0, grille);
    bars(1, 0, grille, 5, 0.009, chrome);
    line(1, 0, [[0, 0.568], [0.6, 0.563], [1, 0.578]], 0.012, polished, 0.018);
    // Slim headlamps carried back from the bar, dark with a light line on top.
    lamp(
      1,
      0,
      [[0.6, 0.497], [0.95, 0.51], [1.3, 0.572], [1.42, 0.606], [1.05, 0.59], [0.6, 0.557]],
      [
        [[[0.64, 0.541], [1.02, 0.571], [1.32, 0.594], [1.32, 0.601], [1.02, 0.583], [0.64, 0.551]], light],
        [[[0.66, 0.51], [0.76, 0.514], [0.76, 0.537], [0.66, 0.531]], light],
        [[[0.81, 0.516], [0.91, 0.52], [0.91, 0.548], [0.81, 0.541]], chrome],
        [[[1.0, 0.527], [1.22, 0.566], [1.2, 0.579], [1.0, 0.56]], amber],
      ],
    );
    // A broad lower mouth, and dark corner scoops cut in from the wheel side.
    const mouth = [[0, 0.195], [0.66, 0.2], [0.74, 0.262], [0.6, 0.278], [0, 0.275]];
    opening(1, 0, mouth);
    bars(1, 0, mouth, 2, 0.006, chrome);
    opening(1, 0, [[0.8, 0.215], [1.06, 0.22], [1.1, 0.33], [0.9, 0.285]]);
    // Tail lamps: a foot running forward along the side, and a post up beside the rear glass.
    lamp(
      -1,
      0,
      [[0.44, 0.618], [0.98, 0.606], [1.12, 0.622], [1.46, 0.694], [1.08, 0.742], [0.86, 0.74], [0.82, 0.682], [0.44, 0.678]],
      [
        [[[0.87, 0.69], [1.08, 0.684], [1.38, 0.694], [1.07, 0.733], [0.89, 0.732]], red],
        [[[0.72, 0.625], [0.98, 0.615], [1.1, 0.63], [1.28, 0.668], [1.06, 0.672], [0.72, 0.67]], red],
        [[[0.47, 0.628], [0.68, 0.624], [0.68, 0.668], [0.47, 0.669]], reversing],
      ],
    );
    sidePatch(0, [[-0.484, 0.7], [-0.436, 0.69], [-0.414, 0.752], [-0.462, 0.755]], red, 0.012);
    glassPatch(0, [[-0.452, 0.71], [-0.418, 0.71], [-0.386, 0.87], [-0.398, 0.888]], red, 0.01);
    for (const side of [1, -1]) {
      const at = (t, u) => {
          const [x, y, z] = screenPoint(screens.rear, t, side * u);
          return [x, y + 0.004, z - 0.01];
        },
        rows = [0, 0.3, 0.6, 0.94];
      quadMesh(kits.details, rows.slice(1).map((t, i) => [at(rows[i], 1), at(t, 1), at(t, 0.96), at(rows[i], 0.945)]), red, [0, 0.2, -1]);
    }
    patch(-1, 0, [[0, 0.662], [0.44, 0.662], [0.44, 0.678], [0, 0.678]], black, 0.006);
  },
  interior: {
    wheel: { hub: 'round', spokes: 'split', trim: 'metal' },
    dashForm: 'twin',
    clusterForm: 'visor',
    seats: 'bucket',
    rearSeats: 'split',
    doorCard: 'slab',
    consoleForm: 'tunnel',
  },
};
