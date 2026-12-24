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
  pad,
  ring,
  sides,
  smooth,
} from './geometry.mjs';

const up = [0, 1, 0],
  red = '#cf2633',
  fold = '#a61c2c',
  hair = '#fff6e6',
  silver = '#e9e2d6';
const skin = '#f4b78c',
  blush = '#ec7f66',
  glove = '#1d5a48';
/** A sleeve's rings and a trim's, rounded through the authored sections. */
const cloth = (node, color, path, n = 14) => loft(node, color, smooth(path, 2), n);
const trim = (node, path, n = 20, axis = up, seed = 0) =>
  loft(node, hair, smooth(path, 2), n, axis, fur(0.05, 8, seed));

// Bright eyes behind half-moon spectacles, framed by a fur brim and a layered beard.
function face(body) {
  const head = group(body, 'santa-smile', [0, 1.836, 0.197]);
  head.rotation.y = -0.1;
  // The cheeks and the nose flush where they catch the cold.
  const flushed = blend(skin, blush, (x, y, z) => {
    const cheek = Math.hypot((Math.abs(x) - 0.128) / 0.085, (y + 0.035) / 0.07);
    return z > 0.05 ? 0.95 * Math.max(0, 1 - cheek * cheek) : 0;
  });
  oval(head, flushed, [0, 0, 0.017], [0.213, 0.222, 0.203], 18, 13);
  // White hair, full at the nape and over the ears.
  loft(
    head,
    hair,
    smooth(
      [
        [0, -0.262, -0.09, 0.1, 0.07],
        [0, -0.225, -0.088, 0.19, 0.15],
        [0, -0.14, -0.076, 0.238, 0.2],
        [0, -0.02, -0.062, 0.243, 0.206],
        [0, 0.09, -0.05, 0.232, 0.2],
        [0, 0.17, -0.04, 0.2, 0.18],
      ],
      2,
    ),
    22,
    up,
    // Locks that wave as they fall to the collar.
    (a, i) => 1 + 0.085 * Math.sin(7 * a + 1.3 * Math.sin(i * 0.8)) * Math.min(1, (12 - i) / 5),
  );
  for (const s of sides) {
    oval(head, skin, [s * 0.212, -0.012, 0.024], [0.035, 0.06, 0.04], 10, 6);
    // Sideburns run down into the beard.
    oval(head, hair, [s * 0.199, -0.085, 0.072], [0.042, 0.115, 0.066], 10, 7, [0, 0, -s * 0.12]);
    oval(head, flushed, [s * 0.119, -0.027, 0.17], [0.069, 0.052, 0.044], 14, 9);
    // Eyes: white, a blue iris, the pupil and one catchlight, under a lid creased by the smile.
    const eye = [s * 0.079, 0.038];
    oval(head, '#fffaf2', [...eye, 0.196], [0.038, 0.037, 0.02], 14, 9, [0, s * 0.3, 0]);
    oval(head, '#4a86ad', [s * 0.076, 0.037, 0.212], [0.0215, 0.0235, 0.0085], 12, 6, [
      0,
      s * 0.3,
      0,
    ]);
    oval(head, ink, [s * 0.0755, 0.037, 0.2185], [0.013, 0.0145, 0.005], 10, 5, [0, s * 0.3, 0]);
    oval(head, '#ffffff', [s * 0.0755 + 0.007, 0.045, 0.223], [0.0052, 0.0052, 0.003], 6, 4);
    loft(
      head,
      skin,
      smooth(
        [
          [s * 0.036, 0.04, 0.205, 0.006],
          [s * 0.055, 0.063, 0.212, 0.0145],
          [s * 0.081, 0.069, 0.207, 0.016],
          [s * 0.107, 0.057, 0.193, 0.014],
          [s * 0.125, 0.032, 0.178, 0.005],
        ],
        2,
      ),
      8,
    );
    loft(
      head,
      hair,
      smooth(
        [
          [s * 0.024, 0.098, 0.216, 0.009],
          [s * 0.055, 0.119, 0.216, 0.024],
          [s * 0.1, 0.122, 0.196, 0.024],
          [s * 0.15, 0.09, 0.158, 0.006],
        ],
        3,
      ),
      9,
      undefined,
      fur(0.12, 4, s),
    );
    // Spectacles sit low on the nose, their arms run back under the brim.
    ring(head, gold, [s * 0.082, 0.026, 0.24], 0.051, 0.0052, [0, s * 0.2, 0], 22, 5);
    cord(
      head,
      gold,
      [
        [s * 0.132, 0.034, 0.23],
        [s * 0.19, 0.04, 0.13],
        [s * 0.215, 0.035, 0.03],
      ],
      0.0045,
      5,
    );
  }
  cord(
    head,
    gold,
    smooth(
      [
        [-0.034, 0.036, 0.25],
        [0, 0.047, 0.26],
        [0.034, 0.036, 0.25],
      ],
      2,
    ),
    0.0052,
    5,
  );

  // The beard falls in one full mass, forked into curls below the chin.
  loft(
    head,
    hair,
    smooth(
      [
        [0, -0.43, 0.262, 0.03, 0.03],
        [0, -0.375, 0.236, 0.105, 0.078],
        [0, -0.28, 0.185, 0.178, 0.126],
        [0, -0.165, 0.134, 0.218, 0.146],
        [0, -0.085, 0.1, 0.216, 0.13],
        [0, -0.045, 0.07, 0.196, 0.1],
      ],
      2,
    ),
    22,
    up,
    fur(0.055, 9, 1),
  );
  for (const s of sides)
    for (const [x, y, z, w, h, lean] of [
      [0.05, -0.335, 0.272, 0.058, 0.115, 0.16],
      [0.112, -0.272, 0.246, 0.062, 0.118, 0.3],
      [0.166, -0.19, 0.192, 0.056, 0.108, 0.34],
    ])
      loft(
        head,
        x > 0.1 && x < 0.15 ? silver : hair,
        smooth(
          [
            [s * (x + h * lean), y + h, z - 0.045, 0.012],
            [s * (x + h * lean * 0.5), y + h * 0.5, z - 0.008, w * 0.82],
            [s * x, y, z, w],
            [s * (x - h * lean * 0.7), y - h * 0.62, z - 0.004, w * 0.66],
            [s * (x - h * lean * 0.4), y - h, z + 0.012, 0.008],
          ],
          2,
        ),
        9,
      );
  // A laughing mouth, then the mustache sweeping over it to upturned tips.
  oval(head, '#6b1f2a', [0, -0.127, 0.238], [0.069, 0.047, 0.028], 16, 9);
  oval(head, '#e0645d', [0, -0.152, 0.252], [0.04, 0.019, 0.014], 10, 6);
  oval(head, cream, [0, -0.1, 0.257], [0.05, 0.015, 0.01], 12, 5);
  for (const s of sides)
    loft(
      head,
      hair,
      smooth(
        [
          [s * 0.003, -0.06, 0.24, 0.022],
          [s * 0.045, -0.07, 0.262, 0.043],
          [s * 0.098, -0.089, 0.25, 0.042],
          [s * 0.15, -0.088, 0.22, 0.029],
          [s * 0.19, -0.055, 0.19, 0.014],
          [s * 0.203, -0.022, 0.18, 0.004],
        ],
        3,
      ),
      11,
      undefined,
      fur(0.05, 5, s),
    );
  oval(
    head,
    blend(skin, '#e8735c', (_x, _y, z) => (z - 0.2) / 0.06),
    [0, -0.012, 0.23],
    [0.051, 0.046, 0.055],
    14,
    10,
  );

  // A soft crown flopped to one side over a deep fur brim.
  loft(
    head,
    blend(red, fold, (_x, y) => (0.28 - y) / 0.09),
    smooth(
      [
        [0, 0.16, -0.012, 0.216, 0.209],
        [0, 0.252, -0.02, 0.218, 0.211],
        [0.04, 0.352, -0.03, 0.172, 0.165],
        [0.122, 0.426, -0.06, 0.116, 0.108],
        [0.222, 0.412, -0.104, 0.076],
        [0.296, 0.318, -0.136, 0.044],
        [0.315, 0.255, -0.145, 0.026],
      ],
      3,
    ),
    20,
    undefined,
    // Two soft creases where the crown folds over.
    (a, i) => 1 + (i > 5 && i < 16 ? 0.035 * Math.sin(3 * a + i * 0.8) : 0),
  );
  trim(
    head,
    [
      [0, 0.134, -0.018, 0.205, 0.2],
      [0, 0.153, -0.018, 0.245, 0.236],
      [0, 0.198, -0.018, 0.258, 0.248],
      [0, 0.243, -0.018, 0.244, 0.235],
      [0, 0.263, -0.018, 0.205, 0.198],
    ],
    24,
  );
  loft(
    head,
    hair,
    smooth(
      [
        [0.318, 0.15, -0.146, 0.02],
        [0.318, 0.172, -0.146, 0.07],
        [0.318, 0.228, -0.146, 0.094],
        [0.318, 0.284, -0.146, 0.07],
        [0.318, 0.306, -0.146, 0.02],
      ],
      2,
    ),
    14,
    up,
    fur(0.08, 5, 2),
  );
}

