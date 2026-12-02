/** Williams Tower with projecting vertical bays, stacked shaft and revolving-beacon crown. */
import {
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { facade, fbox, quad4, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { parts, entrance } from './site-outline.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.83 },
  mullion: { slot: 'trim', graph: 'metal_painted', metallic: 0.31, roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.26, roughness: 0.32 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.32, roughness: 0.65 },
};

const granite = rgb('a5968b');
const mullion = rgb('667b85');
const steel = rgb('aaaead');
const light = rgb('a0acb0');
const blueGrey = ['7b8e9a', '7f949d', '8799a3', '8799a1'].map(rgb);
const channelGlass = rgb('516d79');
const recess = rgb('405864');

function wallFrame(side, u, y, depth) {
  if (side === 0) return [u, y, depth];
  if (side === 1) return [depth, y, -u];
  if (side === 2) return [-u, y, -depth];
  return [-depth, y, u];
}

function line(out, side, slot, [u0, u1], [y0, y1], depth, trim, color) {
  const points = [
    wallFrame(side, u0, y0, depth + trim),
    wallFrame(side, u1, y0, depth + trim),
    wallFrame(side, u1, y1, depth + trim),
    wallFrame(side, u0, y1, depth + trim),
  ];
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function facing(out, section, detail) {
  const { lo, hi, width, depth } = section;
  loft(
    out,
    'glass',
    [
      chamferedRectangle(0, lo, 0, width * 2, depth * 2, 1.3),
      chamferedRectangle(0, hi, 0, width * 2, depth * 2, 1.3),
    ],
    blueGrey[0],
  );
  for (let side = 0; side < 4; side++) {
    const w = side % 2 === 0 ? width : depth;
    const d = side % 2 === 0 ? depth : width;
    for (const s of [-1, 1]) {
      const u = s * w * 0.27;
      const a = wallFrame(side, u - 2.47, lo, d - 0.09);
      const b = wallFrame(side, u + 2.47, hi, d + 1.21);
      box(
        out,
        'glass',
        a.map((v, i) => Math.min(v, b[i])),
        a.map((v, i) => Math.max(v, b[i])),
        channelGlass,
      );
      const v = s * w * 0.73;
      line(out, side, 'mullion', [v - 0.65, v + 0.65], [lo, hi], d, 0.03, steel);
      if (detail.vertical > 4)
        for (const offset of [-2.28, -0.72, 0.72, 2.28]) {
          line(out, side, 'mullion', [u + offset, u + offset + 0.095], [lo, hi], d, 1.25, steel);
        }
    }
    for (let i = 0; i < detail.vertical; i++) {
      const t = ((i + 1) / (detail.vertical + 1)) * 2 - 1;
      const x = (w - 1.4) * t;
      const grey = blueGrey[i % blueGrey.length];
      line(out, side, 'glass', [x - 0.5, x + 0.5], [lo, hi], d, 0.03, grey);
      if (detail.vertical > 4)
        line(out, side, 'mullion', [x - 0.065, x + 0.065], [lo, hi], d, 0.065, mullion);
    }
    const count = Math.ceil((hi - lo) / detail.floorSpacing);
    for (let i = 1; i < count; i++) {
      const y = lo + ((hi - lo) * i) / count;
      line(out, side, 'mullion', [-w + 1.3, w - 1.3], [y, y + 0.13], d, 0.055, mullion);
      if (detail.vertical > 4)
        for (const v of [-0.27 * w, 0.27 * w])
          line(out, side, 'mullion', [v - 2.46, v + 2.46], [y, y + 0.14], d, 1.24, steel);
    }
  }
}

const P=([x,z],y)=>[x,y,z];
const slab=rgb('9b938c');
const door=rgb('465d64');

function cap(out,piece,y,slot,tone,reverse=false){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(index=>P(piece.outline[index],y));
    tri(out,slot,a,reverse?b:c,reverse?c:b,tone);
  }
}

function frontWall(out,tier){
  const [a,b]=entrance.face;
  const front=wallFace(b,a);
  const F=facade(front.P(front.length*.5,0,0).filter((_,i)=>i!==1),front.along);
  const half=front.length/2;
  const y=entrance.platform;
  const edges=[-half+.017,half-.017];
  const spring=18.22, radius=6.45, rise=7.91, key=spring+rise;
  const n=tier===0?7:tier===1?11:19;
  const outline=Array.from({length:n},(_,i)=>{
    const t=i/(n-1)*Math.PI;
    return [-radius*Math.cos(t),spring+rise*Math.sin(t)];
  });
  for(const [u0,u1] of [[edges[0],-radius],[radius,edges[1]]])
    fbox(out,'stone',F,u0,u1,y-.73,27.94,-.99,.045,granite);
  for(const [i,[u,v]] of outline.slice(0,-1).entries()){
    const [nextU,nextV]=outline[i+1];
    quad4(out,'stone',F.P(u,v,.042),F.P(nextU,nextV,.042),F.P(nextU,27.94,.042),F.P(u,27.94,.042),granite);
    quad4(out,'stone',F.P(nextU,nextV,.041),F.P(u,v,.041),F.P(u,v,-.85),F.P(nextU,nextV,-.85),slab);
    quad4(out,'glass',F.P(u,y,-.83),F.P(nextU,y,-.83),F.P(nextU,nextV,-.83),F.P(u,v,-.83),door);
    if(tier>=2){
      const rim=(x,h)=>[x*1.14,spring+(h-spring)*1.12];
      quad4(out,'stone',F.P(u,v,.10),F.P(nextU,nextV,.10),F.P(...rim(nextU,nextV),.12),F.P(...rim(u,v),.12),granite);
    }
  }
  fbox(out,'stone',F,-6.8,6.8,y-.55,y,-1.15,.51,slab);
  if(tier===0)return;
  for(const x of [-4.85,-2.42,0,2.42,4.85])
    fbox(out,'mullion',F,x-.076,x+.076,y,24.82-Math.abs(x)*.88,-.80,-.707,steel);
  for(const level of [4.2,8.35,12.28,16.45])
    fbox(out,'mullion',F,-6.39,6.39,level,level+.11,-.81,-.725,mullion);
  for(const x of [-4.73,-2.37,0,2.37,4.73]){
    fbox(out,'mullion',F,x-1.01,x+1.01,y+.04,y+2.66,-.78,-.73,steel);
    quad4(out,'glass',F.P(x-.88,y+.17,-.711),F.P(x+.88,y+.17,-.711),
      F.P(x+.88,y+2.49,-.711),F.P(x-.88,y+2.49,-.711),channelGlass);
  }
  fbox(out,'stone',F,-7.17,7.17,key+.95,27.97,.04,.20,granite);
}

function lowerPodium(out,tier){
  for(const [name,piece] of Object.entries(parts)){
    const top=name==='core'?27.99:piece.height;
    if(piece.bottom===null){
      const base=tier<2?piece.base.filter(p=>p.edge):piece.base;
      for(const [i,a] of base.entries()){
        const b=base[(i+1)%base.length];
        quad4(out,'stone',[a.x,a.y-.59,a.z],[a.x,a.y+.19,a.z],
          [b.x,b.y+.19,b.z],[b.x,b.y-.59,b.z],slab);
      }
    }else{
      cap(out,piece,piece.bottom,'stone',slab,true);
    }
    for(const [i,a] of piece.outline.entries()){
      const b=piece.outline[(i+1)%piece.outline.length];
      const F=wallFace(b,a);
      const width=F.length;
      const entryFace=name==='entry'&&a[0]>32&&b[0]>32;
      if(entryFace)continue;
      const y=piece.bottom??-.08;
      quad4(out,'glass',F.P(0,y,0),F.P(width,y,0),F.P(width,top,0),F.P(0,top,0),blueGrey[i%blueGrey.length]);
      if(tier===0||width<2.9)continue;
      const floorCount=tier===1?3:name==='bridge'?5:7;
      const count=Math.ceil(width/(tier===1?6.1:2.27));
      for(let j=1;j<floorCount;j++){
        const h=y+(top-y)*j/floorCount;
        quad4(out,'mullion',F.P(.01,h,.041),F.P(width-.01,h,.041),F.P(width-.01,h+.11,.041),F.P(.01,h+.11,.041),mullion);
      }
      for(let j=1;j<count;j++){
        const x=width*j/count;
        quad4(out,'mullion',F.P(x-.035,y,.035),F.P(x+.035,y,.035),F.P(x+.035,top,.035),F.P(x-.035,top,.035),mullion);
      }
    }
    cap(out,piece,top,'roof',steel);
  }
  frontWall(out,tier);
}

function crown(out, detail) {
  const sections = [
    { lo: 244.3, hi: 249.85, width: 18.1, depth: 18.2 },
    { lo: 249.8, hi: 256.75, width: 14.7, depth: 14.85 },
    { lo: 256.68, hi: 263.31, width: 10.64, depth: 10.72 },
  ];
  for (const part of sections)
    facing(out, part, { ...detail, floorSpacing: 12, vertical: Math.min(detail.vertical, 7) });
  loft(
    out,
    'roof',
    [
      [263.23, 10.62],
      [264.3, 10.43],
      [272.5, 2.42],
    ].map(([y, r]) => chamferedRectangle(0, y, 0, r * 2, r * 2, Math.min(0.83, r * 0.25))),
    light,
  );
  loft(
    out,
    'glass',
    [radialRing(272.47, 1.82, 1.82, 8), radialRing(274.2, 1.53, 1.53, 8)],
    channelGlass,
  );
  loft(out, 'roof', [radialRing(274.17, 1.65, 1.65, 8), radialRing(274.6, 0.55, 0.55, 8)], steel);
}

function build(out, detail, tier) {
  facing(out, { lo: 27.78, hi: 164.2, width: 22.3, depth: 23.38 }, detail);
  facing(out, { lo: 163.79, hi: 244.39, width: 21.2, depth: 21.42 }, detail);
  lowerPodium(out,tier);
  crown(out, detail);
}

export function buildSkyline(out){
  lowerPodium(out,0);
  const stack=[[27.78,23.4,24.6],[164.2,23.4,24.6],[164.2,22.4,22.62],
    [244.39,22.4,22.62],[244.39,18.1,18.2],[249.85,18.1,18.2],
    [249.85,14.7,14.85],[256.75,14.7,14.85],[256.75,10.64,10.72],
    [264.3,10.43,10.43],[272.5,2.42,2.42],[274.6,.55,.55]];
  loft(out,'glass',stack.map(([y,x,z])=>chamferedRectangle(0,y,0,x*2,z*2,Math.min(.71,x*.23))),blueGrey[0]);
}
export const buildDistrict = (out) => build(out, { vertical: 6, floorSpacing: 17 }, 1);
export const buildStreet = (out) => build(out, { vertical: 12, floorSpacing: 7.8 }, 2);
export const buildCloseup = (out) => build(out, { vertical: 27, floorSpacing: 4.02 }, 3);
