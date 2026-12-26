/** The renewed faceted Madureira hall, exposed blue egress and detached entrance portal. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { abox, extrude, fbox, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: .93 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: .84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: .85 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: .59, metallic: .14 },
  blue: { slot: 'wall', localRef: 'palette:#ffffff', name: 'painted cobalt panels', roughness: .78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'recessed arena doors and upper windows', roughness: .43, metallic: .1 },
};
const white = rgb('ececea');
const sideWhite = rgb('e5e5e0');
const capWhite = rgb('eeede5');
const roof = rgb('c8c7bd');
const pale = rgb('bcb9ad');
const blue = rgb('23539c');
const brightBlue = rgb('295da3');
const steelBlue = rgb('214787');
const darkBlue = rgb('123373');
const glass = rgb('4d6067');
const poster = rgb('262d47');
const gold = rgb('c9a83c');
const fascia = rgb('c3c7ca');
const gateGreen = rgb('22392f');
const lettering = rgb('dfe0e2');
/** Roof edge over the park and the floor line where blue panels end, from the October 2024 photograph. */
const TOP = 10.6;
const DECK = 9.9;
const FLOOR = 4.2;
const silhouette = outwardRing([
  [-7.41,-12.98], [9.73,-12.36], [16.64,1.05], [8.53,14.47], [-5.83,14.47], [-15.63,-1.12],
]);
const foundation = outwardRing([
  [-10.14,-14.75],[-7.41,-12.98],[9.73,-12.36],[16.64,1.05],[8.53,14.47],[-5.83,14.47],[-15.63,-1.12],[-17.65,-2.65],
]);
const ticketHouse = outwardRing([
  [-25.35,14.77],[-25.8,23.5],[-34.12,22.6],[-34.15,20.25],[-37.57,19.8],[-37.28,16.74],[-39.47,16.41],[-39.28,13.09],
]);

function rect(out, slot, wall, u0, u1, y0, y1, d, color) {
  const P=(u,y)=>wall.P(u,y,d);
  quad4(out,slot,P(u0,y0),P(u1,y0),P(u1,y1),P(u0,y1),color);
}

function topCap(out,slot,ring,y,color) {
  const center=ring.reduce(([x,z],[a,b])=>[x+a/ring.length,z+b/ring.length],[0,0]);
  for (const [i,[x,z]] of ring.entries()) {
    const [a,b]=ring[(i+1)%ring.length];
    tri(out,slot,[center[0],y,center[1]],[x,y,z],[a,y,b],color);
  }
}

function slab(out,slot,ring,bottom,top,color) {
  extrude(out,slot,ring,bottom,top,color,{top:false});
  topCap(out,slot,ring,top,color);
}

/** A printed banner: dark sheet, gold corners and pale lines where its text stands. */
function banner(out, wall, u0, u1, y0, y1, detail) {
  rect(out,'blue',wall,u0,u1,y0,y1,.12,poster);
  if(!detail)return;
  const corner=(u1-u0)*.14, up=(y1-y0)*.34;
  const P=(u,y)=>wall.P(u,y,.16);
  tri(out,'blue',P(u0,y0),P(u0+corner,y0),P(u0,y0+up),gold);
  tri(out,'blue',P(u1,y0),P(u1,y0+up),P(u1-corner,y0),gold);
  tri(out,'blue',P(u0,y1),P(u0,y1-up*.6),P(u0+corner,y1),gold);
  for(const [i,w] of [.12,.2,.22,.17].entries()) {
    const y=y1-(y1-y0)*(.32+i*.135);
    rect(out,'blue',wall,u0+(u1-u0)*.35,u0+(u1-u0)*(.35+w),y,y+(y1-y0)*.075,.16,lettering);
  }
}

