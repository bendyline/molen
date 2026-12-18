import {
  bake,
  cord,
  cream,
  gold,
  group,
  ink,
  leather,
  loft,
  oval,
  pine,
  ruby,
  sides,
} from './geometry.mjs';

const up = [0, 1, 0],
  forward = [0, 0, 1];
const coats = [
  '#965433',
  '#744534',
  '#ac7346',
  '#845039',
  '#a7633d',
  '#794534',
  '#ad784c',
  '#84513c',
  '#905136',
];
const bib = '#ead4ad',
  soft = '#cda682',
  dark = '#573529',
  horn = '#d3a574',
  hoof = '#322526';

// Palm, brow tine and the forks along the back-swept beam. Vary the spread
// between animals so the antlers don't form a picket fence down the traces.
function rack(deer, sign, spread) {
  const branch = (...p) =>
    loft(
      deer,
      horn,
      p.map(([x, y, z, r]) => [sign * x * spread, y, z, r]),
      6,
    );
  branch(
    [0.073, 1.57, 0.62, 0.039],
    [0.13, 1.73, 0.51, 0.034],
    [0.22, 1.87, 0.34, 0.031],
    [0.31, 2.03, 0.31, 0.026],
    [0.35, 2.16, 0.4, 0.018],
    [0.36, 2.25, 0.54, 0.005],
  );
  branch(
    [0.11, 1.69, 0.54, 0.024],
    [0.125, 1.73, 0.71, 0.019],
    [0.15, 1.79, 0.84, 0.014],
    [0.16, 1.87, 0.88, 0.004],
  );
  branch([0.14, 1.76, 0.78, 0.015], [0.14, 1.86, 0.78, 0.004]);
  branch([0.18, 1.81, 0.41, 0.022], [0.2, 1.96, 0.49, 0.016], [0.21, 2.04, 0.61, 0.004]);
  branch([0.28, 1.97, 0.32, 0.022], [0.34, 2.1, 0.22, 0.016], [0.38, 2.21, 0.25, 0.004]);
  branch([0.34, 2.14, 0.39, 0.017], [0.36, 2.28, 0.37, 0.004]);
}

function head(deer, coat, scale) {
  loft(
    deer,
    coat,
    [
      [0, 1.47, 0.5, 0.085, 0.11],
      [0, 1.49, 0.6, 0.15, 0.185],
      [0, 1.48, 0.72, 0.137, 0.16],
      [0, 1.44, 0.81, 0.106, 0.116],
      [0, 1.415, 0.95, 0.09, 0.074],
    ],
    10,
    forward,
  );
  loft(
    deer,
    bib,
    [
      [0, 1.385, 0.71, 0.095, 0.07],
      [0, 1.35, 0.85, 0.091, 0.059],
      [0, 1.365, 0.98, 0.079, 0.044],
    ],
    8,
    forward,
  );
  oval(deer, soft, [0, 1.42, 0.933], [0.097, 0.078, 0.076], 8, 5);
  oval(deer, ink, [0, 1.452, 0.984], [0.087, 0.056, 0.055], 10, 5);
  for (const s of sides) {
    // A high cheek, a pale orbital patch and a single catchlight per eye.
    oval(deer, soft, [s * 0.123, 1.517, 0.738], [0.028, 0.056, 0.065], 8, 4);
    oval(deer, ink, [s * 0.14, 1.518, 0.746], [0.023, 0.036, 0.039], 8, 5);
    oval(deer, cream, [s * 0.158, 1.532, 0.758], [0.007, 0.01, 0.01], 6, 4);
    cord(
      deer,
      dark,
      [
        [s * 0.074, 1.36, 0.973],
        [s * 0.089, 1.363, 0.911],
        [s * 0.092, 1.377, 0.86],
      ],
      0.006,
      5,
    );
    loft(
      deer,
      coat,
      [
        [s * 0.095, 1.53, 0.558, 0.035],
        [s * 0.209, 1.603, 0.495, 0.055, 0.078],
        [s * 0.309, 1.685, 0.466, 0.008],
      ],
      7,
    );
    oval(deer, bib, [s * 0.216, 1.617, 0.536], [0.09, 0.035, 0.022], 7, 4, [0, s * 0.22, s * 0.61]);
    rack(deer, s, scale);
  }
}

