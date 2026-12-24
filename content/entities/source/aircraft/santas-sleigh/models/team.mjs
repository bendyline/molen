import {
  bake,
  blend,
  cord,
  cream,
  fur,
  gold,
  group,
  ink,
  leather,
  loft,
  oval,
  pine,
  ruby,
  sides,
  smooth,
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
  // Dark at the pedicle, bone at the tines.
  const antler = blend('#9a6c43', horn, (_x, y) => (y - 1.58) / 0.35);
  const branch = (...p) =>
    loft(
      deer,
      antler,
      p.map(([x, y, z, r]) => [sign * x * spread, y, z, r]),
      5,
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
  // One long face, darker along the bridge, paling to the lips and under the chin.
  const tone = blend(coat, bib, (_x, y, z) => Math.max((1.4 - y) / 0.05, (z - 0.86) / 0.07) * 0.8);
  loft(
    deer,
    tone,
    smooth(
      [
        [0, 1.468, 0.49, 0.075, 0.1],
        [0, 1.495, 0.59, 0.146, 0.168],
        [0, 1.478, 0.71, 0.134, 0.146],
        [0, 1.441, 0.82, 0.098, 0.101],
        [0, 1.419, 0.92, 0.086, 0.083],
        [0, 1.412, 0.985, 0.056, 0.055],
      ],
      2,
    ),
    10,
    forward,
  );
  // The lower jaw, a hand narrower, leaves a soft line for the mouth.
  loft(
    deer,
    bib,
    smooth(
      [
        [0, 1.4, 0.68, 0.085, 0.06],
        [0, 1.354, 0.8, 0.075, 0.049],
        [0, 1.342, 0.9, 0.063, 0.036],
        [0, 1.348, 0.955, 0.034, 0.022],
      ],
      2,
    ),
    8,
    forward,
  );
  oval(deer, ink, [0, 1.444, 0.985], [0.074, 0.052, 0.046], 9, 6);
  for (const s of sides) {
    // A pale orbital patch, a dark eye with one catchlight, and a lid that softens it.
    oval(deer, soft, [s * 0.118, 1.52, 0.735], [0.032, 0.054, 0.062], 8, 5);
    oval(deer, ink, [s * 0.138, 1.518, 0.746], [0.022, 0.036, 0.038], 9, 6);
    oval(deer, '#ffffff', [s * 0.156, 1.532, 0.76], [0.006, 0.0095, 0.0095], 5, 4);
    loft(
      deer,
      coat,
      [
        [s * 0.131, 1.532, 0.698, 0.01],
        [s * 0.15, 1.558, 0.735, 0.0165],
        [s * 0.141, 1.546, 0.785, 0.009],
      ],
      6,
    );
    // Cupped ears, pale within.
    loft(
      deer,
      coat,
      [
        [s * 0.095, 1.545, 0.558, 0.032],
        [s * 0.165, 1.585, 0.52, 0.045, 0.062],
        [s * 0.235, 1.632, 0.492, 0.045, 0.06],
        [s * 0.312, 1.688, 0.47, 0.006],
      ],
      8,
    );
    oval(deer, bib, [s * 0.206, 1.612, 0.54], [0.078, 0.032, 0.02], 7, 4, [0, s * 0.26, s * 0.6]);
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
  // The coat darkens into the lower leg, so the joint shows no seam.
  const stocking = (end) => blend(coat, dark, (_x, y) => (y / end - 0.62) / 0.3);
  if (front) {
    const y = raised ? -0.251 : -0.405,
      z = raised ? 0.332 : 0.151;
    loft(
      joint,
      stocking(y),
      smooth(
        [
          [0, 0.117, -0.035, 0.087, 0.132],
          [0, -0.073, 0.014, 0.098, 0.107],
          [0, y * 0.7, z * 0.69, 0.05],
          [0, y, z, 0.049],
        ],
        2,
      ),
      8,
    );
    foot = group(joint, `${joint.name}-knee`, [0, y, z]);
    bind(foot, 'fold', sign * 0.53);
    oval(foot, dark, [0, 0, 0], [0.053, 0.052, 0.054], 7, 4);
    foot.rotation.x = raised ? 0.94 : -0.29;
  } else {
    loft(
      joint,
      stocking(-0.46),
      smooth(
        [
          [0, 0.152, -0.026, 0.09, 0.134],
          [0, -0.01, -0.03, 0.122, 0.16],
          [0, -0.2, raised ? 0.083 : -0.025, 0.078, 0.084],
          [0, -0.34, raised ? 0.062 : -0.16, 0.051],
          [0, -0.46, raised ? -0.07 : -0.301, 0.046],
        ],
        2,
      ),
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
    animation.bindings.push({
      node: part.name,
      source: channel + index,
      property,
      axis,
      scale,
    });
  }
  bind(deer, 'fold', 0.046, 'position', 'y');
  bind(deer, 'swing', 0.044);

  // Paler under the belly and in the middle of the rump. The flanks keep the coat, so the thigh
  // that swings through them shows no edge.
  const hide = blend(
    coat,
    soft,
    (x, y, z) =>
      Math.min(1, Math.max(0, 2.2 - Math.abs(x) / 0.075)) *
      Math.max(0.75 * ((0.84 - y) / 0.13), 0.7 * ((-0.5 - z) / 0.12)),
  );
  loft(
    deer,
    hide,
    smooth(
      [
        [0, 0.99, -0.622, 0.07, 0.1],
        [0, 0.968, -0.52, 0.19, 0.236],
        [0, 0.957, -0.32, 0.224, 0.27],
        [0, 0.962, -0.11, 0.203, 0.226],
        [0, 0.942, 0.14, 0.219, 0.262],
        [0, 0.951, 0.31, 0.236, 0.296],
        [0, 1.003, 0.485, 0.17, 0.233],
        [0, 1.07, 0.54, 0.08, 0.146],
      ],
      2,
    ),
    12,
    forward,
  );
  // The winter ruff hangs from the throat to between the forelegs.
  loft(
    deer,
    bib,
    smooth(
      [
        [0, 0.79, 0.35, 0.05, 0.05],
        [0, 0.86, 0.37, 0.14, 0.14],
        [0, 1.0, 0.402, 0.204, 0.21],
        [0, 1.192, 0.461, 0.176, 0.18],
        [0, 1.371, 0.54, 0.136, 0.131],
        [0, 1.47, 0.6, 0.11, 0.104],
      ],
      2,
    ),
    11,
    up,
    fur(0.075, 5, index),
  );
  loft(
    deer,
    coat,
    smooth(
      [
        [0, 1.07, 0.315, 0.15, 0.115],
        [0, 1.29, 0.428, 0.139, 0.104],
        [0, 1.48, 0.543, 0.11, 0.088],
      ],
      2,
    ),
    10,
    up,
  );
  loft(
    deer,
    cream,
    smooth(
      [
        [0, 1.11, -0.54, 0.05],
        [0, 1.09, -0.625, 0.064, 0.05],
        [0, 1.0, -0.672, 0.056, 0.042],
        [0, 0.92, -0.68, 0.01],
      ],
      2,
    ),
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
    // The reins leave the driver's mitten, clear the lanterns, open round the team and run
    // from terret to terret on to the leader, slack enough to sag between them.
    const points = [
      [0.35, 1.572, -4.93],
      [0.33 + s * 0.035, 1.535, -4.78],
      [0.05 + s * 0.36, 1.475, -4.42],
      [s * 0.72, 1.425, -3.95],
      [s * 0.95, 1.37, -3.4],
      [s * 1.03, 1.305, -2.85],
    ];
    for (let row = 0; row <= 4; row++) {
      const z = -2.77 + 2.24 * row;
      const y = 1.32 + 0.038 * row + (s > 0 && row < 4 ? 0.047 : 0);
      if (row === 4) points.push([s * 0.8, y - 0.115, z - 1.05], [s * 0.42, y - 0.09, z - 0.2]);
      else if (row > 0)
        points.push([s * 1.035, y - 0.115, z - 1.05], [s * 1.045, y - 0.095, z - 0.35]);
      points.push([s * (row === 4 ? 0.212 : 1.002), y, z + 0.44]);
    }
    cord(traces, '#883328', smooth(points, 3), 0.013);
    // Leather traces from the cross rail to each pair, and from pair to pair.
    cord(
      traces,
      leather,
      smooth(
        [
          [s * 0.565, 0.83, -4.62],
          [s * 0.582, 0.79, -4.1],
          [s * 0.592, 0.86, -3.4],
          [s * 0.587, 0.99, -2.95],
          [s * 0.58, 1.132, -2.61],
        ],
        2,
      ),
      0.019,
    );
    for (let i = 0; i < 3; i++) {
      const z = -2.77 + 2.24 * i;
      cord(
        traces,
        leather,
        smooth(
          [
            [s * 0.58, 1.26 + i * 0.038, z + 0.397],
            [s * 0.535, 1.12 + i * 0.038, z + 0.95],
            [s * 0.525, 1.1 + i * 0.038, z + 1.6],
            [s * 0.58, 1.25 + i * 0.038, z + 2.4],
          ],
          2,
        ),
        0.016,
      );
    }
  }
  return animation;
}
