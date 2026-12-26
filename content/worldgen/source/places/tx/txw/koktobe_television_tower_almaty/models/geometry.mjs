import { beam, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { cleanRing, rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';

function poly(out, slot, input, bottom, top, color, roof = color) {
  const ring = cleanRing(input);
  const signedArea = ring.reduce((sum, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  if (signedArea < 0) ring.reverse();
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % ring.length];
    const points = [
      [x1, bottom, z1],
      [x0, bottom, z0],
      [x0, top, z0],
      [x1, top, z1],
    ];
    quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  }
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const xy = triangles.slice(i, i + 3).map((index) => ring[index]);
    for (const y of [bottom, top]) {
      const points = xy.map(([x, z]) => [x, y, z]);
      const ny = y === top ? 1 : -1;
      if (ny * normalFor(...points)[1] < 0) points.reverse();
      out.addTriangle(slot, 'palette:#ffffff', points, [0, ny, 0], xy, ny > 0 ? roof : color);
    }
  }
}

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  gray: { graph: 'metal_painted', slot: 'wall', roughness: 0.61, metallic: 0.25 },
  white: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.28 },
  red: { graph: 'metal_painted', slot: 'roof', roughness: 0.61, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.25 },
};
const concrete = rgb('a7a7a3');
const silver = rgb('b4bab8');
const light = rgb('dcdeda');
const under = rgb('a3a89f');
const seam = rgb('6a7070');
const dark = rgb('4c5152');
const glazing = rgb('33424a');
const strut = rgb('8a5a45');
const red = rgb('b8573c');
const cream = rgb('ddd3b7');
const roofRed = rgb('8d4f47');
const rust = rgb('a96a48');

const base = [
  [22.69,13.85],[22.69,35.13],[16.41,34.92],[16.38,36.22],[12.74,36.22],
  [12.52,34.92],[-12.54,34.26],[-12.55,35.79],[-16.83,35.79],[-16.83,34.26],
  [-22.49,34.05],[-22.49,12.95],[-27.27,12.95],[-27.06,-12.20],[-22.48,-12.42],
  [-22.48,-33.30],[-15.95,-33.08],[-16.17,-34.38],[-12.13,-34.38],[-12.13,-33.08],
  [12.97,-32.86],[12.97,-34.38],[16.59,-34.17],[16.59,-32.86],[22.90,-32.86],
  [22.90,-11.55],[27.47,-11.55],[27.47,-8.29],[60.32,-8.29],[60.32,2.95],
  [27.47,3.38],[27.47,13.82],
];

const radiusAt = (profile, y) => {
  const i = Math.max(1, profile.findIndex(([value]) => value >= y));
  const [lo, a] = profile[i - 1], [hi, b] = profile[i];
  return a + (b - a) * (y - lo) / (hi - lo);
};
const corner = (r, i, y, sides) => {
  const a = Math.PI / 16 + (i / sides) * 2 * Math.PI;
  return [r * Math.cos(a), y, r * Math.sin(a)];
};

/** A service deck: concrete cone, white fascias, and dark window bands crossed by struts. */
function towerDeck(out, ring, sides, detail, { cone, bands, roof }) {
  loft(out, 'concrete', cone.map(([y, r]) => ring(y, r)), under);
  if (detail === 0) {
    // One dark band between two white ones is all that carries this far.
    const [lo, hi] = [bands[0], bands.at(-1)], mid = bands.filter((band) => band.glass);
    loft(out, 'white', [ring(lo.y0, lo.r0), ring(hi.y1, hi.r1)], light);
    for (const band of mid)
      loft(out, 'glass', [ring(band.y0, band.r0 + .32), ring(band.y1, band.r1 + .32)], glazing, { cap: false });
    return;
  }
  for (const band of bands) {
    loft(out, band.glass ? 'glass' : 'white', [ring(band.y0, band.r0), ring(band.y1, band.r1)],
      band.glass ? glazing : light);
    if (!band.glass || detail < 2) continue;
    for (let i = 0; i < sides; i++) {
      const a = corner(band.r0 + .1, i, band.y0, sides), b = corner(band.r0 + .1, i + 1, band.y0, sides);
      const c = corner(band.r1 + .1, i + 1, band.y1, sides), e = corner(band.r1 + .1, i, band.y1, sides);
      beam(out, 'red', a, c, .2, .16, strut);
      beam(out, 'red', b, e, .2, .16, strut);
      beam(out, 'white', a, e, .34, .3, light);
    }
  }
  const [y, r] = roof;
  loft(out, 'gray', [ring(y - .75, r - .35), ring(y - .7, r), ring(y, r)], dark);
  loft(out, 'red', [ring(y - .05, r - .5), ring(y + .5, r * .45)], rust);
}
/** A ring platform with its brackets and railing. */
function platform(out, ring, sides, y, inner, reach, detail) {
  if (detail === 0) {
    loft(out, 'gray', [ring(y - 1, inner), ring(y + .6, inner + reach)], dark);
    return;
  }
  loft(out, 'gray', [ring(y - 1.7, inner - .02), ring(y - .2, inner + reach * .92), ring(y, inner + reach), ring(y + .2, inner + reach)], seam);
  if (detail === 1) return;
  loft(out, 'gray', [ring(y + 1.05, inner + reach - .1), ring(y + 1.17, inner + reach - .1)], dark);
  for (let i = 0; i < sides; i++)
    beam(out, 'gray', corner(inner + reach - .16, i, y + .15, sides), corner(inner + reach - .16, i, y + 1.1, sides), .1, .1, dark);
}

