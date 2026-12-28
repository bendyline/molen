/** Whirlwind Court's inclined lattice, glazed concourse and closed four-panel roof. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  silver: { graph: 'metal_painted', slot: 'roof', metallic: 0.34, roughness: 0.6 },
  lattice: { graph: 'metal_painted', slot: 'trim', metallic: 0.38, roughness: 0.56 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  seats: { graph: 'metal_painted', slot: 'wall', metallic: 0.04, roughness: 0.78 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Whirlwind blue-grey glazing',
    slot: 'window',
    metallic: 0.24,
    roughness: 0.29,
  },
  court: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
};
// Bright roof and a darker centre on Sentinel-2. Use a generic cool tint for windows.
const silver = [0.82, 0.82, 0.8],
  steel = [0.57, 0.57, 0.56],
  white = [0.9, 0.9, 0.88];
const concrete = [0.5, 0.5, 0.48],
  glass = [0.16, 0.24, 0.3],
  seat = [0.18, 0.31, 0.42];
const mint = [0.16, 0.4, 0.24],
  blue = [0.15, 0.33, 0.49];
const tau = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (rgb, f) => rgb.map((x) => x * f);
const ring = (a, x, z, y) => [0.843 * x * Math.cos(a), y, 0.858 * z * Math.sin(a) - 0.9];
const radial = (a) => [Math.cos(a), 0, Math.sin(a)];
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}

function enclosure(out, segments, tier) {
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments;
    const dir = radial((a + b) / 2);
    const grade = (t) => ring(t, 89, 87, -1),
      rim = (t) => ring(t, 91.2, 89.2, 2.6);
    const deck = (t) => ring(t, 84, 82, 2.6),
      low = (t) => ring(t, 79, 77, 14.8),
      high = (t) => ring(t, 86.1, 85.2, 32.85);
    surface(out, 'base', [grade(a), grade(b), rim(b), rim(a)], dir, concrete);
    surface(out, 'base', [rim(a), rim(b), deck(b), deck(a)], [0, 1, 0], concrete);
    surface(
      out,
      'glass',
      [deck(a), deck(b), low(b), low(a)],
      dir,
      tint(glass, 0.94 + 0.034 * (i % 5)),
    );
    surface(
      out,
      'glass',
      [low(a), low(b), high(b), high(a)],
      dir,
      tint(glass, 1.1 + 0.025 * (i % 5)),
    );
    const trim = (t) => ring(t, 80, 78, 15.2);
    surface(out, 'lattice', [low(a), low(b), trim(b), trim(a)], dir, steel);
    const pa = ring(a, 82.9, 80.9, 25.8),
      pb = ring(b, 82.9, 80.9, 25.8);
    const pc = ring(b, 84, 82, 26.5),
      pd = ring(a, 84, 82, 26.5);
    surface(out, 'lattice', [pa, pb, pc, pd], dir, steel);
    if (tier === 0) continue;
    const t = a + 0.04 * (b - a),
      u = a + 0.11 * (b - a);
    surface(
      out,
      'lattice',
      [
        ring(t, 84.15, 82.15, 2.6),
        ring(u, 84.15, 82.15, 2.6),
        ring(u, 86.25, 85.35, 32.8),
        ring(t, 86.25, 85.35, 32.8),
      ],
      dir,
      steel,
    );
  }
}
function spirals(out, tier) {
  const strips = [16, 32, 64][tier],
    length = [3, 6, 12][tier];
  const gates = [[0.045,8.32],[Math.PI/2,8.02],[Math.PI-0.06,10.82]];
  const clearance = (angle) => gates.find(([gate])=>Math.cos(angle-gate)>Math.cos(0.235))?.[1] ?? 2.62;
  for (let i = 0; i < strips; i++) {
    const start = (i * tau) / strips;
    const bottom=clearance(start+0.045);
    const opposedBottom=clearance(start+0.22);
    const point = (r, side) => {
      const a = start + (3*tau/64) * r + side * (0.0091 + 0.0032 * r);
      const roof=34.37 + Math.sin(a)*0.96;
      return ring(a, 84.3 + 7.2 * r, 84.2 + 7.4 * r, mix(bottom - 0.05,roof,r));
    };
    for (let j = 0; j < length; j++) {
      const a = j / length,
        b = (j + 1) / length;
      surface(
        out,
        'lattice',
        [point(a, -1), point(a, 1), point(b, 1), point(b, -1)],
        radial(start + 0.16),
        tint(white, 0.92 + 0.032 * (i % 4)),
      );
    }
    if (tier === 0) continue;
    const back = (r, side) => {
      const a = start + (2*tau/64) * (1-r) + side * 0.005;
      return ring(a, 84.45 + 7.2 * r, 84.4 + 7.4 * r, mix(opposedBottom - 0.05,34.3+Math.sin(a)*0.96,r));
    };
    for (let j = 0; j < length / 2; j++) {
      const a = (2 * j) / length, b = (2 * (j + 1)) / length;
      surface(out, 'lattice', [back(a,-1), back(a,1), back(b,1), back(b,-1)],
        radial(start + 0.11), tint(white, 0.94));
    }
  }
}
// The published 60 x 70 m aperture is centred on the mapped footprint (OSM way 614458026).
function roofPoint(a, r, yBias = 0) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const inner = [Math.sign(c) * Math.sqrt(Math.abs(c)) * 30.5,
    Math.sign(s) * Math.sqrt(Math.abs(s)) * 35.1];
  const y = 40.2 - 5.85 * r + 10.4 * r * (1 - r) + 0.96 * s * r + yBias;
  return [mix(inner[0], 77.55 * c, r), y, mix(inner[1], 78.9 * s - 1.9, r)];
}
function crown(out, segments, rows, tier) {
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments;
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        s = (j + 1) / rows;
      const p = [roofPoint(a, r), roofPoint(b, r), roofPoint(b, s), roofPoint(a, s)];
      surface(out, 'silver', p, [0, 1, 0], tint(silver, 0.97 + 0.015 * (j % 4)));
      if (tier === 2)
        surface(
          out,
          'silver',
          p.map(([x, y, z]) => [x, y - 0.86, z]),
          [0, -1, 0],
          tint(steel, 0.88),
        );
      if (j === 0)
        surface(
          out,
          'lattice',
          [roofPoint(a, r), roofPoint(b, r), roofPoint(b, r, -0.9), roofPoint(a, r, -0.9)],
          radial((a + b) / 2).map((x) => -x),
          white,
        );
      if (j === rows - 1)
        surface(
          out,
          'lattice',
          [roofPoint(a, s), roofPoint(b, s), roofPoint(b, s, -1.54), roofPoint(a, s, -1.54)],
          radial((a + b) / 2),
          steel,
        );
    }
  }
  const ribs = [16,32,64][tier];
  for (let i=0;i<ribs;i++) {
    const around=(3*tau/64)+i*tau/ribs;
    const pieces=tier===2?5:3;
    for (let j=0;j<pieces;j++) {
      const r=1-0.64*j/pieces,s=1-0.64*(j+1)/pieces;
      const edge=(t,side)=>roofPoint(around+0.29*(1-t)+side*(0.009*t+0.004),t,0.135);
      surface(out,'lattice',[edge(r,-1),edge(r,1),edge(s,1),edge(s,-1)],[0,1,0],white);
    }
  }
  // Four equal panels over the 60 by 70 m opening. Box in the overrun above
  // the curved fixed roof to close the perimeter, carrying it down into the ring.
  for (const side of [-1,1]) {
    const z = side*38;
    surface(out,'lattice',[[-36,38,z],[36,38,z],[36,42.7,z],[-36,42.7,z]],[0,0,side],steel);
  }
  for (let panel = 0; panel < 4; panel++) {
    const edges = [-36,-18,0,18,36];
    const start = edges[panel] + 0.04, end = edges[panel + 1] - 0.04;
    const point = (x, f) => [x, 45.7 - 3 * f * f, 38 * f];
    const n = [2, 6, 10][tier];
    for (let i = 0; i < n; i++) {
      const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n;
      surface(
        out,
        'silver',
        [point(start,a),point(end,a),point(end,b),point(start,b)],
        [0, 1, 0],
        tint(silver, panel===1||panel===2?0.57:0.72),
      );
      if(panel===0||panel===3){
        const x=panel===0?start:end,lower=t=>[x,38,38*t];
        surface(out,'lattice',[lower(a),lower(b),point(x,b),point(x,a)],[Math.sign(x),0,0],steel);
      }
      if (tier > 0 && panel < 3) {
        const lower=([x,y,z])=>[x,y-0.36,z];
        const left=point(end,a),right=point(end,b);
        surface(out,'lattice',[left,right,lower(right),lower(left)],[1,0,0],steel);
      }
    }
  }
}
function seating(out, segments, rows) {
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments;
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        t = (j + 1) / rows;
      const foot = (p) => ring(p, 14 + 55 * r, 24 + 45 * r, 2.75 + 24 * t);
      const back = (p) => ring(p, 14 + 55 * t, 24 + 45 * t, 2.75 + 24 * t);
      const low = ([x, y, z]) => [x, y - 24 / rows, z];
      surface(
        out,
        'seats',
        [foot(a), foot(b), back(b), back(a)],
        [0, 1, 0],
        tint(seat, (i % 7 === 0 ? 0.69 : 1) + 0.035 * (j % 4)),
      );
      surface(
        out,
        'seats',
        [foot(a), foot(b), low(foot(b)), low(foot(a))],
        radial((a + b) / 2).map((x) => -x),
        tint(seat, 0.73),
      );
    }
  }
}
function lines(out, tier) {
  box(out, 'court', [-22, -1, -30], [22, 2.59, 30], mint);
  box(out, 'court', [-6.4, 2.59, -12.8], [6.4, 2.64, 12.8], blue);
  if (tier === 0) return;
  for (const x of [-5.485, -4.115, 4.115, 5.485])
    box(out, 'court', [x - 0.036, 2.64, -11.885], [x + 0.036, 2.67, 11.885], white);
  for (const z of [-11.885, -6.4, 6.4, 11.885])
    box(out, 'court', [-5.49, 2.64, z - 0.039], [5.49, 2.67, z + 0.039], white);
  box(out, 'court', [-0.028, 2.64, -6.4], [0.028, 2.67, 6.4], white);
  box(out, 'lattice', [-6.1, 2.67, -0.03], [6.1, 3.57, 0.03], steel);
}

// The east and south stairs are centred on the footprint axes; the west landing meets OSM footbridge 1214533539.
function publicApproaches(out, tier) {
  box(out,'base',[-76.16,4.89,-4.9],[-69.2,5.415,13.45],concrete);
  box(out,'base',[69.08,-1,-15.8],[82.8,2.6,15.8],concrete);
  box(out,'base',[-17.6,-1,69.08],[17.6,2.58,80.15],concrete);
  if (tier>0) {
    box(out,'lattice',[-73.95,10.48,-4.5],[-69.2,10.83,16.5],white);
    box(out,'lattice',[69.2,8.04,-10.6],[73.6,8.33,10.6],white);
    box(out,'lattice',[-12.7,7.75,69.95],[12.7,8.04,74.4],white);
  }
  const steps = [2,5,11][tier];
  for (let i=0; i<steps; i++) {
    const a = i/steps, b = (i+1)/steps;
    box(out,'base',[-18.8,-1,80.15+13.0*a],[18.8,mix(2.58,-0.13,a),80.15+13.0*b],concrete);
    box(out,'base',[82.8+9.8*a,-1,-15.8],[82.8+9.8*b,mix(2.60,-0.39,a),15.8],concrete);
  }
  for (const port of [
    { z0:71.6, x0:-12.5, x1:12.5, sill:2.58, top:7.78, side:0 },
    { z0:-10.45, x0:70.6, x1:70.6, sill:2.6, top:8.07, side:1 },
    { z0:-4.4, x0:-70.7, x1:-70.7, sill:5.415, top:10.515, side:-1 },
  ]) {
    const dir=port.side===0?[0,0,1]:[port.side,0,0];
    const loc=(t,y)=>port.side===0?[mix(port.x0,port.x1,t),y,port.z0]:[port.x0,y,port.z0+20.9*t];
    surface(out,'glass',[loc(0,port.sill),loc(1,port.sill),loc(1,port.top),loc(0,port.top)],dir,tint(glass,0.73));
    if (tier===0) continue;
    const count=tier===2?12:5;
    for (let i=0;i<=count;i++) {
      const a=i/(count+1),b=a+0.006;
      const face=(p)=>p.map((coordinate,index)=>coordinate+0.055*dir[index]);
      surface(out,'lattice',[loc(a,port.sill),loc(b,port.sill),loc(b,port.top),loc(a,port.top)].map(face),dir,white);
    }
  }
}
function build(out, tier) {
  const segments = [14, 32, 76][tier];
  enclosure(out, segments, tier);
  spirals(out, tier);
  crown(out, segments, [2, 5, 10][tier], tier);
  seating(out, segments, [1, 4, 10][tier]);
  lines(out, tier);
  publicApproaches(out,tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
