import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.95 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
};
const c = {
  face: rgb('b8af9d'),
  trim: rgb('c4baaa'),
  post: rgb('aaa08e'),
  soffit: rgb('a89e8e'),
  floor: rgb('b9b1a0'),
  edge: rgb('a39a8b'),
  groove: rgb('8e8676'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotate = (out) => ({
  addQuad(slot, ref, points, n, uv, color) {
    out.addQuad(slot, ref, points.map(W), W(n), uv, color);
  },
});
const west = -7.68,
  east = 7.68,
  north = -7.73,
  south = 7.73;
const floor = 0.115,
  lintel = 7.66,
  roof = 7.96,
  peak = 10.42;
const Wf = wallFace([west, north], [west, south]),
  Ef = wallFace([east, south], [east, north]);
const Sf = wallFace([west, south], [east, south]);
const Nf = wallFace([east, north], [west, north]);
function platform(out, detail) {
  abox(out, 'paving', [west, -0.56, north], [east, floor, south], c.floor);
  abox(
    out,
    'concrete',
    [west - 0.012, -0.17, north + 0.014],
    [east + 0.012, 0.06, south - 0.014],
    c.edge,
    { bottom: false },
  );
  abox(
    out,
    'paving',
    [west + 1.53, -0.17, north - 0.016],
    [east - 1.52, 0.024, north + 0.29],
    c.trim,
  );
  if (detail < 2) return;
  for (const x of [-5.73, -3.82, -1.91, 0, 1.91, 3.82, 5.73])
    abox(
      out,
      'paving',
      [x, floor + 0.001, north + 0.09],
      [x + 0.016, floor + 0.006, south - 0.09],
      c.edge,
      { bottom: false },
    );
  for (const z of [-5.8, -3.86, -1.93, 0, 1.93, 3.86, 5.8])
    abox(
      out,
      'paving',
      [west + 0.1, floor + 0.001, z],
      [east - 0.1, floor + 0.006, z + 0.014],
      c.edge,
      { bottom: false },
    );
  if (detail === 3)
    for (const x of [-7.1, -4.74, 4.72, 6.89])
      abox(out, 'paving', [x, -0.065, north + 0.018], [x + 0.14, -0.018, north + 0.117], c.groove, {
        bottom: false,
      });
}
function upright(out, f, x, y, Y, depth, width) {
  fbox(out, 'concrete', f, x - width * 0.5, x + width * 0.5, y, Y, -depth, 0, c.post);
}
function screen(out, f, spec, detail) {
  const { end, depth, bays, horizontal } = spec;
  for (const [y, d] of horizontal)
    fbox(out, 'concrete', f, 0.13, f.length - 0.13, y - 0.18, y, -d, 0, c.face, { bottom: true });
  for (let i = 0; i <= bays; i++) {
    const x = 0.19 + ((f.length - 0.38) * i) / bays;
    const d = depth + (i % 2 ? 0 : 0.18);
    upright(out, f, x, floor, end, d, i % 3 === 0 ? 0.255 : 0.215);
    if (detail >= 2 && i > 0 && i < bays)
      fbox(
        out,
        'concrete',
        f,
        x - 0.079,
        x + 0.079,
        floor,
        floor + 0.12,
        -d - 0.12,
        -0.013,
        c.edge,
      );
  }
}
function northCanopy(out, detail) {
  // The plaza side is genuinely open. A continuous canopy projects over the four inner supports.
  abox(out, 'concrete', [west, lintel, north], [east, roof, 2.78], c.soffit);
  for (const x of [-5.47, 5.5]) {
    abox(out, 'concrete', [x - 0.21, floor, -5.28], [x + 0.21, lintel, -4.87], c.post);
    abox(out, 'concrete', [x - 0.23, floor, 2.4], [x + 0.23, lintel, 2.84], c.post);
    abox(
      out,
      'concrete',
      [x - 0.14, lintel - 0.38, north + 0.18],
      [x + 0.14, lintel, 2.75],
      c.soffit,
    );
  }
  if (detail >= 1) {
    // Narrow, deeply recessed figure bases stay clear of the principal open-to-plaza span.
    abox(
      out,
      'concrete',
      [west + 0.13, floor, north + 0.23],
      [west + 0.8, 1.11, north + 2.61],
      c.face,
    );
    abox(
      out,
      'concrete',
      [east - 1.14, floor, north + 0.82],
      [east - 0.18, 1.91, north + 1.9],
      c.face,
    );
    abox(
      out,
      'paving',
      [east - 1.17, 1.91, north + 0.77],
      [east - 0.14, 2.03, north + 1.94],
      c.trim,
    );
  }
  fbox(out, 'paving', Nf, 0, Nf.length, roof - 0.095, roof, -0.075, 0.012, c.trim, {
    bottom: true,
  });
}
function clerestory(out, detail) {
  const x0 = -3.48,
    x1 = 3.47,
    z0 = -2.88,
    z1 = 3.95;
  abox(out, 'concrete', [x0 - 0.29, peak - 0.18, z0 - 0.31], [x1 + 0.32, peak, z1 + 0.36], c.trim);
  const sides = [
    wallFace([x0, z0], [x0, z1]),
    wallFace([x1, z1], [x1, z0]),
    wallFace([x0, z1], [x1, z1]),
    wallFace([x1, z0], [x0, z0]),
  ];
  for (const f of sides) {
    fbox(out, 'concrete', f, 0.04, f.length - 0.04, 8.62, 8.79, -0.52, 0, c.face, { bottom: true });
    fbox(out, 'concrete', f, 0.04, f.length - 0.04, 9.52, 9.68, -0.39, 0, c.face, { bottom: true });
    for (let j = 0; j <= 7; j++) {
      const x = 0.14 + ((f.length - 0.28) * j) / 7;
      upright(
        out,
        f,
        x,
        roof,
        peak - 0.169,
        j === 0 || j === 7 ? 0.99 : 0.82,
        j === 0 || j === 7 ? 0.21 : 0.157,
      );
    }
  }
  abox(
    out,
    'concrete',
    [x0 + 0.28, roof - 0.085, z0 + 0.21],
    [x1 - 0.25, roof + 0.081, z1 - 0.22],
    c.soffit,
    { bottom: false },
  );
  if (detail >= 2) {
    for (const x of [-1.72, 0, 1.73])
      abox(
        out,
        'concrete',
        [x - 0.08, peak - 0.37, z0 + 0.13],
        [x + 0.08, peak - 0.176, z1 - 0.09],
        c.soffit,
      );
    abox(
      out,
      'concrete',
      [x0 + 0.15, roof + 0.11, z1 - 0.14],
      [x1 - 0.15, roof + 0.26, z1 - 0.04],
      c.edge,
    );
  }
  if (detail === 3) {
    for (const x of [-2.41, -1.19, 0.02, 1.21, 2.43])
      abox(
        out,
        'paving',
        [x, peak + 0.001, z0 - 0.22],
        [x + 0.013, peak + 0.005, z1 + 0.27],
        c.edge,
        { bottom: false },
      );
  }
}
function build(out, detail) {
  const mesh = rotate(out);
  platform(mesh, detail);
  northCanopy(mesh, detail);
  // East vertical fins admit the deep morning shadow. The south and west shelves project farthest.
  screen(
    mesh,
    Ef,
    {
      end: roof,
      depth: 1.24,
      bays: 10,
      horizontal: [
        [3.22, 1.83],
        [5.51, 1.83],
        [7.8, 1.83],
      ],
    },
    detail,
  );
  screen(
    mesh,
    Wf,
    {
      end: roof,
      depth: 1.39,
      bays: 6,
      horizontal: [
        [1.37, 2.03],
        [2.64, 2.03],
        [3.91, 2.03],
        [5.18, 2.03],
        [6.46, 2.03],
        [7.8, 2.03],
      ],
    },
    detail,
  );
  screen(
    mesh,
    Sf,
    {
      end: roof,
      depth: 1.68,
      bays: 5,
      horizontal: [
        [1.37, 2.48],
        [2.64, 2.48],
        [3.91, 2.48],
        [5.18, 2.48],
        [6.46, 2.48],
        [7.8, 2.48],
      ],
    },
    detail,
  );
  abox(mesh, 'concrete', [west, lintel, south - 3.77], [east, roof, south], c.soffit);
  if (detail >= 1) {
    abox(mesh, 'concrete', [-2.9, lintel - 0.24, -2.31], [2.92, lintel, 3.52], c.soffit);
    abox(mesh, 'paving', [-2.74, roof, 3.53], [2.75, roof + 0.11, 3.65], c.edge, { bottom: false });
  }
  clerestory(mesh, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