// The offset hock and lifted, folded carpus distinguish a hind leg from a foreleg.
// Meshes are local to shoulder / hip and knee pivots, even in the imported asset.
function leg(deer, coat, side, front, raised, bind) {
  const sign = raised ? 1 : -1;
  const joint = group(
    deer,
    deer.name + (front ? '-fore' : '-hind') + (side > 0 ? '-left' : '-right'),
    [side * 0.122, 0.93, front ? 0.33 : -0.36],
  );
  bind(joint, 'swing', sign * (front ? 0.48 : 0.4));
  let foot = joint;
  if (front) {
    const y = raised ? -0.251 : -0.405,
      z = raised ? 0.332 : 0.151;
    loft(
      joint,
      coat,
      [
        [0, 0.117, -0.035, 0.087, 0.132],
        [0, -0.073, 0.014, 0.098, 0.107],
        [0, y * 0.7, z * 0.69, 0.05],
        [0, y, z, 0.049],
      ],
      8,
    );
    foot = group(joint, `${joint.name}-knee`, [0, y, z]);
    bind(foot, 'fold', sign * 0.53);
    oval(foot, dark, [0, 0, 0], [0.053, 0.052, 0.054], 7, 4);
    foot.rotation.x = raised ? 0.94 : -0.29;
  } else {
    loft(
      joint,
      coat,
      [
        [0, 0.152, -0.026, 0.09, 0.134],
        [0, -0.01, -0.03, 0.122, 0.16],
        [0, -0.2, raised ? 0.083 : -0.025, 0.078, 0.084],
        [0, -0.34, raised ? 0.062 : -0.16, 0.051],
        [0, -0.46, raised ? -0.07 : -0.301, 0.046],
      ],
      8,
    );
    foot = group(joint, `${joint.name}-hock`, [0, -0.46, raised ? -0.07 : -0.301]);
    foot.rotation.x = raised ? -0.28 : 0.35;
  }
  loft(
    foot,
    dark,
    [
      [0, 0.026, 0, 0.046],
      [0, -0.12, -0.025, 0.033],
      [0, -0.262, -0.025, 0.031],
      [0, -0.295, -0.017, 0.037],
    ],
    7,
  );
  loft(
    foot,
    bib,
    [
      [0, -0.275, -0.02, 0.036],
      [0, -0.329, 0.004, 0.042],
      [0, -0.357, 0.024, 0.038],
    ],
    7,
  );
  loft(
    foot,
    hoof,
    [
      [0, -0.34, 0.019, 0.046, 0.048],
      [0, -0.385, 0.046, 0.056, 0.078],
      [0, -0.422, 0.06, 0.054, 0.073],
    ],
    8,
    [0, -1, 0],
  );
  if (!front) bake(foot);
}

