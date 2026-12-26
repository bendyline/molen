import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stucco: { graph: 'stucco', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stucco', slot: 'trim', roughness: 0.83, metallic: 0 },
  grade: { graph: 'stone_granite', slot: 'foundation', roughness: 0.93, metallic: 0 },
  terrace: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
  joinery: { graph: 'wood_plain', slot: 'trim', roughness: 0.72, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.53, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.41, metallic: 0.1 },
  flag: {
    localRef: 'palette:#ffffff',
    slot: 'trim',
    roughness: 0.76,
    metallic: 0,
    doubleSided: true,
  },
};

const cream = [0.93, 0.79, 0.52];
const cap = [1, 0.86, 0.62];
const grade = [0.58, 0.46, 0.35];
const terrace = [0.66, 0.59, 0.47];
const wood = [0.065, 0.13, 0.094];
const glass = [0.095, 0.139, 0.119];
const zinc = [0.78, 0.77, 0.65];
const darkGreen = [0.047, 0.16, 0.112];
const mutedRed = [0.25, 0.068, 0.047];
const tierDims = [
  [5.62, 7.98, 2.24, 0.48, 3.8],
  [4.26, 6.02, 1.82, 3.8, 6.8],
  [2.96, 3.93, 1.32, 6.8, 9.48],
];
// The 2021 north and southeast photographs show a narrow windowed drum under a half-round dome,
// without a parapet of its own. Its size is scaled from the terrace spacing in those pictures.
const drum = { half: 1.24, low: 9.48, high: 11.62, dome: 1.47, rise: 1.5 };

function octagon(x, z, chamfer) {
  return [
    [-x + chamfer, -z],
    [x - chamfer, -z],
    [x, -z + chamfer],
    [x, z - chamfer],
    [x - chamfer, z],
    [-x + chamfer, z],
    [-x, z - chamfer],
    [-x, -z + chamfer],
  ];
}

/** Draw an edge-aligned solid with the long axis following the octagon parapet. */
function coping(out, a, b, y, width, height, tint) {
  beam(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], width, height, tint);
}

function battlements(out, footprint, y, detail) {
  for (let edge = 0; edge < footprint.length; edge++) {
    if (edge % 2 !== 0 && detail === 0) continue;
    const a = footprint[edge];
    const b = footprint[(edge + 1) % footprint.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const along = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    coping(out, a, b, y + 0.22, 0.28, 0.44, cream);
    if (detail > 0) coping(out, a, b, y + 0.055, 0.296, 0.068, darkGreen);
    const count = detail === 0 ? 2 : Math.max(1, Math.round(length / 1.16));
    for (let t = 0; t < count; t++) {
      const start = along((t + 0.09) / count);
      const end = along((t + 0.57) / count);
      coping(out, start, end, y + 0.56, 0.31, 0.35, cap);
      if (detail > 1) {
        const [x, z] = along((t + 0.33) / count);
        const dx = (b[1] - a[1]) / length;
        const dz = (a[0] - b[0]) / length;
        tube(
          out,
          'trim',
          [x + dx * 0.151, y + 0.59, z + dz * 0.151],
          [x + dx * 0.174, y + 0.59, z + dz * 0.174],
          0.062,
          (edge + t) % 2 === 0 ? darkGreen : mutedRed,
          6,
        );
      }
    }
  }
}

function recess(out, a, b, u, y, width, height, detail, isDoor = false) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const r = Math.hypot(dx, dz);
  const normal = [dz / r, 0, -dx / r];
  const center = [a[0] + u * dx, a[1] + u * dz];
  const p = (offset, level, stand) => [
    center[0] + (offset * dx) / r + normal[0] * stand,
    level,
    center[1] + (offset * dz) / r + normal[2] * stand,
  ];
  const face = (slot, w, lo, hi, stand, tint) =>
    quad(
      out,
      slot,
      [p(w / 2, lo, stand), p(-w / 2, lo, stand), p(-w / 2, hi, stand), p(w / 2, hi, stand)],
      normal,
      tint,
    );
  face('joinery', width + 0.12, y - 0.03, y + height + 0.09, 0.023, wood);
  face('glass', width - 0.07, y + (isDoor ? 0.37 : 0.04), y + height - 0.065, 0.032, glass);
  if (detail === 2) {
    beam(out, 'joinery', p(0, y + 0.04, 0.055), p(0, y + height - 0.06, 0.055), 0.044, 0.038, wood);
    for (const t of [0.38, 0.69])
      beam(
        out,
        'joinery',
        p(-width / 2, y + height * t, 0.055),
        p(width / 2, y + height * t, 0.055),
        0.036,
        0.03,
        wood,
      );
  }
}

