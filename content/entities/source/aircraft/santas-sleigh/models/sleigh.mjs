import {
  bake,
  box,
  brass,
  cord,
  cream,
  gold,
  group,
  leather,
  loft,
  oval,
  panel,
  pine,
  scarlet,
  sides,
} from './geometry.mjs';
import { santa } from './santa.mjs';

const wine = '#901d35',
  up = [0, 1, 0];
export const cabZ = -5.65;
export const eye = [0, 1.92, cabZ + 0.515];

function star(node, x, y, z, r) {
  const shape = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8,
      size = r * (i % 2 ? 0.29 : i % 4 ? 0.68 : 1);
    return [z + Math.cos(a) * size, y + Math.sin(a) * size];
  });
  panel(node, gold, x, 0.014, shape);
}
function side(cab, s) {
  // Laminated runners turn up into a full scroll. The two trestles rise from
  // the runners through the cross rails, leaving daylight beneath the floor.
  const profile = [
    [-1.54, 0.176],
    [-1.35, 0.082],
    [-1.12, 0.048],
    [0.992, 0.048],
    [1.215, 0.085],
    [1.426, 0.181],
    [1.564, 0.326],
    [1.614, 0.48],
    [1.58, 0.627],
    [1.486, 0.727],
    [1.355, 0.753],
    [1.243, 0.706],
    [1.196, 0.605],
    [1.231, 0.514],
    [1.306, 0.484],
    [1.365, 0.522],
  ];
  const runner = (a) => a.map(([z, y]) => [s * 0.574, y, z]);
  loft(
    cab,
    gold,
    runner(profile).map((p) => [...p, 0.061, 0.048]),
    8,
  );
  cord(
    cab,
    brass,
    runner([
      [-1.49, 0.151],
      [-1.3, 0.111],
      [-1.06, 0.078],
      [0.992, 0.078],
      [1.213, 0.114],
      [1.404, 0.204],
    ]),
    0.027,
  );
  oval(cab, gold, [s * 0.574, 0.531, 1.365], [0.066, 0.064, 0.065], 9, 5);
  for (const z of [-0.879, 0.735]) {
    for (const d of sides) {
      cord(
        cab,
        brass,
        runner([
          [z + d * 0.25, 0.072],
          [z + d * 0.139, 0.154],
          [z + d * 0.066, 0.303],
          [z, 0.461],
        ]),
        0.055,
        8,
      );
    }
    oval(cab, gold, [s * 0.604, 0.292, z], [0.076, 0.084, 0.084], 10, 5);
  }
  const rim = [
    [-1.389, 1.525],
    [-1.301, 1.608],
    [-1.179, 1.624],
    [-1.075, 1.57],
    [-0.914, 1.391],
    [-0.763, 1.25],
    [-0.544, 1.122],
    [-0.314, 1.027],
    [-0.102, 0.974],
    [0.145, 0.95],
    [0.381, 0.982],
    [0.604, 1.056],
    [0.809, 1.188],
    [0.956, 1.312],
    [1.08, 1.351],
    [1.18, 1.315],
    [1.217, 1.223],
  ];
  const sill = [
    [1.189, 1.115],
    [1.076, 0.887],
    [0.978, 0.595],
    [0.848, 0.426],
    [-1.048, 0.426],
    [-1.17, 0.559],
    [-1.205, 0.804],
    [-1.272, 1.238],
    [-1.389, 1.399],
  ];
  const points = (x, a) => a.map(([z, y]) => [s * x, y, z]);
  panel(cab, wine, s * 0.647, 0.097, [...rim, ...sill]);
  panel(cab, scarlet, s * 0.7, 0.022, [
    ...rim.slice(1, -1).map(([z, y]) => [z, y - 0.078]),
    [0.937, 0.674],
    [0.814, 0.507],
    [-1.005, 0.507],
    [-1.135, Math.LN2],
    [-1.258, 1.364],
  ]);
  cord(cab, gold, points(0.655, rim), 0.06, 10);
  cord(cab, gold, points(0.7, [rim.at(-1), ...sill, rim[0]]), 0.026, 8);
  const sweep = [
    [-1.146, 1.35],
    [-1.092, Math.SQRT2],
    [-1.04, 1.35],
    [-1.117, 1.193],
    [-1.082, 1.039],
    [-0.96, 0.886],
    [-0.688, 0.771],
    [-0.36, 0.697],
    [-0.185, 0.704],
    [-0.293, 0.764],
    [-0.676, 0.862],
    [-0.875, 0.963],
    [-0.914, 1.069],
    [-0.846, 1.083],
    [-0.81, 1.023],
  ];
  cord(cab, gold, points(0.717, sweep), 0.019);
  cord(
    cab,
    gold,
    points(0.717, [
      [0.167, 0.714],
      [0.488, 0.747],
      [0.807, 0.857],
      [0.989, 1.023],
      [1.053, 1.143],
      [1.027, 1.196],
      [0.967, 1.192],
      [0.946, 1.136],
    ]),
    0.022,
  );
  cord(
    cab,
    gold,
    points(0.717, [
      [-1.056, 0.679],
      [-0.934, 0.586],
      [0.793, 0.586],
      [0.912, 0.677],
    ]),
    0.013,
  );
  star(cab, s * 0.725, 0.744, -0.005, 0.188);
  star(cab, s * 0.725, 1.148, -1.012, 0.082);
  star(cab, s * 0.725, 1.002, 0.802, 0.087);
  for (const z of [-0.592, -0.382, 0.411, 0.6])
    oval(cab, gold, [s * 0.719, 0.638, z], [0.019, 0.02, 0.02], 8, 4);
  // The bow lanterns are also the navigation light mounts.
  box(cab, brass, [s * 0.617, 1.376, 1.071], [0.136, 0.065, 0.14]);
  loft(
    cab,
    cream,
    [
      [s * 0.617, 1.407, 1.071, 0.076],
      [s * 0.617, 1.552, 1.071, 0.091],
    ],
    8,
    up,
  );
  loft(
    cab,
    gold,
    [
      [s * 0.617, 1.552, 1.071, 0.115],
      [s * 0.617, 1.631, 1.071, 0.035],
    ],
    8,
    up,
  );
  oval(cab, gold, [s * 0.617, 1.643, 1.071], [0.034, 0.037, 0.034], 8, 4);
  oval(cab, s > 0 ? '#be3039' : pine, [s * 0.69, 1.487, 1.071], [0.036, 0.064, 0.056], 8, 5);
}