function animal(parent, index, x, y, z, animation) {
  const deer = group(parent, index === 8 ? 'lantern-leader' : `reindeer-${index + 1}`, [x, y, z]);
  const coat = coats[index];
  const phase = `phase${index}`;
  animation.derived[phase] = {
    op: 'add',
    args: ['stride', Number(((index * 2.37) % (2 * Math.PI)).toFixed(4))],
  };
  for (const [id, op] of [
    ['swing', 'sin'],
    ['fold', 'cos'],
  ]) {
    animation.derived[id + index] = { op, args: [phase] };
  }
  function bind(part, channel, scale, property = 'rotation', axis = 'x') {
    animation.bindings.push({ node: part.name, source: channel + index, property, axis, scale });
  }
  bind(deer, 'fold', 0.046, 'position', 'y');
  bind(deer, 'swing', 0.044);

  loft(
    deer,
    coat,
    [
      [0, 0.987, -0.608, 0.088, 0.13],
      [0, 0.967, -0.505, 0.201, 0.246],
      [0, 0.955, -0.32, 0.223, 0.272],
      [0, 0.968, -0.11, 0.197, 0.214],
      [0, 0.94, 0.14, 0.219, 0.269],
      [0, 0.951, 0.31, 0.24, 0.302],
      [0, 1.003, 0.485, 0.17, 0.233],
      [0, 1.07, 0.54, 0.08, 0.146],
    ],
    12,
    forward,
  );
  loft(
    deer,
    bib,
    [
      [0, 0.901, 0.292, 0.159, 0.184],
      [0, 1.025, 0.396, 0.209, 0.215],
      [0, 1.192, 0.461, 0.178, 0.178],
      [0, 1.371, 0.54, 0.135, 0.129],
      [0, 1.488, 0.608, 0.109, 0.104],
    ],
    10,
    up,
  );
  loft(
    deer,
    coat,
    [
      [0, 1.1, 0.345, 0.155, 0.117],
      [0, 1.291, Math.LOG10E, 0.135, 0.099],
      [0, 1.477, 0.543, 0.106, 0.083],
    ],
    9,
    up,
  );
  loft(
    deer,
    cream,
    [
      [0, 1.09, -0.51, 0.067],
      [0, 1.032, -0.633, 0.075, 0.057],
      [0, 0.937, -0.675, 0.02],
    ],
    8,
  );
  head(deer, coat, 0.91 + 0.055 * (index % 4));
  // Two broad leather straps and gilt bell studs, one martingale under the chin.
  loft(
    deer,
    '#a82132',
    [
      [0, 1.092, 0.414, 0.218, 0.215],
      [0, 1.178, 0.456, 0.198, 0.199],
    ],
    12,
    up,
  );
  loft(
    deer,
    leather,
    [
      [0, 0.954, 0.125, 0.226, 0.287],
      [0, 0.953, 0.21, 0.239, 0.301],
    ],
    12,
    forward,
  );
  for (const s of sides) {
    cord(
      deer,
      leather,
      [
        [s * 0.219, 0.954, 0.158],
        [s * 0.218, 1.064, 0.309],
        [s * 0.201, 1.142, 0.446],
        [s * 0.155, 1.147, 0.587],
      ],
      0.025,
    );
    oval(deer, '#fac85f', [s * 0.209, 1.14, 0.438], [0.025, 0.048, 0.048], 8, 4);
    oval(deer, '#f3b443', [s * 0.16, 1.14, 0.58], [0.032, 0.037, 0.036], 7, 4);
    leg(deer, coat, s, true, s === (index % 2 ? 1 : -1), bind);
    leg(deer, coat, s, false, s !== (index % 2 ? 1 : -1), bind);
  }
  if (index === 8) {
    // A shield-shaped lantern with a brass hood at the leader's breast.
    loft(
      deer,
      gold,
      [
        [0, 0.846, 0.684, 0.037],
        [0, 0.899, 0.684, 0.107],
        [0, 0.92, 0.684, 0.107],
      ],
      8,
      up,
    );
    loft(
      deer,
      ruby,
      [
        [0, 0.919, 0.684, 0.092],
        [0, 0.961, 0.684, 0.107],
        [0, 1.06, 0.684, 0.09],
      ],
      8,
      up,
    );
    loft(
      deer,
      gold,
      [
        [0, 1.058, 0.684, 0.113],
        [0, 1.128, 0.658, 0.044],
      ],
      8,
      up,
    );
    oval(deer, pine, [0, 1.14, 0.633], [0.055, 0.057, 0.045], 8, 4);
  } else {
    loft(
      deer,
      gold,
      [
        [0, 1.012, 0.632, 0.072],
        [0, 1.067, 0.632, 0.049],
        [0, 1.104, 0.632, 0.033],
      ],
      8,
      up,
    );
    oval(deer, ink, [0, 1.016, 0.632], [0.024, 0.027, 0.026], 6, 4);
  }
}

export function team(root, bindings, probes) {
  const animation = {
    sources: { stride: { component: 'aircraftState', path: ['rotorAngle'] } },
    derived: {},
    bindings,
  };
  const traces = group(root, 'traces');
  for (let row = 0; row <= 4; row++) {
    const z = -2.77 + 2.24 * row;
    for (const s of row === 4 ? [0] : sides) {
      const i = 2 * row + Number(s > 0);
      const x = s * 0.79,
        y = 0.18 + 0.038 * row + (i % 2) * 0.047;
      animal(root, i, x, y, z, animation);
      probes.push([x, y + 0.99, z], [x, y + 1.47, z + 0.67]);
    }
  }
  for (const s of sides) {
    // Rein through both pairs of terrets and on to the leader.
    const points = [
      [0.367, 1.565, -4.986],
      [s * 0.423, 1.468, -4.421],
      [s * 0.803, 1.32, -4.025],
    ];
    for (let row = 0; row <= 4; row++) {
      const z = -2.77 + 2.24 * row;
      const y = 1.32 + 0.038 * row + (s > 0 && row < 4 ? 0.047 : 0);
      points.push(
        [s * (row === 4 ? 0.65 : 1), y - 0.196, z - 0.69],
        [s * (row === 4 ? 0.206 : 1), y, z + 0.44],
      );
    }
    cord(traces, '#883328', points, 0.018);
    cord(
      traces,
      leather,
      [
        [s * 0.565, 0.83, -4.68],
        [s * 0.618, 0.792, -3.51],
        [s * 0.59, 1.132, -2.61],
      ],
      0.021,
    );
    for (let i = 0; i < 3; i++) {
      const z = -2.77 + 2.24 * i;
      cord(
        traces,
        leather,
        [
          [s * 0.58, 1.26 + i * 0.038, z + 0.397],
          [s * 0.51, 1.08 + i * 0.038, z + 1.37],
          [s * 0.58, 1.25 + i * 0.038, z + 2.4],
        ],
        0.016,
      );
    }
  }
  return animation;
}