function build(out,detail) {
  // The retained service road crosses the podium's narrow east extension.
  // Separate the exterior volumes across the complete road corridor.
  const roadColumn = (z) => 36.37 + z * .02067;
  const west = (z) => [roadColumn(z) - 4.55, z];
  const east = (z) => [roadColumn(z) + 4.55, z];
  const westBase = [...base.slice(0, 28), west(-8.29), west(3.24), ...base.slice(30)];
  const eastAnnex = [east(-8.29), base[28], base[29], east(3.148)];
  for (const outline of [westBase, eastAnnex]) {
    poly(out, 'concrete', outline, -10.8, .3, concrete);
    poly(out, 'white', outline, .27, 8.06, cream, roofRed);
  }
  // The separate eastern footway ends on the retained annex boundary.
  box(out, 'concrete', [60.16, 3.55, -4.13], [61.13, 4.01, -1.21], concrete);
  quad(out, 'glass', [
    [60.35, 4.012, -4.03], [60.35, 6.59, -4.03],
    [60.35, 6.59, -1.31], [60.35, 4.012, -1.31],
  ], [1, 0, 0], glazing);
  poly(out,'white',[
    [-22.50,-18.08],[22.87,-17.66],[22.87,-11.54],[27.43,-11.54],[27.43,13.79],
    [22.68,13.79],[22.68,19.92],[-22.47,19.02],[-22.47,12.90],[-27.22,12.90],
    [-27.02,-12.16],[-22.50,-12.38],
  ],8.02,11.0,cream,roofRed);
  if (detail > 0) {
    for (const [from, to, count] of [
      [5, 6, detail > 1 ? 11 : 7],
      [19, 20, detail > 1 ? 11 : 7],
      [12, 13, 6],
      [30, 31, 3],
    ]) {
      const [ax, az] = base[from];
      const [bx, bz] = base[to];
      const length = Math.hypot(bx - ax, bz - az);
      const dx = (bx - ax) / length;
      const dz = (bz - az) / length;
      const normal = [dz, 0, -dx];
      for (let i = 1; i <= count; i++) {
        const s = length * i / (count + 1);
        const width = Math.min(1.75, length / (count + 1) * .77);
        const panel = (offset, y) => [
          ax + dx * (s + offset) + normal[0] * .025,
          y,
          az + dz * (s + offset) + normal[2] * .025,
        ];
        const points = [panel(-width / 2, 4.14), panel(-width / 2, 7.1),
          panel(width / 2, 7.1), panel(width / 2, 4.14)];
        if (normalFor(...points.slice(0, 3))[0] * normal[0]
            + normalFor(...points.slice(0, 3))[2] * normal[2] < 0) points.reverse();
        quad(out, 'glass', points, normal, glazing);
      }
    }
  }
  const sides=detail===0?8:16;
  const ring=(y,r)=>radialRing(y,r,r,sides,[0,0],Math.PI/16);
  // Heights of the steps, rings and decks follow the mapped building parts; radii the published ones.
  const lower = [[10.76, 9.25], [39, 9.25], [39.05, 7.75], [43.9, 7.6], [43.95, 6.85], [166, 6.35]];
  const upper = [[180, 4.75], [234, 4.5]];
  loft(out, 'gray', lower.map(([y, r]) => ring(y, r)), silver);
  loft(out, 'gray', upper.map(([y, r]) => ring(y, r)), silver);
  for (const [y, inner, reach] of [[39.2, 7.7, 3.2], [44.1, 6.8, 2.3], [125.6, 6.5, 2.1], [160.4, 6.35, 2.1],
    [214.7, 4.55, 1.9], [230.7, 4.5, 1.9]])
    if (detail > 0 || y === 125.6 || y === 214.7) platform(out, ring, sides, y, inner, reach, detail);
  towerDeck(out, ring, sides, detail, {
    cone: [[164.4, 6.3], [170.4, 11.5]],
    bands: [
      { y0: 170.3, y1: 173.6, r0: 11.75, r1: 12.2 },
      { y0: 173.55, y1: 176.2, r0: 11.85, r1: 11.95, glass: true },
      { y0: 176.15, y1: 178.1, r0: 12.25, r1: 12.3 },
      { y0: 178.05, y1: 180.4, r0: 11.95, r1: 11.95, glass: true },
    ],
    roof: [181, 12.45],
  });
  towerDeck(out, ring, sides, detail, {
    cone: [[232.4, 4.45], [238.7, 8.3]],
    bands: [
      { y0: 238.6, y1: 241.7, r0: 8.65, r1: 9 },
      { y0: 241.65, y1: 244.4, r0: 8.7, r1: 8.8, glass: true },
      { y0: 244.35, y1: 247.6, r0: 9.15, r1: 9.3 },
      { y0: 247.55, y1: 250.6, r0: 8.95, r1: 9.05, glass: true },
      { y0: 250.55, y1: 252.4, r0: 9.4, r1: 9.4 },
    ],
    roof: [253, 9.5],
  });
  if (detail > 1) {
    // Dark seams at the facet edges and, close up, the horizontal joints of the cladding.
    for (const [profile, lo, hi] of [[lower, 11, 38.9], [lower, 44.2, 164.6], [upper, 181.4, 232.6]])
      for (let i = 0; i < sides; i++)
        beam(out, 'gray', corner(radiusAt(profile, lo + .01), i, lo, sides), corner(radiusAt(profile, hi), i, hi, sides), .22, .22, seam);
    if (detail > 2)
      for (const [profile, lo, hi] of [[lower, 18, 38], [lower, 52, 160], [upper, 188, 230]])
        for (let y = lo; y < hi; y += 9) {
          const q = radiusAt(profile, y) + .03;
          loft(out, 'gray', [ring(y, q), ring(y + .22, q)], seam, { cap: false });
        }
    // The cable ladder and aerials on one side of the upper shaft.
    for (const a of [.35, .62])
      for (let y = 183; y < 213; y += 5) {
        const at = (r, h) => [r * Math.cos(a), h, r * Math.sin(a)];
        beam(out, 'gray', at(5.5, y), at(5.5, y + 4.4), .5, .5, dark);
        beam(out, 'gray', at(4.6, y + 2), at(5.6, y + 2), .25, .25, dark);
      }
  }
  // The aerial: red and white lengths with ring platforms.
  const mast = [
    [252.9,1.9],[262,1.78],[271,1.66],[280,1.54],[289,1.42],[298,1.3],[307,1.2],[316,1.1],[325,1],
    [334,.92],[343,.84],[352,.76],[361,.68],[368.6,.6],
  ].filter((_,i)=>detail>0||i%2===0||i===13);
  for(let i=0;i<mast.length-1;i++){
    const [lo,a]=mast[i],[hi,b]=mast[i+1];
    loft(out,i%2?'white':'red',[ring(lo,a),ring(hi,b)],i%2?light:red);
  }
  for(const [y,r] of [[285.4,1.45],[315,1.12],[346.6,.82]])
    loft(out,'gray',detail>0?[ring(y-.5,r),ring(y,r+1.5),ring(y+.45,r+1.5)]:[ring(y-.5,r),ring(y+.4,r+1.5)],seam);
  loft(out,'gray',[ring(368.5,.95),ring(371.5,.95)],dark);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
