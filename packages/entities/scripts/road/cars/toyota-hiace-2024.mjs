/** 2024 Toyota Hiace Sesfikile (H200, high roof): a blunt nose over the front wheels, the windshield
 * low under a long sloping roof cap, a painted post parting the cab door from one long glass band. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: {
    hood: [[0.452, 0.556], [0.478, 0.532], [0.5, 0.5]],
    hoodSections: [
      { at: 0.452, lift: [[0, 0.05], [0.4, 0.046], [0.7, 0.03], [0.88, 0.012], [1, 0]] },
      { at: 0.5, lift: [[0, 0.04], [0.4, 0.036], [0.7, 0.02], [0.88, 0.008], [1, 0]] },
    ],
    belt: [[-0.488, 0.552], [0.12, 0.55, 1], [0.22, 0.602, 1], [0.4, 0.566], [0.452, 0.548]],
    deck: [[-0.5, 0.548], [-0.488, 0.552]],
    roof: [[-0.462, 0.925], [-0.41, 0.944], [-0.3, 0.953], [0.05, 0.956], [0.345, 0.952]],
    sections: [
      { at: -0.5, knots: [[0, 0.94], [0.15, 0.985], [0.19, 0.99], [0.5, 1], [0.73, 0.998], [0.79, 0.982], [1, 0.965]] },
      { at: -0.28, knots: [[0, 0.95], [0.15, 0.998], [0.19, 1], [0.5, 1], [0.73, 0.998], [0.79, 0.982], [1, 0.965]] },
      { at: 0.02, knots: [[0, 0.945], [0.15, 0.99], [0.19, 0.974], [0.5, 0.976], [0.73, 0.988], [0.79, 0.98], [1, 0.965]] },
      { at: 0.32, knots: [[0, 0.95], [0.15, 0.998], [0.19, 1], [0.5, 1], [0.73, 0.99], [0.79, 0.975], [1, 0.95]] },
      { at: 0.5, knots: [[0, 0.95], [0.15, 0.99], [0.19, 0.992], [0.5, 0.99], [0.73, 0.972], [0.79, 0.965], [1, 0.93]] },
    ],
    nose: [[0.109, 0.02], [0.14, 0], [0.275, 0.004, 1], [0.29, 0.03, 1], [0.36, 0.05], [0.46, 0.095], [0.53, 0.16]],
    tail: [[0.109, 0.02], [0.13, 0], [0.2, 0, 1], [0.208, 0.03, 1], [0.4, 0.035], [0.55, 0.05], [0.93, 0.07]],
    windows: {
      outline: [[0.425, 0.5, 0.01], [-0.472, 0.5, 0.08], [-0.464, 0.812, 0.08], [0.25, 0.812, 0.04], [0.36, 0.79]],
      posts: [[-0.088, -0.088, 0.03], [-0.28, -0.28, 0.02], [0.152, 0.186, 0.3, 'body'], [0.199, 0.199, 0.26, 'body']],
      margin: 0.05,
    },
  },
  omit: ['lamps', 'tail', 'rail', 'grille', 'intake', 'valance'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, line, opening, bars, hoodLine, sideLine, glassLine, patch, block, ellipse, quadMesh, kits, screenPoint, screens, mat, materials: { paint, black, light, red, reversing, amber, chrome } }) {
    hoodLine([[0.97, 0.455], [0.96, 0.485], [0, 0.494]], 0.007, black);
    // Door shuts carried up to the roof seam, and the recessed slide rail behind the door.
    glassLine(0, [[0.19, 0.6], [0.184, 0.83], [0.2, 0.845], [0.3, 0.832]], 0.007, black, 0.007);
    glassLine(0, [[0.176, 0.57], [0.17, 0.935]], 0.006, black, 0.007);
    glassLine(0, [[-0.092, 0.82], [-0.092, 0.935]], 0.006, black, 0.005);
    glassLine(0, [[-0.458, 0.925], [-0.4, 0.936], [0.1, 0.936], [0.2, 0.92]], 0.008, black, 0.005);
    sideLine(0, [[-0.095, 0.462], [-0.37, 0.462]], 0.03, black, 0.004);
    sideLine(0, [[-0.095, 0.462], [-0.37, 0.462]], 0.012, chrome, 0.008);
    // The tailgate's window is cut into a painted panel that runs on up to the high roof.
    const pane = (t, u) => { const p = screenPoint(screens.rear, t, u); return [p[0], p[1], p[2] - 0.008]; };
    const panel = [];
    for (const [t0, t1, us] of [[0, 0.09, [-1, -0.75, -0.4, 0, 0.4, 0.75, 1]], [0.7, 1, [-1, -0.75, -0.4, 0, 0.4, 0.75, 1]], [0.09, 0.7, [-1, -0.82]], [0.09, 0.7, [0.82, 1]]])
      for (const [a, b] of t1 - t0 > 0.35 ? [[t0, (t0 + t1) / 2], [(t0 + t1) / 2, t1]] : [[t0, t1]])
        for (let i = 1; i < us.length; i++) panel.push([pane(a, us[i - 1]), pane(a, us[i]), pane(b, us[i]), pane(b, us[i - 1])]);
    quadMesh(kits.shell, panel, paint, [0, 0.1, -1]);
    // Tall square lamps either side of a slim bright-barred grille.
    const slat = mat('grille-slat', '#363a3c', 0.1, 0.7);
    opening(1, 0, [[0, 0.372], [0.54, 0.372], [0.55, 0.44], [0, 0.448]], { trim: black });
    line(1, 0, [[0, 0.432], [0.54, 0.427]], 0.018, chrome, 0.014);
    line(1, 0, [[0, 0.404], [0.54, 0.402]], 0.011, chrome, 0.018);
    line(1, 0, [[0, 0.382], [0.54, 0.382]], 0.009, slat, 0.018);
    lamp(1, 0, [[0.57, 0.366], [0.94, 0.345], [1.14, 0.35], [1.17, 0.428], [1.0, 0.446], [0.57, 0.44]], [
      [[[0.6, 0.375], [0.92, 0.357], [0.98, 0.36], [0.98, 0.433], [0.6, 0.43]], chrome],
      [ellipse(0.72, 0.402, 0.06, 0.025, 10), light, 0.021],
      [ellipse(0.88, 0.396, 0.05, 0.021, 10), light, 0.021],
      [[[1.01, 0.4], [1.13, 0.4], [1.14, 0.422], [1.01, 0.433]], amber],
      [[[1.01, 0.359], [1.12, 0.361], [1.13, 0.394], [1.01, 0.394]], chrome],
    ]);
    opening(1, 0, [[0, 0.195], [0.5, 0.195], [0.56, 0.25], [0, 0.25]]);
    bars(1, 0, [[0, 0.197], [0.5, 0.197], [0.54, 0.248], [0, 0.248]], 3, 0.007, slat);
    lamp(1, 0, ellipse(0.78, 0.225, 0.075, 0.031, 12), [[ellipse(0.78, 0.225, 0.052, 0.0215, 12), chrome]]);
    // Upright corner lamps, clear at the foot, and a bright grip over the plate.
    lamp(-1, 0, [[0.86, 0.302], [1.1, 0.302], [1.1, 0.505], [1.02, 0.535], [0.88, 0.532]], [
      [[[0.88, 0.309], [1.08, 0.309], [1.08, 0.35], [0.882, 0.35]], reversing, 0.026],
      [[[0.882, 0.356], [1.08, 0.356], [1.08, 0.4], [0.886, 0.4]], red, 0.026],
      [[[0.888, 0.406], [1.08, 0.406], [1.08, 0.5], [1.01, 0.524], [0.895, 0.522]], red, 0.026],
    ]);
    block(-1, 0, [[0, 0.44], [0.42, 0.44], [0.4, 0.457], [0, 0.457]], chrome, 0.02);
    patch(-1, 0, [[0.74, 0.17], [0.9, 0.172], [0.9, 0.186], [0.74, 0.184]], red, 0.008);
  },
  interior: {
    dashForm: 'upright',
    clusterForm: 'round',
    seats: 'utility',
    rearSeats: 'bench',
    doorCard: 'utility',
    consoleForm: 'walk',
    trim: '#64696c',
    seatInsert: '#46505e',
    wheel: { rim: 'slim', hub: 'wide', spokes: 'four' },
  },
};