function elevations(out, detail) {
  for (const [i,a] of silhouette.entries()) {
    const b=silhouette[(i+1)%silhouette.length], wall=wallFace(a,b), w=wall.length;
    const [nx,nz]=wall.normal;
    rect(out,'wall',wall,0,w,FLOOR,TOP,0,i%2===0?white:sideWhite);
    rect(out,'blue',wall,0,w,FLOOR-.12,FLOOR+.1,.072,steelBlue);
    if(nz>.91) {
      // Park side: blue doors on the left half, a small banner on a blue strip.
      const middle=w*.51;
      rect(out,'blue',wall,0,middle,.22,FLOOR,0,blue);
      rect(out,'wall',wall,middle,w,.22,FLOOR,0,white);
      rect(out,'blue',wall,middle-.15,middle+.15,FLOOR+.1,TOP-1.6,.069,steelBlue);
      rect(out,'blue',wall,w-.32,w,.22,TOP-1.1,.069,steelBlue);
      banner(out,wall,w*.31,w*.71,6,7.65,detail);
    } else if(nx<-.55 && nz>0) {
      // Gate side: the large portrait banner over white and blue panels.
      rect(out,'wall',wall,0,w*.34,.22,FLOOR,0,sideWhite);
      rect(out,'blue',wall,w*.34,w,.22,FLOOR,0,brightBlue);
      banner(out,wall,w*.09,w*.87,4.75,9.85,detail);
    } else {
      rect(out,'blue',wall,0,w,.22,FLOOR,0,i%2===0?brightBlue:blue);
      if(detail && (nx>.55 || nz<-.85))rect(out,'wall',wall,w*.17,w*.55,.22,3.92,.052,sideWhite);
    }
  }
  topCap(out,'roof',silhouette,DECK,roof);
  if(!detail)return;
  for(const [name,lo,hi] of [
    ['access',[-4.78,DECK,-7.2],[-2.42,DECK+.5,-5.42]],
    ['duct',[-5.2,DECK,1.2],[-2.45,DECK+.31,1.94]],
    ['return',[.72,DECK,3.35],[2.53,DECK+.44,4.55]],
  ]) {
    abox(out,name==='access'?'roof':'trim',lo,hi,name==='access'?roof:pale);
  }
}

function staircase(out, wall, start, end, bottom, top, d0, d1, detail) {
  const at=(offset,y,d)=>wall.P(offset,y,d);
  const count=detail>1?15:8;
  const low=Math.min(start,end),high=Math.max(start,end);
  for(let i=0;i<count;i++){
    const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count,y=bottom+(top-bottom)*(i+1)/count;
    fbox(out,'trim',wall,Math.min(a,b),Math.max(a,b),y-.085,y,d0,d1,steelBlue);
  }
  for(const d of [d0,d1]){
    beam(out,'trim',at(start,bottom-.13,d),at(end,top-.13,d),.16,.22,steelBlue);
    beam(out,'trim',at(start,bottom+.91,d),at(end,top+.91,d),.06,.055,steelBlue);
    for(let i=0;i<=3;i++){
      const t=i/3,u=start+(end-start)*t,y=bottom+(top-bottom)*t;
      beam(out,'trim',at(u,y,d),at(u,y+.9,d),.068,.068,steelBlue);
    }
  }
  fbox(out,'trim',wall,end<start?low-1.22:high,end<start?low:high+1.22,top-.12,top,.14,d1,steelBlue);
  for(const u of [low,high])fbox(out,'trim',wall,u-.11,u+.11,-.74,top-.11,d1-.22,d1,steelBlue);
}

/** Open blue steel stair under a canopy, on the strip mapped along the north-west side. */
function stairTower(out, detail) {
  const wall = wallFace([-7.41,-12.98],[-15.63,-1.12]), w=wall.length;
  const at=(u,y,d)=>wall.P(u,y,d);
  fbox(out,'trim',wall,.1,w+.3,8.95,9.4,.08,3.05,steelBlue);
  fbox(out,'trim',wall,w-5,w,FLOOR-.2,FLOOR,.08,2.7,steelBlue);
  for(const u of detail?[.35,5,9.6,w-.15]:[.35,w-.15])
    fbox(out,'trim',wall,u-.15,u+.15,-.7,8.95,2.45,2.75,steelBlue);
  if(!detail) {
    beam(out,'trim',at(1.6,.2,1.6),at(w-5,FLOOR-.1,1.6),1.6,.24,steelBlue);
    return;
  }
  staircase(out,wall,1.6,w-5,.2,FLOOR,.7,2.3,detail);
  for(const [a,b] of [[.35,5],[5,9.6],[9.6,w-.15]]) {
    beam(out,'trim',at(a,FLOOR+.2,2.6),at(b,8.9,2.6),.14,.14,steelBlue);
    beam(out,'trim',at(a,8.9,2.6),at(b,FLOOR+.2,2.6),.14,.14,steelBlue);
  }
}

function egress(out, detail) {
  const east = wallFace([8.53,14.47],[16.64,1.05]);
  stairTower(out,detail);
  if(detail===0){
    beam(out,'trim',east.P(.75,.22,1.2),east.P(7.8,4.16,1.2),1.35,.24,steelBlue);
    return;
  }
  staircase(out,east,1.08,7.82,.21,4.18,.31,1.86,detail);
  if(detail>1)rect(out,'glass',east,7.57,9.15,4.3,6.4,.09,glass);
}

function approachSlab(out, corners) {
  quad4(out, 'base', ...corners, pale);
  for (const [index, point] of corners.entries()) {
    const next = corners[(index + 1) % corners.length];
    const under = ([x, y, z]) => [x, y - .28, z];
    quad4(out, 'base', point, under(point), under(next), next, pale);
  }
}