export function santa(cab, animation) {
  const body = group(cab, 'santa');
  // The coat rounds over a seated lap; a fur placket, hem and belt follow its front.
  loft(
    body,
    red,
    smooth(
      [
        [0, 0.88, 0.176, 0.31, 0.316],
        [0, 0.955, 0.17, 0.372, 0.352],
        [0, 1.09, 0.152, 0.389, 0.374],
        [0, 1.23, 0.124, 0.379, 0.36],
        [0, 1.4, 0.084, 0.335, 0.296],
        [0, 1.535, 0.065, 0.268, 0.214],
        [0, 1.63, 0.069, 0.136, 0.145],
      ],
      2,
    ),
    22,
    up,
  );
  trim(
    body,
    [
      [0, 0.852, 0.184, 0.3, 0.32],
      [0, 0.878, 0.184, 0.366, 0.364],
      [0, 0.926, 0.18, 0.392, 0.38],
      [0, 0.972, 0.176, 0.374, 0.358],
    ],
    24,
  );
  loft(
    body,
    leather,
    [
      [0, 1.058, 0.158, 0.386, 0.37],
      [0, 1.068, 0.157, 0.4, 0.386],
      [0, 1.176, 0.137, 0.396, 0.379],
      [0, 1.187, 0.135, 0.382, 0.364],
    ],
    22,
    up,
  );
  // An open buckle: a frame of four bars round the belt, and its tongue.
  const buckle = group(body, 'buckle', [0, 1.122, 0.531]);
  buckle.rotation.x = 0.17;
  for (const s of sides) {
    pad(buckle, gold, [s * 0.082, 0, 0], [0.03, 0.168, 0.036], 0.011);
    pad(buckle, gold, [0, s * 0.069, 0], [0.19, 0.03, 0.036], 0.011);
  }
  pad(buckle, gold, [-0.036, 0, 0.008], [0.1, 0.02, 0.026], 0.008);
  bake(buckle);
  loft(
    body,
    hair,
    smooth(
      [
        [0, 1.187, 0.476, 0.056, 0.03],
        [0, 1.3, 0.436, 0.064, 0.042],
        [0, 1.42, 0.366, 0.062, 0.043],
        [0, 1.545, 0.268, 0.06, 0.043],
      ],
      2,
    ),
    12,
    up,
    fur(0.09, 5),
  );
  // One deep collar of fur under the beard.
  trim(
    body,
    [
      [0, 1.51, 0.082, 0.24, 0.21],
      [0, 1.532, 0.082, 0.292, 0.258],
      [0, 1.585, 0.086, 0.288, 0.256],
      [0, 1.632, 0.086, 0.212, 0.2],
    ],
    24,
  );
  for (const s of sides) {
    // Seated thighs, then boots with a fur cuff and a rounded toe.
    loft(
      body,
      fold,
      smooth(
        [
          [s * 0.15, 0.93, 0.27, 0.13],
          [s * 0.178, 0.935, 0.42, 0.158],
          [s * 0.186, 0.918, 0.58, 0.146],
          [s * 0.186, 0.84, 0.668, 0.122],
          [s * 0.186, 0.78, 0.67, 0.1],
        ],
        2,
      ),
      12,
    );
    loft(
      body,
      ink,
      [
        [s * 0.193, 0.53, 0.728, 0.108, 0.13],
        [s * 0.192, 0.6, 0.714, 0.104, 0.122],
        [s * 0.19, 0.72, 0.688, 0.112, 0.122],
        [s * 0.186, 0.81, 0.668, 0.126, 0.132],
      ],
      12,
      up,
    );
    oval(body, ink, [s * 0.196, 0.572, 0.81], [0.108, 0.072, 0.15], 12, 8);
    loft(
      body,
      hair,
      [
        [s * 0.186, 0.756, 0.676, 0.122, 0.13],
        [s * 0.186, 0.78, 0.674, 0.146, 0.156],
        [s * 0.186, 0.822, 0.668, 0.146, 0.156],
        [s * 0.186, 0.846, 0.664, 0.12, 0.13],
      ],
      16,
      up,
      fur(0.06, 6, s),
    );
    oval(body, gold, [s * 0.128, 1.33, 0.392], [0.024, 0.028, 0.018], 10, 6);
  }
  face(body);

  // The near hand gathers both reins; its cuff turns back over the mitten.
  cloth(body, red, [
    [0.225, 1.472, 0.078, 0.128],
    [0.345, 1.402, 0.16, 0.146],
    [0.44, 1.365, 0.3, 0.129],
    [0.435, 1.445, 0.46, 0.112],
    [0.402, 1.52, 0.56, 0.098],
  ]);
  loft(
    body,
    hair,
    smooth(
      [
        [0.436, 1.45, 0.462, 0.11],
        [0.43, 1.465, 0.482, 0.137],
        [0.41, 1.506, 0.54, 0.137],
        [0.4, 1.526, 0.566, 0.105],
      ],
      2,
    ),
    16,
    undefined,
    fur(0.055, 6),
  );
  loft(
    body,
    glove,
    smooth(
      [
        [0.402, 1.522, 0.556, 0.078],
        [0.385, 1.556, 0.614, 0.094, 0.09],
        [0.366, 1.576, 0.678, 0.096, 0.086],
        [0.345, 1.566, 0.735, 0.072, 0.066],
        [0.334, 1.545, 0.757, 0.024],
      ],
      2,
    ),
    14,
  );
  loft(
    body,
    glove,
    smooth(
      [
        [0.352, 1.586, 0.612, 0.036],
        [0.302, 1.622, 0.654, 0.044],
        [0.292, 1.626, 0.704, 0.038],
        [0.298, 1.616, 0.73, 0.014],
      ],
      2,
    ),
    10,
  );

  // The free mitten tips at the wrist while the other hand holds the reins.
  cloth(body, red, [
    [-0.215, 1.483, 0.063, 0.132],
    [-0.36, 1.478, 0.146, 0.142],
    [-0.49, 1.55, 0.226, 0.13],
    [-0.553, 1.7, 0.252, 0.11],
    [-0.575, 1.845, 0.258, 0.096],
  ]);
  loft(
    body,
    hair,
    smooth(
      [
        [-0.563, 1.772, 0.258, 0.108],
        [-0.567, 1.792, 0.259, 0.136],
        [-0.578, 1.856, 0.26, 0.136],
        [-0.581, 1.88, 0.26, 0.1],
      ],
      2,
    ),
    16,
    undefined,
    fur(0.055, 6, 1),
  );
  const wave = group(body, 'waving-mitten', [-0.582, 1.86, 0.26]);
  loft(
    wave,
    glove,
    smooth(
      [
        [0, 0, 0, 0.07, 0.055],
        [-0.012, 0.07, 0.002, 0.09, 0.062],
        [-0.024, 0.145, 0.005, 0.098, 0.064],
        [-0.034, 0.212, 0.008, 0.077, 0.052],
        [-0.037, 0.25, 0.009, 0.024, 0.02],
      ],
      2,
    ),
    16,
    up,
  );
  loft(
    wave,
    glove,
    smooth(
      [
        [0.045, 0.05, 0.012, 0.034],
        [0.094, 0.098, 0.018, 0.043],
        [0.118, 0.142, 0.02, 0.037],
        [0.124, 0.168, 0.02, 0.012],
      ],
      2,
    ),
    10,
  );
  // One knitted band, clear of the thumb.
  loft(
    wave,
    cream,
    [
      [-0.02, 0.117, 0.004, 0.0985, 0.0655],
      [-0.0225, 0.133, 0.0045, 0.0997, 0.0665],
    ],
    16,
    up,
  );
  animation.bindings.push({
    node: wave.name,
    source: 'swing0',
    property: 'rotation',
    axis: 'z',
    scale: 0.29,
  });
}
