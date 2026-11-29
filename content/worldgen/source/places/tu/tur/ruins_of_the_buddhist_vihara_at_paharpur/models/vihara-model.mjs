import {
  extrude, fbox, outwardRing, quad4, rgb, tri, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
  base: { slot: 'foundation', graph: 'brick', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'clay_fired', roughness: 0.95 },
  paving: { slot: 'trim', graph: 'earth_rammed', roughness: 0.99 },
};

const brick = rgb('ab583d');
const warm = rgb('bc6446');
const oldBrick = rgb('8c4e38');
const course = rgb('c27658');
const terrace = rgb('a07b63');
const packedFloor = rgb('9f8c70');
const plaqueShades = ['c48058', 'ab684e', 'd29470', 'b47755'].map(rgb);
const { axis, floor, center, shrineOutline } = site;
const normal = [-axis[1], axis[0]];
const toWorld = ([u, v]) => [
  u * axis[0] + v * normal[0], u * axis[1] + v * normal[1],
];
const y = (height) => floor + height;
const point = ([u, v], h) => {
  const [x, z] = toWorld([u, v]);
  return [x, h, z];
};
const ring = (u0, v0, u1, v1) =>
  [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(toWorld);
const rectangle = (u, v, w, d) => ring(u - w / 2, v - d / 2, u + w / 2, v + d / 2);
const scaled = (outline, fraction) => outline.map(([u, v]) =>
  toWorld([center[0] + (u - center[0]) * fraction, center[1] + (v - center[1]) * fraction]));

function shrineTerraces(mesh, level) {
  const stages = [
    { size: 1, bottom: -3.9, top: 0.29, tint: oldBrick },
    { size: 0.914, bottom: 0.24, top: 2.22, tint: warm },
    { size: 0.755, bottom: 2.16, top: 4.27, tint: brick },
    { size: 0.603, bottom: 4.18, top: 6.5, tint: warm },
  ];
  for (const [i, {size, bottom, top, tint}] of stages.entries()) {
    const outline = scaled(shrineOutline, size);
    if (i === 0 && level <= 1) continue;
    extrude(mesh, i === 0 ? 'base' : 'wall', outline, y(bottom), y(top), tint,
      { topSlot: 'paving', topColor: terrace });
    if (level <= 1 || i === 0) continue;
    const lowerCourse = scaled(shrineOutline, size + 0.005);
    extrude(mesh, 'trim', lowerCourse, y(bottom + 0.39), y(bottom + 0.57), oldBrick, { top: false });
    const upperCourse = scaled(shrineOutline, size + 0.0045);
    extrude(mesh, 'trim', upperCourse, y(top - 0.26), y(top - 0.08), course, { top: false });
  }
  if (level < 2) return;
  const edges = outwardRing(scaled(shrineOutline, 0.755));
  for (const [i, a] of edges.entries()) {
    const f = wallFace(a, edges[(i+1)%edges.length]);
    const count = Math.floor(f.length / (level === 3 ? 1.24 : 2.42));
    for (let j = 0; j < count; j++) {
      const at = (j + 0.5) * f.length / count;
      const t = plaqueShades[(i + j * 7) % plaqueShades.length];
      fbox(mesh, 'trim', f, at-.27, at+.27, y(3.06), y(3.62), .014, .113, t);
      if (level === 3) fbox(mesh, 'base', f, at-.138, at+.138, y(3.17), y(3.50), .094, .152, oldBrick);
    }
  }
}

function galleries(mesh, level) {
  const [cx, cz] = center;
  const rooms = [
    { extension: [-20.1, 1.15], size: [19, 13.2], inner: [15.3, 8.7], height: 4.68 },
    { extension: [20.7, 0.6], size: [18, 13.7], inner: [14.5, 8.9], height: 4.28 },
    { extension: [-0.2, -23.4], size: [15.2, 20.5], inner: [9.8, 16.4], height: 5.15 },
    { extension: [1.1, 23.9], size: [14.9, 20.1], inner: [9.5, 15.9], height: 4.79 },
  ];
  for (const {extension:[dx,dz],size,inner,height} of rooms) {
    const u = cx + dx, v = cz + dz;
    const outer = rectangle(u,v,...size);
    const inside = rectangle(u,v,...inner);
    extrude(mesh,'wall',outer,y(6.35),y(7.01),oldBrick,{topSlot:'paving',topColor:packedFloor});
    extrude(mesh,'wall',outer,y(6.97),y(6.97+height),brick,{holes:[inside],topSlot:'trim',topColor:course});
    if (level >= 2)
      extrude(mesh,'trim',rectangle(u,v,size[0]+.21,size[1]+.21),y(8.42),y(8.58),course,
        { holes:[inside],top:false });
  }
}

function erodedCore(mesh, level) {
  const [u,v] = center;
  const stage = [
    [0,0,7.0,27.8,30.4], [.1,.2,9.4,27.8,30.1], [.18,-.13,11.75,24.2,27.3],
    [1.15,-.7,15.00,20.7,21.4], [1.42,-.98,18.4,15.8,15.4],
    [1.39,-.64,20.65,11.7,10.4], [.9,-.34,21.34,7.1,7.3],
  ];
  const corners = [
    [-.34,-1], [.51,-1], [.89,-.74], [1,-.28], [.98,.45], [.68,.84],[.24,1],
    [-.39,.95], [-.79,.71], [-1,.23], [-.96,-.46], [-.76,-.83],
  ];
  const selected = level === 0 ? [0,2,4,6] : [0,1,2,3,4,5,6];
  const profile = selected.map(i=>{
    const [dx,dz,h,w,d] = stage[i];
    return corners.map(([a,b],j)=>point([u+dx+a*w/2,v+dz+b*d/2], y(h - (h > 11 ? ((i+j*3)%5)*.13 : 0))));
  });
  // Both triangles in each battered face follow the eroded ring independently.
  for (let k=1;k<profile.length;k++){
    const lower=profile[k-1], upper=profile[k];
    for(let i=0;i<lower.length;i++){
      const j=(i+1)%lower.length;
      const tone = k < 3 ? warm : (i%4===1 ? oldBrick : brick);
      tri(mesh,'wall',lower[j],lower[i],upper[i],tone);
      tri(mesh,'wall',lower[j],upper[i],upper[j],tone);
    }
  }
  const top = profile.at(-1);
  const cap = point([u+.92,v-.35],y(21.34));
  for(let i=0;i<top.length;i++)tri(mesh,'base',cap,top[(i+1)%top.length],top[i],oldBrick);
}

function stairs(mesh, level) {
  const [u] = center;
  const approach = site.northApproach;
  if (level > 0) {
    const count = level === 1 ? 5 : 19;
    for (let i=0; i<count; i++) {
      const a = approach.start + (approach.end-approach.start)*i/count;
      const b = approach.start + (approach.end-approach.start)*(i+1)/count;
      const top = approach.base+(y(.09)-approach.base)*(i+1)/count;
      extrude(mesh,'base',ring(u-approach.width/2,a,u+approach.width/2,b+.025),
        approach.base-.45,top,brick,{topSlot:'paving',topColor:terrace});
    }
  }
  const sequences = [
    { v: -51.2, end: -43.0, start: 0.06, rise: 2.14, span: 7.05, steps: 11 },
    { v: -43.05, end: -37.9, start: 2.19, rise: 2.08, span: 5.8, steps: 10 },
    { v: -37.95, end: -32.2, start: 4.25, rise: 2.27, span: 5.25, steps: 11 },
  ];
  for (const {v,end,start,rise,span,steps} of sequences) {
    const n = level < 2 ? 3 : steps;
    for (let j=0;j<n;j++){
      const a = v+(end-v)*j/n, b = v+(end-v)*(j+1)/n;
      const h = y(start+rise*(j+1)/n);
      extrude(mesh,'wall',ring(u-span/2,a,u+span/2,b+.028),y(start-.42),h,warm,
        {topSlot:'paving',topColor:terrace});
    }
    for (const side of [-1,1]){
      const s=u+side*span/2;
      extrude(mesh,'wall',ring(s-.38,v,s+.38,end),y(start-.42),y(start+.43),oldBrick);
    }
  }
}

function monastery(mesh, level) {
  for (const row of site.cellRows) {
    const horizontal = ['north','south'].includes(row.name);
    const sign = ['north','west'].includes(row.name) ? 1 : -1;
    const offset = row.from[horizontal?1:0];
    const at = (s,d) => horizontal ? [s,offset+d*sign] : [offset+d*sign,s];
    const strip = (a,b,c,d) => [at(a,c),at(b,c),at(b,d),at(a,d)].map(toWorld);
    const block = (a,b,c,d,base,height,tint,slot='wall') =>
      extrude(mesh,slot,strip(a,b,c,d),base,height,tint,{topSlot:'trim',topColor:tint});
    const half = row.depth/2;
    const [gateStart,gateEnd] = row.gate;
    const g = row.gateGrade;
    const r0 = row.cells.filter(c=>c.hi<=gateStart + .000001),r1 = row.cells.filter(c=>c.lo>=gateEnd-.000001);
    if (level<=1) {
      for(const section of [r0,r1]){
        const step = level === 0 ? section.length : 7;
        for (let i=0; i<section.length; i+=step) {
          const cells=section.slice(i,i+step);
          const base = cells.reduce((s,c)=>s+c.grade/cells.length,0);
          for (const d of [-half,half-.55])
            block(cells[0].lo,cells.at(-1).hi,d,d+.55,base-2.1,base+1.33,brick);
        }
      }
    }
    if (level>0) {
      for (const [i,cell] of row.cells.entries()) {
        const {lo,hi,grade} = cell;
        const t = 1.29+((i*7)%8)*.09;
        const base = grade-.6;
        block(lo-.4,lo+.44,-half+.58,half-.16,base-.35,grade+t,warm);
        if (level === 1) continue;
        block(lo+.35,hi-.25,-half+.7,half-.52,base-.51,grade+.075,packedFloor,'paving');
        block(lo-.05,hi+.05,-half-.12,-half+.85,base-.67,grade+t+.34,oldBrick);
        const mid = (lo+hi)/2;
        const gap = 0.68+((i*5)%6)*.055;
        block(lo-.018,mid-gap,half-.77,half+.13,base-.34,grade+t-.25,brick);
        block(mid+gap,hi+.018,half-.77,half+.13,base-.34,grade+t-.25,warm);
        if (level===3) block(mid-gap,mid+gap,half-.64,half+.75,base-.1,grade+.16,course,'trim');
      }
    }
    const gateWidth=gateEnd-gateStart;
    const mid=(gateStart+gateEnd)/2;
    for(const side of [-1,1]){
      const a = mid+side*gateWidth*.39, b = mid+side*gateWidth*.18;
      const start = Math.min(a,b), end = Math.max(a,b);
      block(start,end,-half-(row.name==='north'?8.7:3.2),half+(row.name==='north'?7.4:3.4),
        g-1.1,g+(row.name==='north'?2.37:1.25),oldBrick,'base');
    }
  }
}

function smallerRuins(mesh, level) {
  if (level === 0) return;
  for (const {ring:polygon,classification,base,id} of site.outbuildings) {
    const h = .36+((id%7)*.085);
    if (classification==='plinth'){
      if (level === 1) continue;
      extrude(mesh,'base',polygon,base-.67,base+h,brick,{topSlot:'trim',topColor:terrace});
      continue;
    }
    for(const [i,a] of polygon.entries()){
      const b = polygon[(i+1)%polygon.length], f = wallFace(a,b);
      if (f.length < .29) continue;
      if (level === 1) {
        quad4(mesh,'wall',[a[0],base-.69,a[1]],[b[0],base-.69,b[1]],
          [b[0],base+h,b[1]],[a[0],base+h,a[1]],oldBrick);
        quad4(mesh,'wall',[b[0],base-.69,b[1]],[a[0],base-.69,a[1]],
          [a[0],base+h,a[1]],[b[0],base+h,b[1]],oldBrick);
        continue;
      }
      fbox(mesh,'wall',f,0,f.length,base-.69,base+h,-.41,.41,oldBrick);
      if (level>=2)
        fbox(mesh,'trim',f,0,f.length,base+h-.07,base+h+.09,-.43,.43,course);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  shrineTerraces(mesh,level);
  galleries(mesh,level);
  erodedCore(mesh,level);
  stairs(mesh,level);
  monastery(mesh,level);
  smallerRuins(mesh,level);
}

export const buildSkyline = out => build(out,0);
export const buildDistrict = out => build(out,1);
export const buildStreet = out => build(out,2);
export const buildCloseup = out => build(out,3);
export const buildMaster = buildCloseup;
