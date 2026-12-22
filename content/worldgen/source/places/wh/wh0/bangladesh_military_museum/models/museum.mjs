/** The north arrival, daylight dome and circular annex of the Bangladesh Military Museum. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import layout from '../exterior-layout.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.78 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.24, roughness: 0.48 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.32 },
};
const concrete = rgb('cfc9bc');
const granite = rgb('c6bdae');
const shadow = rgb('777a73');
const mullion = rgb('8eabb1');
const recess = rgb('384e57');
const grass = rgb('658163');
const pale = rgb('dad6ca');
const pathStone = rgb('c2beb2');
const panes = ['587886', '668b9a', '7299a4', '547383', '618b9b', '6f919b'].map(rgb);

function patch(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function dome(out, detail) {
  const { domeSides: sides, domeRows: rows } = detail;
  const base = 1.2;
  const {center:[cx,cz],radius,height}=layout.dome;
  const center = [cx, base, cz];
  const at = (row, col) => {
    if (row === rows) return [center[0], base + height, center[2]];
    const p = ((row / rows) * Math.PI) / 2;
    const a = ((col + (row % 2) / 2) / sides) * Math.PI * 2;
    return [
      center[0] + Math.cos(a) * Math.cos(p) * radius,
      base + Math.sin(p) * height,
      center[2] + Math.sin(a) * Math.cos(p) * radius,
    ];
  };
  const trim = new Map();
  function triangle(points, row, col, shift) {
    let n = normalFor(...points);
    if (n.reduce((dot, v, i) => dot + v * (points[0][i] - center[i]), 0) < 0) {
      points = [points[0], points[2], points[1]];
      n = n.map((value) => -value);
    }
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      panes[(row * 3 + col * 7 + shift) % panes.length],
    );
    if (!detail.domeFrame) return;
    for (let i = 0; i < 3; i++) {
      const endpoints = [points[i], points[(i + 1) % 3]];
      const key = endpoints
        .map((p) => p.map((v) => v.toFixed(4)).join(','))
        .sort()
        .join('|');
      trim.set(key, endpoints);
    }
  }
  loft(
    out,
    'granite',
    [
      radialRing(-4.9,radius+0.25,radius+0.25,sides,[cx,cz]),
      radialRing(base,radius+0.25,radius+0.25,sides,[cx,cz]),
    ],
    granite,
  );
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < sides; col++) {
      const a = at(row, col);
      const b = at(row, col + 1);
      if (row === rows - 1) {
        triangle([a, b, at(rows, col)], row, col, 0);
        continue;
      }
      const c = at(row + 1, col);
      const d = at(row + 1, col + 1);
      if (row % 2 === 0) {
        triangle([a, b, c], row, col, 0);
        triangle([b, d, c], row, col, 1);
      } else {
        triangle([a, b, d], row, col, 0);
        triangle([a, d, c], row, col, 1);
      }
    }
  for (const [a, b] of trim.values()) {
    tube(out, 'steel', a, b, detail.domeFrame, mullion, 4);
  }
}

function annularBand(out, detail, radii, elevations, start, span, slot, tint) {
  const [cx,cz]=layout.annularCourt.center;
  const segments = detail.arcSteps;
  const at = (i, radius, y) => {
    const angle = ((start + (span * i) / segments) * Math.PI) / 180;
    return [cx + radius * Math.cos(angle), y, cz + radius * Math.sin(angle)];
  };
  for (let i = 0; i < segments; i++) {
    const low = (k) => [at(k, radii[0], elevations[0]), at(k, radii[1], elevations[0])];
    const y = (k) => elevations[1] + (elevations[2] * k) / segments;
    const high = (k) => [at(k, radii[0], y(k)), at(k, radii[1], y(k))];
    patch(out, slot, [high(i)[0], high(i + 1)[0], high(i + 1)[1], high(i)[1]], tint);
    patch(out, slot, [low(i)[1], high(i)[1], high(i + 1)[1], low(i + 1)[1]], tint);
    patch(out, slot, [low(i)[0], low(i + 1)[0], high(i + 1)[0], high(i)[0]], tint);
    if (i === 0) patch(out, slot, [low(i)[0], high(i)[0], high(i)[1], low(i)[1]], tint);
    if (i === segments - 1)
      patch(out, slot, [low(i + 1)[1], high(i + 1)[1], high(i + 1)[0], low(i + 1)[0]], tint);
  }
}

function court(out, detail) {
  const { center: [cx, cz], radius, innerRadius, start, sweep } = layout.annularCourt;
  annularBand(out, detail, [innerRadius, radius], [-5.0, 2.0, 4.38], start, sweep, 'concrete', concrete);
  annularBand(out, detail, [innerRadius + 2.1, radius - 1.8], [2.03, 2.08, 4.38], start, sweep, 'roof', grass);
  annularBand(out, detail, [innerRadius - 0.95, innerRadius + 1.85], [-4.8, 1.84, 4.38], start, sweep, 'granite', pale);
  const at = (t, r, y) => {
    const angle = ((start + sweep * t) * Math.PI) / 180;
    return [cx + r * Math.cos(angle), y, cz + r * Math.sin(angle)];
  };
  const roofHeight = (t) => 2.12 + 4.38 * t;
  const paths = [[innerRadius + 6.2, innerRadius + 9.1], [radius - 6.5, radius - 3.35]];
  for (let segment = 0; segment < detail.arcSteps; segment++) {
    const a = segment / detail.arcSteps;
    const b = (segment + 1) / detail.arcSteps;
    for (const [inside, outside] of paths) {
      patch(out, 'granite', [
        at(a, inside, roofHeight(a)), at(b, inside, roofHeight(b)),
        at(b, outside, roofHeight(b)), at(a, outside, roofHeight(a)),
      ], pathStone);
    }
    if (detail.sparse) continue;
    const from = a + 0.08 / detail.arcSteps;
    const to = b - 0.08 / detail.arcSteps;
    const r = innerRadius - 0.99;
    const top = (t) => roofHeight(t) - 0.73;
    const bottom = (t) => top(t) - 2.6;
    patch(out, 'glass', [
      at(from, r, bottom(from)), at(to, r, bottom(to)), at(to, r, top(to)), at(from, r, top(from)),
    ], recess);
  }
}

function gallery(out, detail) {
  const sections=layout.gallery.filter((_,i,a)=>!detail.sparse||i%2===0||i===a.length-1);
  const at=([x,z],y)=>[x,y,z];
  const between=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
  const strips=sections.map(({north:tracedNorth,south:tracedSouth,height},i)=>{
    const x=(tracedNorth[0]+tracedSouth[0])/2;
    const z=tracedNorth[1];
    const south=[x,tracedSouth[1]];
    const radius=layout.dome.radius;
    const trim=Math.abs(x)<radius
      ?layout.dome.center[1]-Math.sqrt(radius*radius-x*x)+2.1
      :z;
    const north=[x,Math.max(south[1]+2.05,Math.min(z,trim))];
    const wave=0.08*Math.sin((i/(sections.length-1))*Math.PI*2);
    const near=between(north,south,0.44+wave),far=between(north,south,0.55+wave);
    return {
      north:at(north,height),south:at(south,height-0.33),near:at(near,height-1.45),far:at(far,height-1.4),
      lowNorth:at(between(north,south,0.049),5.2),
      arcadeTop:at(between(north,south,0.105),5.2),arcadeBase:at(between(north,south,0.107),-5.0),
      southBase:at(south,-5.0),northBase:at(north,-5.0),
    };
  });
  for (let i=1;i<strips.length;i++) {
    const a=strips[i-1],b=strips[i];
    patch(out,'concrete',[b.lowNorth,a.lowNorth,a.north,b.north],i%3===0?pale:concrete);
    patch(out,'concrete',[a.southBase,b.southBase,b.south,a.south],concrete);
    patch(out,'glass',[b.arcadeBase,a.arcadeBase,a.arcadeTop,b.arcadeTop],recess);
    patch(out,'concrete',[a.lowNorth,b.lowNorth,b.arcadeTop,a.arcadeTop],shadow);
    patch(out,'roof',[b.north,a.north,a.near,b.near],pale);
    patch(out,'roof',[b.far,a.far,a.south,b.south],i%3===0?concrete:pale);
    patch(out,'glass',[b.near,a.near,a.far,b.far],panes[i%panes.length]);
    if(!detail.sparse){
      const middle=between(a.lowNorth,b.lowNorth,0.56);
      beam(out,'concrete',[middle[0],-0.9,middle[2]-0.13],
        [middle[0],5.2,middle[2]+0.56],0.73,0.98,pale);
    }
  }
  const first=strips[0],last=strips.at(-1);
  patch(out,'concrete',[first.northBase,first.southBase,first.south,first.north],concrete);
  patch(out,'concrete',[last.southBase,last.northBase,last.north,last.south],concrete);
  const bay = (t, y) => [last.north[0] - 0.055, y, between(last.south, last.north, t)[2]];
  patch(out, 'glass', [bay(0.10, 2.08), bay(0.88, 2.08), bay(0.88, 10.01), bay(0.10, 10.01)], recess);
  if (!detail.sparse) {
    for (const t of [0.24, 0.43, 0.62, 0.80]) {
      beam(out, 'steel', bay(t, 2.08), bay(t, 10.01), 0.12, 0.21, mullion);
    }
    beam(out, 'concrete', bay(0.08, 4.4), bay(0.90, 4.4), 0.22, 0.30, pale);
  }
  const {center,radius}=layout.southwestCanopy;
  const sides=detail.sparse?10:22;
  loft(out,'granite',[radialRing(-4.6,radius+3.0,radius+4.9,sides,center),
    radialRing(1.18,radius+3.0,radius+4.9,sides,center)],granite);
  loft(out,'glass',[radialRing(1.17,radius,radius,sides,center),
    radialRing(3.85,radius*0.77,radius*0.77,sides,center),
    radialRing(4.85,radius*0.21,radius*0.21,sides,center)],mullion);
}

function arrival(out, detail) {
  const stem=[[-73.4,11.8],[-29.8,11.8],[-30,43.7],[-49.8,34.7],[-68,28.5]];
  const ring=y=>stem.map(([x,z])=>[x,y,z]).reverse();
  loft(out,'granite',[ring(-4.4),ring(0.15)],granite);
  for (let s = 0; s < detail.steps; s++) {
    const z=18.3-(6.1*s)/detail.steps;
    const y=0.15+(1.04*(s+1))/detail.steps;
    box(out,'granite',[-49,-4.25,11.5],[-29.7,y,z],s%2?granite:pale);
  }
}

function build(out, detail) {
  gallery(out, detail);
  court(out, detail);
  arrival(out, detail);
  dome(out, detail);
}

export const buildSkyline = layered(outward(function buildSkyline(out) {
  build(out, { domeSides: 14, domeRows: 5, domeFrame: 0, arcSteps: 11, sparse: true, steps: 2 });
}));

export const buildDistrict = layered(outward(function buildDistrict(out) {
  build(out, { domeSides: 18, domeRows: 6, domeFrame: 0, arcSteps: 24, steps: 5 });
}));

export const buildStreet = layered(outward(function buildStreet(out) {
  build(out, { domeSides: 22, domeRows: 7, domeFrame: 0.075, arcSteps: 32, steps: 7 });
}));

export const buildCloseup = layered(outward(function buildCloseup(out) {
  build(out, {
    domeSides: 30,
    domeRows: 9,
    domeFrame: 0.065,
    arcSteps: 48,
    steps: 8,
  });
}));