function tower(out, detail) {
  for (const [index, [x, z, corner, lo, hi]] of tierDims.entries()) {
    const footprint = octagon(x, z, corner);
    prism(out, 'stucco', footprint, lo, hi, cream);
    prism(out, 'trim', octagon(x + 0.1, z + 0.1, corner + 0.08), hi - 0.18, hi + 0.06, cap);
    battlements(out, footprint, hi, detail);
    if (detail === 0) continue;
    for (const edge of [0, 2, 4, 6]) {
      const a = footprint[edge],
        b = footprint[(edge + 1) % 8];
      if (index === 0 && edge === 4) {
        recess(out, a, b, 0.5, lo, 1.18, 2.13, detail, true);
        for (const u of [0.427, 0.573]) recess(out, a, b, u, lo + 0.42, 0.42, 1.55, detail);
      }
      const centers = edge % 4 === 0 ? [0.18, 0.34, 0.66, 0.82] : [0.23, 0.5, 0.77];
      for (const u of centers) {
        if (index === 0 && edge === 4 && u > 0.25 && u < 0.75) continue;
        recess(out, a, b, u, lo + 0.78, 0.8, 1.25, detail);
      }
    }
  }
}

function cupola(out, detail) {
  const { half, low, high } = drum;
  const footprint = octagon(half, half, half * (2 - Math.SQRT2));
  prism(out, 'stucco', footprint, low, high, cream);
  prism(out, 'trim', octagon(half + 0.13, half + 0.13, (half + 0.13) * (2 - Math.SQRT2)), high - 0.2, high, cap);
  if (detail === 0) return;
  for (const [edge, a] of footprint.entries())
    recess(out, a, footprint[(edge + 1) % 8], 0.5, low + 0.82, 0.5, 0.96, detail);
}

function dome(out, detail) {
  const rings = detail === 0 ? 4 : 5;
  const layers = [
    [drum.high, drum.dome, drum.dome],
    [drum.high + 0.1, drum.dome, drum.dome],
    ...Array.from({ length: rings }, (_, i) => {
      const angle = ((i + 1) / rings) * (Math.PI / 2 - 0.08);
      const radius = drum.dome * Math.cos(angle);
      return [drum.high + 0.1 + (drum.rise - 0.1) * Math.sin(angle), radius, radius];
    }),
  ];
  const crown = layers.at(-1)[0];
  const sides = detail === 2 ? 32 : 16;
  const point = ([y, x, z], angle) => [x * Math.cos(angle), y, z * Math.sin(angle)];
  for (let j = 1; j < layers.length; j++) {
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * 2 * Math.PI,
        next = ((i + 1) / sides) * 2 * Math.PI;
      const p = [
        point(layers[j - 1], next),
        point(layers[j - 1], angle),
        point(layers[j], angle),
        point(layers[j], next),
      ];
      quad(
        out,
        'roof',
        p,
        normalFor(...p.slice(0, 3)),
        Math.floor((i * 16) / sides) % 2 === 0 ? darkGreen : zinc,
      );
    }
  }
  // A flat soffit closes the dome's small overhang above the drum.
  const eave = Array.from({ length: sides }, (_, i) => {
    const angle = (i / sides) * 2 * Math.PI;
    return [drum.dome * Math.cos(angle), drum.high, drum.dome * Math.sin(angle)];
  });
  out.addConvexPolygon('trim', 'palette:#ffffff', eave, [0, -1, 0], (p) => [p[0], p[2]], cap);
  tube(out, 'roof', [0, crown - 0.02, 0], [0, crown + 8 * 0.3048, 0], 0.048, zinc, 6);
  if (detail === 0) return;
  const x = 1.55;
  const upper = crown + 2.28,
    middle = crown + 1.74,
    lower = crown + 1.15;
  const flagSurface = [0, 0, 1];
  quad(
    out,
    'flag',
    [
      [0.07, lower, 0.03],
      [x, lower + 0.1, 0.105],
      [x, middle + 0.07, 0.105],
      [0.07, middle, 0.03],
    ],
    flagSurface,
    [0.075, 0.21, 0.41],
  );
  quad(
    out,
    'flag',
    [
      [0.07, middle, 0.03],
      [x, middle + 0.07, 0.105],
      [x, upper + 0.05, 0.105],
      [0.07, upper, 0.03],
    ],
    flagSurface,
    [0.85, 0.49, 0.16],
  );
  if (detail === 2)
    for (const [i, end] of [
      [0, 0.25],
      [1, 0.65],
      [2, 1.08],
      [3, 1.47],
    ])
      out.addTriangle(
        'flag',
        'palette:#ffffff',
        [
          [0.79, middle + 0.04, 0.07],
          [end, upper - 0.02, 0.108],
          [end - 0.14, upper - 0.03, 0.109],
        ],
        flagSurface,
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        i % 2 === 0 ? [0.77, 0.18, 0.14] : [1.0, 0.77, 0.16],
      );
}