function gift(node, x, y, z, w, h, d, color, tape, angle) {
  const parcel = group(node, 'parcel', [x, y, z]);
  parcel.rotation.set(0.09, angle, angle * 0.34);
  box(parcel, color, [0, 0, 0], [w, h, d]);
  box(parcel, tape, [0, 0, 0], [w * 1.012, h * 1.022, 0.068]);
  box(parcel, tape, [0, 0, 0], [0.068, h * 1.024, d * 1.016]);
  for (const s of sides) {
    cord(
      parcel,
      tape,
      [
        [0, h / 2, 0],
        [s * 0.09, h / 2 + 0.09, 0.012],
        [s * 0.132, h / 2 + 0.046, 0],
        [s * 0.09, h / 2 + 0.018, 0],
        [0, h / 2 + 0.014, 0],
      ],
      0.021,
    );
  }
  bake(parcel);
}
function cargo(cab) {
  const sack = group(cab, 'gift-sack', [-0.12, 0, -0.717]);
  loft(
    sack,
    '#296052',
    [
      [0, 0.483, 0, 0.245, 0.229],
      [0, 0.737, 0.023, 0.443, 0.369],
      [0, 1.066, 0, 0.49, 0.405],
      [0.014, 1.423, -0.059, 0.459, 0.39],
      [-0.072, 1.645, -0.039, 0.327, 0.278],
      [-0.25, 1.813, -0.008, 0.102, 0.092],
      [-0.296, 1.942, 0, 0.222, 0.171],
    ],
    14,
    up,
  );
  loft(
    sack,
    gold,
    [
      [-0.237, 1.773, -0.011, 0.163, 0.135],
      [-0.263, 1.847, -0.008, 0.149, 0.128],
    ],
    12,
    up,
  );
  cord(
    sack,
    gold,
    [
      [-0.396, 1.81, -0.01],
      [-0.466, 1.695, -0.005],
      [-0.464, 1.514, -0.027],
    ],
    0.021,
  );
  oval(sack, gold, [-0.464, 1.501, -0.027], [0.043, 0.071, 0.043], 8, 4);
  bake(sack);
  gift(cab, 0.402, 1.45, -0.882, 0.389, 0.568, 0.416, '#b72b41', gold, -0.22);
  gift(cab, 0.38, 1.56, -0.51, 0.343, 0.369, 0.326, '#197b79', cream, 0.24);
  gift(cab, 0.106, 1.835, -0.883, 0.37, 0.324, 0.346, '#e5a34a', wine, 0.35);
  gift(cab, -0.039, 1.683, -0.585, 0.341, 0.286, 0.284, '#ac2639', gold, -0.31);
}

