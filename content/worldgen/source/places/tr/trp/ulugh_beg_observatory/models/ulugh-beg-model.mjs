import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  clay: { slot: 'wall', graph: 'brick', roughness: 0.97 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  ceramic: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.79 },
  scale: { slot: 'trim', graph: 'stone_marble', roughness: 0.85 },
  cistern: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.53 },
};

const cream = rgb('d4bf98');
const grout = rgb('a59576');
const clay = rgb('b29b7e');
const stone = rgb('a39883');
const rock = rgb('8d8068');
const marble = rgb('d7ccae');
const teal = rgb('69a5a7');
const lapis = rgb('5e738e');
const glaze = rgb('778789');
const iron = rgb('777670');
const timber = rgb('817059');
const { north, axis, cross, span, profile, museumGrade, floor } = site;
const p = (u, h, s) => [
  north[0] + cross[0] * u + axis[0] * s,
  h,
  north[1] + cross[1] * u + axis[1] * s,
];
const xz = ([x, , z]) => [x, z];
function grade(s) {
  const index = Math.max(0, Math.min(profile.length - 1, s / span * (profile.length - 1)));
  const i = Math.min(profile.length - 2, Math.floor(index));
  return profile[i] + (profile[i + 1] - profile[i]) * (index - i);
}

function mappedWalls(out, mesh, level) {
  for (const [outer, ...holes] of site.wallFootprints) {
    const height = new Map([outer, ...holes].flat().map(([x,z,y]) => [x + ',' + z, y]));
    const gradeAt = ([x,z]) => height.get(x + ',' + z);
    const rings = [outwardRing(outer.map(xzPair)), ...holes.map(r => outwardRing(r.map(xzPair)).reverse())];
    for (const ring of rings) {
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        quad4(out, 'rubble', [a[0],gradeAt(a)-.30,a[1]], [b[0],gradeAt(b)-.30,b[1]],
          [b[0],gradeAt(b)+.47,b[1]], [a[0],gradeAt(a)+.47,a[1]], stone);
      }
    }
    if (!mesh.addCap('rubble', 'palette:#ffffff', rings[0], rings.slice(1),
      x => gradeAt(x)+.47, [0,1,0], x => x, level >= 2 ? cream : clay))
      throw new Error('Invalid observatory foundation outline');
  }
}

function xzPair([x, z]) {
  return [x, z];
}

function instrument(out, level) {
  const samples = [8, 15, 24, 34][level];
  const depth = t => grade(0) - .63 - 2.22 * t - 7.0 * t * t;
  const at = (u, y, s) => p(u, y, .42 + (span - 1.36) * s);
  const winding = (slot, side, corners, color) =>
    quad4(out, slot, ...(side === 1 ? corners : corners.toReversed()), color);
  const railEnd = 0.78;
  for (let k = 0; k < samples; k++) {
    const a = k / samples, b = (k + 1) / samples;
    const A = depth(a), B = depth(b);
    const northing = s => .42 + (span - 1.36) * s;
    for (const side of [-1,1]) {
      const l = side * 0.31, r = side * 0.67;
      const u = side * 1.88, v = side * 2.31;
      winding('cistern',side,[at(u,A-.12,a),at(u,B-.12,b),
        at(v,grade(northing(b))+.19,b),at(v,grade(northing(a))+.19,a)],rock);
      if (a < railEnd) {
        const end = Math.min(b, railEnd);
        const C = depth(end);
        const rect = (x, h, t) => at(x, h + .58, t);
        winding('rubble',side,[at(l,A-.03,a),at(l,C-.03,end),rect(l,C,end),rect(l,A,a)],stone);
        winding('rubble',side,[at(r,C-.03,end),at(r,A-.03,a),rect(r,A,a),rect(r,C,end)],stone);
        const inset = side * .023;
        winding('scale',side,[rect(l-inset,A,a),rect(l-inset,C,end),rect(r+inset,C,end),rect(r+inset,A,a)],marble);
        if (level >= 2 && k % (level === 3 ? 1 : 2) === 0)
          winding('frame',side,[rect(r-inset*2,A+.009,a),rect(r-inset*2,C+.009,a+.012),
            rect(r+inset,C+.009,a+.012),rect(r+inset,A+.009,a)],iron);
      }
      if (level >= 1) {
        const inner = side * .68, outer = side * 1.84, h = A + .025;
        winding('rubble',side,[at(inner,h,a),at(inner,h,b),at(outer,h,b),at(outer,h,a)],clay);
        winding('rubble',side,[at(inner,h,b),at(inner,B+.025,b),at(outer,B+.025,b),at(outer,h,b)],stone);
      }
    }
    quad4(out,'cistern',at(-1.88,A,a),at(-1.88,B,b),at(1.88,B,b),at(1.88,A,a),rock);
  }
  const end = .42 + span - 1.36;
  quad4(out,'cistern',p(2.31,depth(1)-.1,end),p(-2.31,depth(1)-.1,end),
    p(-2.31,grade(end)+.37,end),p(2.31,grade(end)+.37,end),rock);
}

