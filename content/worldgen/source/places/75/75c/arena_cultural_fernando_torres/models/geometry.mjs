/** The renewed faceted Madureira hall, exposed blue egress and detached entrance portal. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { abox, extrude, fbox, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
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

function elevations(out, detail) {
  for (const [i,a] of silhouette.entries()) {
    const b=silhouette[(i+1)%silhouette.length], wall=wallFace(a,b), w=wall.length;
    const front=wall.normal[1]>.91;
    rect(out,'wall',wall,0,w,4.32,12.8,0,i%2===0?white:sideWhite);
    rect(out,'wall',wall,0,w,12.69,13.11,.046,capWhite);
    rect(out,'blue',wall,0,w,4.21,4.37,.072,steelBlue);
    if(front){
      const left=4.31,right=8.03;
      rect(out,'blue',wall,0,left,.22,4.22,0,blue);
      rect(out,'blue',wall,right,w,.22,4.22,0,blue);
      rect(out,'blue',wall,left,right,3.2,4.22,0,brightBlue);
      fbox(out,'blue',wall,left-.19,left,.21,3.27,-.35,.16,steelBlue);
      fbox(out,'blue',wall,right,right+.19,.21,3.27,-.35,.16,steelBlue);
      rect(out,'glass',wall,left,right,.22,3.21,-.34,glass);
      if(detail) {
        for(const u of [left,left+.92,left+1.85,left+2.78,right]) {
          fbox(out,'trim',wall,u-.025,u+.025,.22,3.2,-.32,-.29,steelBlue);
        }
      }
    } else {
      rect(out,'blue',wall,0,w,.22,4.22,0,i%2===0?brightBlue:blue);
      if(detail && (wall.normal[0]>.55 || wall.normal[1]<-.85)) {
        rect(out,'wall',wall,w*.17,w*.55,.22,3.92,.052,sideWhite);
        rect(out,'glass',wall,w*.56,w*.87,1.31,2.49,.06,glass);
      }
    }
    if(detail) {
      const divider=front?3.4:w*.61;
      rect(out,'blue',wall,divider-.075,divider+.075,4.38,11.86,.069,steelBlue);
      fbox(out,'trim',wall,0,w,4.24,4.32,.01,.12,steelBlue);
    }
  }
  slab(out,'roof',silhouette,12.02,12.42,roof);
  if(!detail)return;
  for(const [name,lo,hi] of [
    ['access',[-4.78,12.42,-7.2],[-2.42,12.91,-5.42]],
    ['duct',[-5.2,12.42,1.2],[-2.45,12.73,1.94]],
    ['return',[.72,12.42,3.35],[2.53,12.86,4.55]],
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

function egress(out, detail) {
  const east = wallFace([8.53,14.47],[16.64,1.05]);
  const west = wallFace([-15.63,-1.12],[-5.83,14.47]);
  if(detail===0){
    beam(out,'trim',east.P(.75,.22,1.2),east.P(7.8,4.16,1.2),1.35,.24,steelBlue);
    beam(out,'trim',west.P(2,.22,1.16),west.P(9,4.16,1.16),1.35,.24,steelBlue);
    return;
  }
  staircase(out,east,1.08,7.82,.21,4.18,.31,1.86,detail);
  staircase(out,west,2.11,9.15,.19,4.18,.34,1.91,detail);
  if(detail>1){
    rect(out,'glass',east,7.57,9.15,4.18,6.28,.025,glass);
    rect(out,'glass',west,8.86,10.42,4.18,6.28,.025,glass);
  }
}

function approachSlab(out, corners) {
  quad4(out, 'base', ...corners, pale);
  for (const [index, point] of corners.entries()) {
    const next = corners[(index + 1) % corners.length];
    const under = ([x, y, z]) => [x, y - .28, z];
    quad4(out, 'base', point, under(point), under(next), next, pale);
  }
}

function entrancePortal(out, detail) {
  const gate=wallFace([-28.93,24.14],[-19.24,24.62]);
  const w=gate.length;
  fbox(out,'blue',gate,0,.91,-.94,4.07,-1.43,.14,darkBlue);
  fbox(out,'blue',gate,w-.91,w,-.94,4.07,-1.43,.14,darkBlue);
  fbox(out,'blue',gate,0,w,3.19,4.23,-1.46,.17,darkBlue);
  fbox(out,'wall',gate,-.08,w+.08,3.43,4.34,-1.63,.20,capWhite);
  const paving = [gate.P(.12,-.07,6.05),gate.P(w-.12,-.07,6.05),gate.P(w-.12,-.055,-1.40),gate.P(.12,-.055,-1.40)];
  approachSlab(out, paving);
  if(detail){
    fbox(out,'base',gate,.98,w-.89,-.73,-.34,-1.42,.96,pale);
    for(const u of [2.28,5.31,8.22])fbox(out,'trim',gate,u-.045,u+.045,-.32,2.11,-1.48,-1.37,steelBlue);
  }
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
  abox(out,'base',[-7.4,-.69,14.14],[9.8,.21,17.08],pale);
  abox(out,'base',[-2.55,-.62,17.05],[4.23,.08,17.72],pale);
  abox(out,'base',[-2.55,-.62,17.72],[4.23,-.045,18.23],pale);
  approachSlab(out, [[-2.55,.105,21.31],[4.23,.105,21.31],[4.23,.21,17.86],[-2.55,.21,17.86]]);
  elevations(out,detail);
  egress(out,detail);
  ticketAnnex(out,detail);
  entrancePortal(out,detail);
}

export const buildModel = outward(out => arena(out,2));
export const buildDistrict = outward(out => arena(out,1));
export const buildSkyline = outward(out => arena(out,0));