// On the chase side, a framed tailboard with a spruce wreath and tied velvet bow.
function tailboard(cab) {
  const back = group(cab, 'tailboard', [0, 1.003, -1.159]);
  back.rotation.x = -0.139;
  box(back, wine, [0, 0, 0], [1.284, 1.117, 0.112]);
  box(back, scarlet, [0, 0, -0.061], [1.126, 0.896, 0.025]);
  for (const s of sides) {
    cord(
      back,
      gold,
      [
        [s * 0.57, 0.451, -0.076],
        [s * 0.57, -0.451, -0.076],
      ],
      0.023,
    );
    cord(
      back,
      gold,
      [
        [-0.57, s * 0.451, -0.076],
        [0.57, s * 0.451, -0.076],
      ],
      0.023,
    );
    for (const t of sides)
      oval(back, gold, [s * 0.506, t * 0.389, -0.078], [0.03, 0.03, 0.018], 8, 4);
    oval(back, cream, [s * 0.479, 0, -0.093], [0.047, 0.062, 0.031], 9, 5);
  }
  for (let i = 0; i < 24; i++) {
    const a = (2 * Math.PI * i) / 24;
    const point = (r, z) => [r * Math.sin(a), r * Math.cos(a), z];
    oval(back, i % 2 ? pine : '#24745b', point(0.284, -0.113), [0.071, 0.107, 0.064], 7, 5, [
      0,
      0,
      0.93 - a,
    ]);
    if (i % 3 === 0) oval(back, gold, point(0.283, -0.181), [0.035, 0.035, 0.033], 8, 5);
    if (i % 3 === 1) oval(back, wine, point(0.301, -0.166), [0.042, 0.042, 0.042], 8, 5);
  }
  for (const s of sides) {
    loft(
      back,
      '#e93641',
      [
        [0, 0.25, -0.187, 0.037],
        [s * 0.128, 0.276, -0.193, 0.075],
        [s * 0.175, 0.3, -0.189, 0.093],
      ],
      8,
    );
    box(back, wine, [s * 0.079, 0.16, -0.188], [0.073, 0.244, 0.034], [0, 0, s * 0.59]);
  }
  oval(back, gold, [0, 0.25, -0.22], [0.064, 0.067, 0.054], 10, 6);
  bake(back);
}