function shelter(out, level) {
  const steps = [6, 8, 12, 16][level];
  const arch = roundArch(2.27, steps);
  const a = .08, b = span-.04;
  const breakpoints = level === 0 ? [a,b] : [a, ...profile.slice(1,-1).map((_,i) => span*(i+1)/(profile.length-1)),b];
  const Q = ([u,h],s,offset=0) => p(u, grade(s)+.36+h*.64+offset, s);
  for (const [i, s] of breakpoints.slice(0,-1).entries()) {
    const t = breakpoints[i+1];
    for (const [j, c] of arch.slice(0,-1).entries()) {
      const d = arch[j+1];
      quad4(out,'glass',Q(c,s),Q(c,t),Q(d,t),Q(d,s),glaze);
      if (level >= 1)
        quad4(out,'glass',Q(d,s,-.025),Q(d,t,-.025),Q(c,t,-.025),Q(c,s,-.025),rgb('a6a298'));
      if (level >= 2 && (level === 3 || i % 2 === 0))
        beam(out,'frame',Q(c,s),Q(d,s),.065,.072,iron);
    }
    for (const x of [-2.31,2.31]) {
      quad4(out,'rubble',p(x,grade(s)-.39,s),p(x,grade(t)-.39,t),
        p(x,grade(t)+.38,t),p(x,grade(s)+.38,s),stone);
      beam(out,'frame',Q([x,0],s),Q([x,0],t),.12,.14,iron);
    }
  }
}

function spandrel(out, F, { width, base, top, half, spring, rise, depth, slot, tint, points, trim }) {
  const u = width / 2;
  fbox(out, slot,F,0,u-half,base,top,-depth,0,tint);
  fbox(out, slot,F,u+half,width,base,top,-depth,0,tint);
  const P = (x,y,d) => F.P(u+x,y,d);
  for (const [i, [x,y]] of points.slice(0,-1).entries()) {
    const [a,b] = points[i+1], A = spring+y*rise, B = spring+b*rise;
    quad4(out,slot,P(x,A,0),P(a,B,0),P(a,top,0),P(x,top,0),tint);
    quad4(out,slot,P(a,B,-depth),P(x,A,-depth),P(x,top,-depth),P(a,top,-depth),tint);
    quad4(out,'rubble',P(a,B,0),P(x,A,0),P(x,A,-depth),P(a,B,-depth),grout);
    if (trim)
      quad4(out,'ceramic',P(x,A,.034),P(a,B,.034),P(a,B+.21,.034),P(x,A+.21,.034),
        i % 3 === 0 ? lapis : teal);
  }
}

function diamonds(out, F, left, right, bottom, top, spacing, depth) {
  const rows = Math.round((top-bottom)/spacing);
  const cols = Math.max(1,Math.round((right-left)/spacing));
  const cell = Math.min((right-left)/cols,(top-bottom)/rows);
  for (let j = 0; j < rows; j++) {
    const h = bottom + (j+.5)*(top-bottom)/rows;
    for (let i = 0; i < cols; i++) {
      const u = left + (i+.5)*(right-left)/cols;
      const P = (x,y) => F.P(u+x*cell,h+y*cell,depth);
      quad4(out,'ceramic',P(0,-.40),P(.40,0),P(0,.40),P(-.40,0),(i+j)%2===0?teal:lapis);
      quad4(out,'ceramic',...[[0,-.24],[.24,0],[0,.24],[-.24,0]].map(([a,b]) => F.P(u+a*cell,h+b*cell,depth+.007)),cream);
    }
  }
}

