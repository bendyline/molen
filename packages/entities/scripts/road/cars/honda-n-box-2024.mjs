/** 2024 Honda N-BOX: a tall flat-sided one-and-a-half box with a short upright nose, a pierced
 * body-colour panel between ringed lamps, black posts and slim upright tail lamps. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.34, 0.662], [0.4, 0.65], [0.45, 0.632], [0.48, 0.612], [0.5, 0.588]],
    hoodSections: [
      { at: 0.34, lift: [[0, 0.04], [0.5, 0.036], [0.8, 0.02], [0.92, 0.01], [1, 0]] },
      { at: 0.5, lift: [[0, 0.02], [0.5, 0.018], [0.8, 0.01], [0.92, 0.005], [1, 0]] },
    ],
    belt: [[-0.471, 0.672], [-0.1, 0.668], [0.34, 0.66]],
    deck: [[-0.471, 0.672], [-0.5, 0.655]],
    roof: [[-0.442, 0.95], [-0.3, 0.968], [0, 0.976], [0.14, 0.968], [0.24, 0.945]],
    plan: [[-0.5, 0.97], [-0.42, 0.995], [-0.2, 1], [0.3, 1], [0.42, 0.985], [0.5, 0.95]],
    sections: [
      { at: -0.5, knots: [[0, 0.965], [0.12, 0.995], [0.4, 1], [0.7, 0.99], [0.9, 0.975], [1, 0.955]] },
      { at: 0.1, knots: [[0, 0.965], [0.08, 0.99], [0.2, 0.982], [0.7, 1], [0.9, 0.985], [1, 0.955]] },
      { at: 0.5, knots: [[0, 0.965], [0.12, 0.995], [0.4, 1], [0.7, 0.99], [0.9, 0.975], [1, 0.95]] },
    ],
    nose: [[0.12, 0.03], [0.17, 0], [0.36, 0.002], [0.375, 0.012, 1], [0.385, 0.024, 1], [0.55, 0.03], [0.588, 0.05]],
    tail: [[0.12, 0.03], [0.17, 0], [0.24, 0.002, 1], [0.255, 0.018, 1], [0.5, 0.024], [0.655, 0.045]],
    windows: {
      outline: [[0.33, 0.6], [-0.4, 0.6, 0.07], [-0.396, 0.93, 0.03], [0.24, 0.93]],
      posts: [[0.185, 0.15, 0.06], [-0.045, -0.045, 0.1], [-0.262, -0.26, 0.09]],
      frame: 0.016,
      radius: 0.03,
      quarter: 'body',
    },
  },
  omit: ['lamps', 'tail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, bars, patch, block, hoodLine, sideLine, ellipse, materials: { black, light, red, reversing, amber, darkAlloy, greyTrim } }) {
    hoodLine([[0.93, 0.345], [0.93, 0.44], [0.9, 0.49], [0, 0.494]], 0.005, black);
    // Broad rounded lamps, each with a plain round ring light.
    lamp(1, 0, [[0.58, 0.462], [0.64, 0.446], [1.06, 0.452], [1.12, 0.48], [1.12, 0.556], [1.04, 0.578], [0.6, 0.57], [0.56, 0.55]], [
      [ellipse(0.78, 0.514, 0.05, 0.021, 10), reversing, 0.024],
      [[[1.05, 0.5], [1.095, 0.505], [1.095, 0.535], [1.05, 0.535]], amber],
    ]);
    line(1, 0, ellipse(0.78, 0.514, 0.11, 0.045, 16), 0.013, light, 0.022, true);
    // The panel between them is body colour, pierced with a field of small holes.
    line(1, 0, [[0, 0.452], [0.53, 0.452], [0.53, 0.568], [0, 0.568]], 0.004, black, 0.004);
    for (let row = 0; row < 5; row++)
      for (let k = 0; k < 11; k++) {
        const u = 0.09 + k * 0.04,
          y = 0.47 + row * 0.02;
        patch(1, 0, [[u - 0.011, y], [u, y - 0.006], [u + 0.011, y], [u, y + 0.006]], black, 0.005);
      }
    const slot = [[0, 0.392], [0.44, 0.392], [0.48, 0.402], [0.48, 0.42], [0, 0.42]];
    opening(1, 0, slot);
    // Lower mouth across the bumper, solid ends and a barred middle.
    const mouth = [[0, 0.2], [0.8, 0.2], [0.94, 0.225], [0.96, 0.318], [0.88, 0.318], [0.8, 0.3], [0, 0.3]],
      middle = [[0, 0.205], [0.54, 0.205], [0.54, 0.294], [0, 0.294]];
    opening(1, 0, mouth, { floor: darkAlloy });
    patch(1, 0, middle, black, 0.008);
    bars(1, 0, middle, 3, 0.008, greyTrim);
    // Slim lamps up the rear corners.
    lamp(-1, 0, [[0.93, 0.4], [1.08, 0.4], [1.1, 0.42], [1.06, 0.652], [0.94, 0.652]], [
      [[[0.95, 0.46], [1.065, 0.46], [1.045, 0.64], [0.955, 0.64]], red],
      [[[0.95, 0.412], [1.07, 0.412], [1.068, 0.45], [0.95, 0.45]], reversing],
    ]);
    line(-1, 0, [[0.89, 0.65], [0.89, 0.29], [0.82, 0.245], [0, 0.245]], 0.005, black, 0.004);
    block(-1, 0, [[0, 0.522], [0.3, 0.522], [0.28, 0.545], [0, 0.545]], greyTrim, 0.01);
    patch(-1, 0, [[0.82, 0.172], [1.0, 0.176], [1.0, 0.19], [0.82, 0.187]], red, 0.007);
    // The sliding door's track, below the glass from the door to the tail.
    sideLine(0, [[-0.29, 0.44], [-0.475, 0.44]], 0.014, black, 0.006);
  },
  interior: {
    wheel: { rim: 'round', hub: 'wide', spokes: 'two', trim: 'none' },
    seats: 'slim',
    rearSeats: 'bench',
    dashForm: 'shelf',
    clusterForm: 'box',
    consoleForm: 'bench',
    doorCard: 'utility',
  },
};
