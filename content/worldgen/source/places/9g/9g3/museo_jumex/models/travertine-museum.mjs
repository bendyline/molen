import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  walls: { slot: 'wall', graph: 'stone_travertine', roughness: 0.88, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  roof: { slot: 'roof', graph: 'stone_travertine', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.66, metallic: 0.24 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.09 },
};

const stone = rgb('ddd2be');
const concrete = rgb('dfdcd1');
const shadedConcrete = rgb('c2beb3');
const window = rgb('5e6d71');
const skylight = rgb('929d9e');
const metal = rgb('aaadaa');
const plazaY = 4.18;
const soffitY = 8.55;
const loggiaY = 10.42;
const loggiaTop = 16.42;
const lowRoof = 32.25;
const highRoof = 39.95;
const roofRing = [
  [-22.8421, -1.6364], [10.5393, -19.9039], [19.7349, 18.557], [-18.4542, 18.1117],
];
const courtRing = [
  [-45.88, 8.31], [9.23, -25.15], [20.60, 23.71], [-42.51, 22.37],
];

function face(out, surface, points, tint) {
  const normal = normalFor(...points);
  const uv = points.map(([x, y, z]) => Math.abs(normal[1]) > 0.6 ? [x, z] : [x + z, y]);
  if (points.length === 3) out.addTriangle(surface, 'palette:#ffffff', points, normal, uv, tint);
  else out.addQuad(surface, 'palette:#ffffff', points, normal, uv, tint);
}
function point([x, z], y) {
  return [x, y, z];
}
function between(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function side(out, surface, a, b, y0, y1, tint) {
  face(out, surface, [point(a,y0), point(a,y1), point(b,y1), point(b,y0)], tint);
}
function slab(out, surface, ring, y0, y1, tint) {
  for (let i = 0; i < ring.length; i++) side(out, surface, ring[i], ring[(i+1)%ring.length], y0, y1, tint);
  for (let i = 2; i < ring.length; i++) {
    face(out, surface, [point(ring[0],y1), point(ring[i],y1), point(ring[i-1],y1)], tint);
    face(out, surface, [point(ring[0],y0), point(ring[i-1],y0), point(ring[i],y0)], tint);
  }
}
function stair(out, outer, inner, y0, steps) {
  for (let i = 0; i < steps; i++) {
    const start = i / steps;
    const end = (i + 1) / steps;
    const ring = [between(outer[0],inner[0],start), between(outer[0],inner[0],end),
      between(outer[1],inner[1],end), between(outer[1],inner[1],start)];
    slab(out, 'concrete', ring, y0 - 0.10, y0 + (plazaY - y0) * end, concrete);
  }
}
function column(out, x, z, detail) {
  const sides = detail > 0 ? 12 : 6;
  const ring = (radius) => Array.from({ length: sides }, (_, i) => {
    const a = i * Math.PI * 2 / sides;
    return [x + Math.cos(a) * radius, z + Math.sin(a) * radius];
  });
  const lower = ring(0.72);
  const upper = ring(0.83);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    face(out, 'concrete', [point(lower[i],plazaY),point(upper[i],soffitY),
      point(upper[j],soffitY),point(lower[j],plazaY)], concrete);
  }
}
function recess(out, edge, y0, y1, [u0, u1, depth, glazed], detail) {
  const a = roofRing[edge];
  const b = roofRing[(edge + 1) % roofRing.length];
  const opening = [between(a, b, u0), between(a, b, u1)];
  const length = Math.hypot(b[0]-a[0], b[1]-a[1]);
  const inset = ([x,z]) => [x-depth*(b[1]-a[1])/length, z+depth*(b[0]-a[0])/length];
  const [c,d] = opening.map(inset);
  side(out, 'walls', a, opening[0], y0, y1, stone);
  side(out, 'walls', opening[1], b, y0, y1, stone);
  side(out, 'concrete', opening[0], c, y0, y1, shadedConcrete);
  side(out, 'concrete', d, opening[1], y0, y1, shadedConcrete);
  side(out, glazed ? 'glass' : 'concrete', c, d, y0, y1, glazed ? window : shadedConcrete);
  face(out, 'concrete', [point(opening[0],y0),point(c,y0),point(d,y0),point(opening[1],y0)], concrete);
  face(out, 'concrete', [point(opening[1],y1),point(d,y1),point(c,y1),point(opening[0],y1)], concrete);
  if (glazed && detail) {
    const panels = Math.round(length*(u1-u0)/2.0);
    for (let i = 1; i < panels; i++) {
      side(out, 'trim', between(c,d,(i-0.018)/panels), between(c,d,(i+0.018)/panels), y0, y1, metal);
    }
  }
}
function galleryBand(out, y0, y1, recesses, detail) {
  for (let i = 0; i < roofRing.length; i++) {
    const opening = recesses[i];
    if (opening) recess(out, i, y0, y1, opening, detail);
    else side(out, 'walls', roofRing[i], roofRing[(i+1)%roofRing.length], y0, y1, stone);
  }
}
function plazaLoggiaRail(out, detail) {
  const a = between(roofRing[3], roofRing[0], 0.21);
  const b = between(roofRing[3], roofRing[0], 0.80);
  const start = [a[0] + 0.22, a[1]];
  const end = [b[0] + 0.22, b[1]];
  side(out, 'trim', start, end, loggiaY + 1.02, loggiaY + 1.07, metal);
  if (detail) {
    for (let i = 1; i < 41; i++) {
      side(out, 'trim', between(start, end, (i - 0.06) / 41),
        between(start, end, (i + 0.06) / 41), loggiaY, loggiaY + 1.02, metal);
    }
  }
}
function roof(out, detail) {
  for (let i = 0; i < 4; i++) {
    const west = i / 4;
    const east = (i + 1) / 4;
    const a = between(roofRing[0], roofRing[1], west);
    const b = between(roofRing[3], roofRing[2], west);
    const c = between(roofRing[3], roofRing[2], east);
    const d = between(roofRing[0], roofRing[1], east);
    face(out, 'roof', [point(a,highRoof),point(b,highRoof),point(c,lowRoof),point(d,lowRoof)], stone);
    face(out, 'walls', [point(a,lowRoof),point(a,highRoof),point(d,lowRoof)], stone);
    face(out, 'walls', [point(c,lowRoof),point(b,highRoof),point(b,lowRoof)], stone);
    const start = between(b,a,0.07);
    const end = between(b,a,0.93);
    side(out, 'walls', b, start, lowRoof, highRoof, stone);
    side(out, 'walls', end, a, lowRoof, highRoof, stone);
    side(out, 'walls', start, end, lowRoof, lowRoof+0.95, stone);
    side(out, 'walls', start, end, highRoof-0.42, highRoof, stone);
    side(out, 'glass', start, end, lowRoof+0.95, highRoof-0.42, skylight);
    if (detail) for (let j = 1; j < 7; j++) {
      const c0 = between(between(start,end,(j-0.012)/7),between(c,d,j/7),-0.003);
      const c1 = between(between(start,end,(j+0.012)/7),between(c,d,j/7),-0.003);
      side(out, 'trim', c0,c1,lowRoof+0.95,highRoof-0.42,metal);
    }
  }
}
function build(out, detail) {
  slab(out, 'concrete', courtRing, 0, plazaY, concrete);
  stair(out, [[-45.31,7.33],[-37.91,2.84]], [[-44.72,7.61],[-37.33,3.14]], 3.53, 4);
  stair(out, [[-26.11,-9.10],[-8.60,-18.49]], [[-24.42,-4.74],[-6.97,-15.36]], 1.39, 13);
  stair(out, [[-7.86,23.92],[-2.55,24.07]], [[-8.67,22.58],[-3.34,22.70]], 3.36, 5);
  slab(out, 'glass', [[-10.52,-3.59],[3.27,-6.82],[5.77,4.67],[-8.12,8.33]], plazaY, soffitY, window);
  slab(out, 'concrete', [[3.27,-6.82],[8.96,-8.01],[13.64,11.43],[7.92,13.50]], plazaY, soffitY, shadedConcrete);
  slab(out, 'concrete', [[-14.19,5.30],[-9.56,4.08],[-7.09,13.71],[-11.71,14.85]], plazaY, soffitY, shadedConcrete);
  for (const [x,z] of [
    [-20.60,-0.47],[-18.69,7.66],[-16.69,15.79],[-8.31,15.97],[0.06,16.15],
    [8.43,16.33],[16.89,16.51],[14.82,7.94],[12.91,-0.19],[11.00,-8.32],
    [8.93,-16.89],[1.55,-12.83],[-5.83,-8.68],[-13.22,-4.53],
  ]) column(out, x, z, detail);
  slab(out, 'concrete', roofRing, soffitY, soffitY+0.17, concrete);
  galleryBand(out, soffitY+0.17, loggiaY, {}, detail);
  galleryBand(out, loggiaY, loggiaTop, {
    0: [0.17,0.77,1.4,true], 1: [0.42,0.76,2.6,false], 2: [0.10,0.30,1.4,true],
    3: [0.21,0.80,4.9,false],
  }, detail);
  plazaLoggiaRail(out, detail);
  galleryBand(out, loggiaTop, 18.29, {}, detail);
  galleryBand(out, 18.29, 23.16, {0:[0.33,0.53,1.05,true]}, detail);
  galleryBand(out, 23.16, lowRoof, {}, detail);
  roof(out, detail);
}
export const buildSkyline = outward(out => build(out, 0));
export const buildDistrict = outward(out => build(out, 1));
export const buildMaster = outward(out => build(out, 2));