/** The park gate: a pale frame with a title band and cobalt cheeks that narrow toward the entry. */
function entrancePortal(out, detail) {
  const gate=wallFace([-28.93,24.14],[-19.24,24.62]);
  const w=gate.length, front=.2, back=-2.2, low=-.94, head=4.1, top=5.25, cheek=1.5, soffit=3.4;
  const P=(u,y,d)=>gate.P(u,y,d);
  fbox(out,'wall',gate,0,w,head,top,back,front,fascia);
  for(const [u,v] of [[0,cheek],[w,w-cheek]]) {
    const left=u<v, edge=left?.13:-.13;
    const face=(...p)=>quad4(out,'blue',...(left?p:p.toReversed()),darkBlue);
    // Outer cheek, thin pale edge, slanting inner cheek and the plain back.
    quad4(out,'wall',...(left?[P(u,low,back),P(u,low,front),P(u,head,front),P(u,head,back)]:[P(u,low,front),P(u,low,back),P(u,head,back),P(u,head,front)]),fascia);
    quad4(out,'wall',...(left?[P(u,low,front),P(u+edge,low,front),P(u+edge,head,front),P(u,head,front)]:[P(u+edge,low,front),P(u,low,front),P(u,head,front),P(u+edge,head,front)]),fascia);
    face(P(u+edge,low,front),P(v,low,back),P(v,soffit,back),P(u+edge,head,front));
    quad4(out,'blue',...(left?[P(v,low,back),P(u,low,back),P(u,head,back),P(v,head,back)]:[P(u,low,back),P(v,low,back),P(v,head,back),P(u,head,back)]),steelBlue);
  }
  quad4(out,'blue',P(.13,head,front),P(cheek,soffit,back),P(w-cheek,soffit,back),P(w-.13,head,front),darkBlue);
  quad4(out,'blue',P(w-cheek,soffit,back),P(cheek,soffit,back),P(cheek,head,back),P(w-cheek,head,back),steelBlue);
  const paving = [P(.12,-.07,3.2),P(w-.12,-.07,3.2),P(w-.12,-.055,-1.40),P(.12,-.055,-1.40)];
  approachSlab(out, paving);
  if(!detail)return;
  // Raised title and the green mesh gate behind the frame.
  for(const [u0,u1,y0,y1] of [[3.3,7.55,4.4,4.68],[4.25,6.35,4.78,4.95],[1.9,2.45,4.4,5.05]])
    fbox(out,'trim',gate,u0,u1,y0,y1,front,front+.05,lettering);
  for(const u of [4.6,5.5,6.45,6.55,7.95])fbox(out,'trim',gate,u-.05,u+.05,-.32,2.15,back-.35,back-.25,gateGreen);
  for(const y of [-.12,1.05,2.05])fbox(out,'trim',gate,4.6,7.95,y,y+.07,back-.34,back-.27,gateGreen);
}

function ticketAnnex(out, detail) {
  const [front,west,outer,notch,end,far,returnCorner,back] = [
    [-25.35,14.77],[-25.8,23.5],[-34.12,22.6],[-34.15,20.25],[-37.57,19.8],[-37.28,16.74],[-39.47,16.41],[-39.28,13.09],
  ];
  const jointA=[-34.15,13.71],jointB=[-37.28,13.33];
  extrude(out,'blue',ticketHouse,-.96,2.4,brightBlue,{top:false});
  extrude(out,'wall',ticketHouse,2.22,2.72,capWhite,{top:false});
  for(const polygon of [[front,west,outer,jointA],[jointA,notch,end,far,jointB],[jointB,far,returnCorner,back]]){
    topCap(out,'roof',outwardRing(polygon),2.72,capWhite);
  }
  const gateSide=wallFace(outer,west);
  rect(out,'glass',gateSide,1.46,2.91,.84,1.47,.055,glass);
  if(!detail)return;
  for(const u of [3.64,4.95,6.25]) {
    fbox(out,'blue',gateSide,u,u+1.07,-.42,1.41,.034,.087,steelBlue);
    for(const y of [.1,.28,.46,.64,.82,1.0,1.18])rect(out,'blue',gateSide,u+.08,u+.99,y,y+.047,.094,brightBlue);
  }
}

function arena(out,detail) {
  slab(out,'base',foundation,-.96,.24,pale);
  abox(out,'base',[-5.8,-.96,14.14],[8.5,.21,15.6],pale);
  elevations(out,detail);
  egress(out,detail);
  ticketAnnex(out,detail);
  entrancePortal(out,detail);
}

const LAYERS = { over: ['base','wall','roof','blue','trim','glass'], grade: 0 };
export const buildModel = layered(outward(out => arena(out,2)), LAYERS);
export const buildDistrict = layered(outward(out => arena(out,1)), LAYERS);
export const buildSkyline = layered(outward(out => arena(out,0)), LAYERS);