function retainingBase(out, detail) {
  const footprint = octagon(6.48, 9.18, 2.26);
  const bottom = -3;
  const top = 0.2;
  if (detail === 0) {
    prism(out,'grade',footprint,bottom,top,grade);
    return;
  }
  for (const [edge, a] of footprint.entries()) {
    if (edge === 4) continue;
    const b = footprint[(edge + 1) % footprint.length];
    const face = [[a[0],bottom,a[1]],[b[0],bottom,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]];
    quad(out,'grade',face,normalFor(...face.slice(0,3)),grade);
  }
  const pin = 'palette:#ffffff';
  for (const y of [bottom,top]) {
    out.addConvexPolygon('grade',pin,footprint.map(([x,z]) => [x,y,z]),
      [0,y === bottom ? -1 : 1,0],p => [p[0],p[2]],grade);
  }
  const edge = footprint[4][0], z = footprint[4][1];
  // Estimate the small closed basement opening from the licensed north elevation.
  const width = .62, threshold = -.99, spring = -.32, rise = .44;
  const back = z - .28;
  const face = (slot,a,b,lo,hi,depth,tint) =>
    quad(out,slot,[[a,lo,depth],[b,lo,depth],[b,hi,depth],[a,hi,depth]],[0,0,1],tint);
  face('grade',-edge,-width,bottom,top,z,grade);
  face('grade',width,edge,bottom,top,z,grade);
  face('grade',-width,width,bottom,threshold,z,grade);
  face('joinery',-width,width,threshold,spring,back,wood);
  const arch = Array.from({length:9},(_,i) => {
    const theta = Math.PI * (1 - i/8);
    return [width*Math.cos(theta),spring+rise*Math.sin(theta)];
  });
  out.addConvexPolygon('joinery',pin,arch.map(([x,y]) => [x,y,back]),[0,0,1],p => [p[0],p[1]],wood);
  for(let i=0; i<arch.length-1; i++) {
    const [ax,ay] = arch[i], [bx,by] = arch[i+1];
    quad(out,'grade',[[ax,ay,z],[bx,by,z],[bx,top,z],[ax,top,z]],[0,0,1],grade);
    const soffit = [[ax,ay,back],[bx,by,back],[bx,by,z],[ax,ay,z]];
    quad(out,'grade',soffit,normalFor(...soffit.slice(0,3)),grade);
  }
  quad(out,'grade',[[-width,threshold,z],[-width,threshold,back],[-width,spring,back],[-width,spring,z]],
    [1,0,0],grade);
  quad(out,'grade',[[width,threshold,back],[width,threshold,z],[width,spring,z],[width,spring,back]],
    [-1,0,0],grade);
  quad(out,'terrace',[[-width,threshold,z],[width,threshold,z],[width,threshold,back],[-width,threshold,back]],
    [0,1,0],terrace);
}

function easedTread(out, x0, x1, bottom, lower, top, back, front) {
  // The treads maintain distinct level surfaces with a meter-scale easing at each face.
  const nose = front - (top - lower) * 1.24;
  box(out, 'terrace', [x0, bottom, back], [x1, lower, front], terrace);
  const bevel = [[x0,lower,front],[x1,lower,front],[x1,top,nose],[x0,top,nose]];
  quad(out,'terrace',bevel,normalFor(...bevel.slice(0,3)),terrace);
  quad(out,'terrace',[[x0,top,nose],[x1,top,nose],[x1,top,back],[x0,top,back]], [0,1,0], terrace);
  for (const [x,sign] of [[x0,-1],[x1,1]]) {
    const side = [[x,lower,back],[x,lower,front],[x,top,nose],[x,top,back]];
    quad(out,'terrace',sign<0 ? side : side.reverse(),[sign,0,0],terrace);
  }
}

function build(out, detail) {
  // The narrow terrace runs around the elongated mapped octagon on the rocky knoll.
  retainingBase(out, detail);
  prism(out, 'terrace', octagon(6.46, 9.17, 2.26), 0.19, 0.35, terrace);
  prism(out, 'grade', octagon(5.7, 8.04, 2.27), 0.27, 0.48, grade);
  for (let i = 0; i < 3; i++) {
    const y = 0.31 + i * 0.06;
    const z = 9.11 - i * 0.34;
    if (detail > 0) easedTread(out,-1.36,1.36,y - .005,Math.max(y,.35),y + .06,7.97,z);
    else box(
      out,
      'terrace',
      [-1.36, y, 7.97],
      [1.36, y + .06, z],
      terrace,
    );
  }
  if (detail > 0) {
    // A compact estimated hillside stair leaves the lower doorway clear.
    for (let step = 0; step < 9; step++) {
      const front = 9.16 + step * 0.275;
      const top = 0.35 - step * 0.18;
      const lower = top - .18;
      easedTread(out,2.29,3.75,-3,lower,top,front,front+.275);
    }
  }
  tower(out, detail);
  cupola(out, detail);
  dome(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