// A hand-sized binnacle above the footwell. The dial and pointer share the
// same zero and sweep, ten major divisions of 100 mph each.
function controls(cab) {
  const panel = group(cab, 'drivers-panel', [0, 1.204, 0.932]);
  panel.rotation.x = -0.54;
  box(panel, gold, [0, 0, 0], [1.072, 0.083, 0.266]);
  box(panel, leather, [0, 0.014, 0], [1.047, 0.079, 0.245]);
  const dial = group(panel, 'speed-dial', [0, 0.058, 0]);
  loft(
    dial,
    gold,
    [
      [0, 0, 0, 0.114],
      [0, 0.012, 0, 0.11],
    ],
    24,
    up,
  );
  loft(
    dial,
    pine,
    [
      [0, 0.012, 0, 0.104],
      [0, 0.016, 0, 0.102],
    ],
    24,
    up,
  );
  const sweep = 1.5 * Math.PI;
  for (let i = 0; i <= 20; i++) {
    const a = sweep * (i / 20 - 0.5);
    box(
      dial,
      cream,
      [0.085 * Math.sin(a), 0.017, 0.085 * Math.cos(a)],
      [i % 2 ? 0.004 : 0.008, 0.003, i % 2 ? 0.012 : 0.023],
      [0, a, 0],
    );
  }
  const needle = group(dial, 'speed-needle', [0, 0.022, 0]);
  box(needle, '#ffab54', [0, 0, 0.033], [0.008, 0.005, 0.091]);
  oval(needle, gold, [0, 0.005, 0], [0.013, 0.006, 0.013], 8, 4);
  for (const [action, x, color] of [
    ['engine', -0.442, '#4baf7b'],
    ['brake', -0.3, scarlet],
  ]) {
    loft(
      panel,
      brass,
      [
        [x, 0.05, 0.015, 0.06],
        [x, 0.068, 0.015, 0.055],
      ],
      12,
      up,
    );
    const button = group(panel, `${action}-button`, [x, 0.068, 0.015]);
    button.userData.aircraftControl = {
      action,
      motion: { property: 'position', axis: 'y', scale: -0.017 },
    };
    loft(
      button,
      color,
      [
        [0, 0, 0, 0.043],
        [0, 0.033, 0, 0.043],
        [0, 0.041, 0, 0.035],
      ],
      12,
      up,
    );
    if (action === 'brake') {
      for (const s of sides) box(button, cream, [s * 0.011, 0.042, 0], [0.009, 0.004, 0.037]);
    } else {
      cord(
        button,
        cream,
        [
          [-0.014, 0.042, 0],
          [0, 0.042, 0.016],
          [0.014, 0.042, 0],
        ],
        0.005,
      );
    }
  }
  for (const [name, x, color] of [
    ['rein-stick', -0.167, pine],
    ['power-lever', 0.172, scarlet],
  ]) {
    box(panel, brass, [x, 0.058, 0], [0.059, 0.014, 0.161]);
    box(panel, leather, [x, 0.066, 0], [0.033, 0.008, 0.134]);
    const lever = group(panel, name, [x, 0.06, 0]);
    cord(
      lever,
      gold,
      [
        [0, 0, 0],
        [0, 0.113, 0],
      ],
      0.014,
      8,
    );
    oval(lever, color, [0, 0.112, 0], [0.044, 0.043, 0.043], 10, 6);
  }
  const pedals = group(panel, 'steering-pedals', [0.374, 0.076, 0]);
  box(pedals, gold, [0, 0, 0], [0.205, 0.021, 0.038]);
  for (const s of sides) box(pedals, pine, [s * 0.08, 0.017, 0], [0.059, 0.031, 0.079]);
  const turn = (node, source, axis, scale, offset = 0) => ({
    node,
    source,
    property: 'rotation',
    axis,
    scale,
    offset,
  });
  return {
    nodes: [panel.name],
    bindings: [
      turn(needle.name, 'airspeed', 'y', sweep / 447.04, -sweep / 2),
      turn('rein-stick', 'pitchInput', 'x', -0.39),
      turn('rein-stick', 'rollInput', 'z', 0.4),
      turn('power-lever', 'power', 'x', 0.9, -0.45),
      turn(pedals.name, 'yawInput', 'y', -0.35),
    ],
  };
}

export function sleigh(root, animation) {
  const cab = group(root, 'north-star-sleigh', [0, 0, cabZ]);
  for (const s of sides) side(cab, s);
  for (const z of [-0.879, 0.735]) box(cab, brass, [0, 0.384, z], [1.31, 0.115, 0.108]);
  box(cab, leather, [0, 0.465, -0.052], [1.289, 0.108, 1.99]);
  tailboard(cab);
  box(cab, scarlet, [0, 0.899, 1.004], [1.292, 0.872, 0.135], [0.243, 0, 0]);
  for (const [y, z] of [
    [1.57, -1.236],
    [1.325, 1.106],
    [0.518, -1.152],
  ])
    cord(
      cab,
      gold,
      [
        [-0.667, y, z],
        [0.667, y, z],
      ],
      0.046,
      9,
    );
  // Upholstery, rolled seat edge and a curved crest visible between the gifts.
  box(cab, leather, [0, 0.652, 0.039], [1.197, 0.317, 0.755]);
  box(cab, pine, [0, 0.828, 0.058], [1.218, 0.144, 0.736]);
  box(cab, pine, [0, 1.081, -0.26], [1.207, 0.593, 0.164], [0.197, 0, 0]);
  cord(
    cab,
    gold,
    [
      [-0.588, 1.353, -0.319],
      [0, 1.405, -0.337],
      [0.588, 1.353, -0.319],
    ],
    0.023,
  );
  cord(
    cab,
    gold,
    [
      [-0.607, 1.097, 1.131],
      [0, 0.671, 1.025],
      [0.607, 1.097, 1.131],
    ],
    0.027,
  );
  oval(cab, gold, [0, 1.049, 1.091], [0.165, 0.166, 0.045], 12, 6);
  oval(cab, pine, [0, 1.049, 1.11], [0.131, 0.137, 0.047], 12, 6);
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    cord(
      cab,
      cream,
      [
        [0, 1.049, 1.157],
        [Math.cos(a) * 0.103, 1.049 + Math.sin(a) * 0.103, 1.157],
      ],
      0.012,
    );
  }
  cargo(cab);
  santa(cab, animation);
  return controls(cab);
}