function gates(out, level) {
  for (const northEnd of [true,false]) {
    const s = northEnd ? -.06 : span+.11;
    const F = northEnd
      ? wallFace(xz(p(2.65,0,s)),xz(p(-2.65,0,s)))
      : wallFace(xz(p(-2.65,0,s)),xz(p(2.65,0,s)));
    const g = grade(s), opening = northEnd ? 1.22 : 1.13;
  const pts = roundArch(opening,[4,6,8,12][level]);
    const cap = g + (northEnd ? 4.61 : 3.68);
    spandrel(out,F,{width:F.length,base:g-.62,top:cap,half:opening,spring:g+1.48,rise:1.14,
      depth:.48,slot:northEnd?'clay':'ceramic',tint:northEnd?clay:cream,
      points:pts.map(([u,h])=>[u,h/opening]),trim:!northEnd});
    fbox(out,'rubble',F,-.11,F.length+.11,cap-.04,cap+.13,-.57,.13,grout);
    if (level >= 1 && !northEnd) {
      const row = level === 1 ? .93 : level === 2 ? .68 : .56;
      for (const [left,right] of [[.14,1.30],[F.length-1.30,F.length-.14]])
        diamonds(out,F,left,right,g-.04,cap-.12,row,.046);
      diamonds(out,F,1.39,F.length-1.39,g+2.92,cap-.10,row,.046);
      for (let i = 1; i < (level >= 2 ? 8 : 4); i++) {
        const u = -opening + 2*opening*i/(level >= 2 ? 8 : 4);
        const h = g + 1.48 + 1.14 * Math.sqrt(1-Math.pow(u/opening,2)) - .08;
        beam(out,'frame',F.P(F.length/2+u,g+.08,-.15),F.P(F.length/2+u,h,-.15),.052,.054,iron);
      }
    }
  }
}

function museum(out, mesh, level) {
  const F = wallFace(...site.front), w = F.length, u = w / 2, g = museumGrade;
  const half = 2.41, spring = g + 4.84, crest = g + 8.02, roof = g + 10.56;
  for (const part of site.museumRoof) {
    extrude(mesh,'rubble',part,floor,g+.32,grout,{top:false});
    extrude(mesh,'ceramic',part,g+.31,g+5.62,cream,{topSlot:'rubble',topColor:grout});
  }
  for (const [l,r] of [[0,u-half],[u+half,w]]) {
    fbox(out,'rubble',F,l,r,g-.44,g+.31,-2.98,.046,grout);
    fbox(out,'ceramic',F,l,r,g+.30,g+5.62,-2.98,0,cream);
    fbox(out,'rubble',F,l,r,g+5.53,g+5.72,-3.02,.1,grout);
  }
  const arch = pointedArch(half,crest-spring,[3,4,6,8][level])
    .map(([x,y]) => [x,y/(crest-spring)]);
  const portal = wallFace(xz(F.P(u-4.31,0,.10)),xz(F.P(u+4.31,0,.10)));
  spandrel(out,portal,{width:portal.length,base:g-.04,top:roof,half,spring,
    rise:crest-spring,depth:2.99,slot:'ceramic',tint:cream,points:arch,trim:true});
  fbox(out,'ceramic',F,u-half,u+half,g+.12,roof,-2.99,-2.89,clay);
  fbox(out,'rubble',F,u-4.41,u+4.41,roof-.08,roof+.14,-3,.25,grout);
  for (let i = 0; i < 3; i++)
    fbox(out,'rubble',F,u-half-.45,u+half+.45,g-.55,g+.27-i*.205,-.14,.45+i*.43,stone);
  opening(out,F,u,g+.29,1.46,3.12,{head:'pointed',glassSlot:'timber',frameSlot:'ceramic',
    glass:timber,frame:lapis,frameWidth:.11,frameDepth:.12,d:-2.84,mullions:1});
  if (level < 1) return;
  const step = level === 1 ? 1.1 : level === 2 ? .83 : .71;
  for (const [l,r] of [[0,u-4.47],[u+4.47,w]]) {
    diamonds(out,F,l+.11,r-.11,g+1.02,g+5.47,step,.038);
    fbox(out,'ceramic',F,l,r,g+3.13,g+3.28,-.02,.059,lapis);
  }
  for (const [l,r] of [[u-4.14,u-half-.33],[u+half+.33,u+4.14]])
    diamonds(out,F,l,r,g+.58,roof-.22,step,.147);
  diamonds(out,F,u-half-.08,u+half+.08,crest+.46,roof-.22,step,.147);
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  mappedWalls(out,mesh,level);
  instrument(out,level);
  shelter(out,level);
  gates(out,level);
  museum(out,mesh,level);
}

export const buildSkyline = out => draw(out,0);
export const buildDistrict = out => draw(out,1);
export const buildStreet = out => draw(out,2);
export const buildCloseup = out => draw(out,3);
export const buildMaster = buildCloseup;
