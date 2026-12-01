/** Circular parliamentary seat and terracotta dome in Praia do Bispo. */
import {
  beamPath, loft, normalFor, radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  outer: {slot:'wall',graph:'concrete_plain',metallic:0,roughness:0.82},
  edge: {slot:'trim',graph:'stone_marble',metallic:0,roughness:0.64},
  roof: {slot:'roof',graph:'metal_painted',metallic:0.19,roughness:0.75},
  glass: {slot:'window',localRef:'palette:#ffffff',metallic:0.21,roughness:0.42},
  base: {slot:'foundation',graph:'stone_granite',metallic:0,roughness:0.86},
};
const terracotta=rgb('a05a48');
const clay=rgb('ac6655');
const copper=rgb('914d42');
const shade=rgb('605f5b');
const cream=rgb('ded0b7');
const step=rgb('a9a496');
const gray=rgb('898a80');
const pane=rgb('656a6d');

function sheet(out,slot,points,tint){
  quad(out,slot,points,normalFor(...points.slice(0,3)),tint);
}
function mass(out,slot,center,levels,vertices,tint){
  loft(out,slot,levels.map(([y,r])=>radialRing(y,r,r,vertices,center)),tint);
}
function wing(out,level,sign){
  const n=level.wings;
  const turn=(i)=>sign<0?-2.48+(2.48-0.41)*(i/n):0.41+(2.48-0.41)*(i/n);
  const f=(i,r,y)=>[r*Math.sin(turn(i)),y,r*Math.cos(turn(i))];
  for(let i=0;i<n;i++){
    const j=i+1;
    for(const [low,high,slot,tint] of [
      [0,1.24,'base',step],[1.24,5.18,'outer',clay],[5.18,5.67,'edge',cream],
      [5.67,14.82,'outer',terracotta],[14.82,15.4,'edge',cream],
      [15.4,21.72,'outer',clay],[21.72,22.78,'edge',cream],[22.78,23.22,'roof',gray],
    ]){
      sheet(out,slot,[f(i,61,low),f(j,61,low),f(j,61,high),f(i,61,high)],tint);
    }
    sheet(out,'outer',[f(j,34.3,0),f(i,34.3,0),f(i,34.3,23.22),f(j,34.3,23.22)],clay);
    sheet(out,'roof',[f(i,61,23.22),f(j,61,23.22),f(j,34.3,23.22),f(i,34.3,23.22)],gray);
    if(i===0)sheet(out,'outer',[f(i,34.3,0),f(i,61,0),f(i,61,23.22),f(i,34.3,23.22)],clay);
    if(j===n)sheet(out,'outer',[f(j,61,0),f(j,34.3,0),f(j,34.3,23.22),f(j,61,23.22)],clay);
  }
  if(!level.windows)return;
  for(let i=0;i<level.windows;i++){
    const t=n*(i+0.5)/level.windows;
    const spacing=n/level.windows;
    const a=t-spacing*0.34;
    const b=t+spacing*0.34;
    const chordDepth=61.16;
    for(const [low, high] of [[7.12,13.72],[16.4,20.7]]) {
      sheet(out,'glass',[f(a,chordDepth,low),f(b,chordDepth,low),f(b,chordDepth,high),f(a,chordDepth,high)],pane);
      if(level.wings>14){
        const c=t-spacing*0.26;
        const pt=[f(c,61.22,low),f(c,61.22,high),f(b,61.22,high)];
        beamPath(out,'edge',pt,0.11,0.12,cream);
      }
    }
  }
}
function dome(out,level){
  const rise=22.8;
  const base=26.2;
  const levels=[];
  for(let j=0;j<level.domeRows;j++){
    const p=j/level.domeRows*Math.PI/2;
    levels.push([base+rise*Math.sin(p),21*Math.cos(p)]);
  }
  levels.push([49,0.96]);
  mass(out,'roof',[0,-1.7],levels,level.domeSides,copper);
  mass(out,'edge',[0,-1.7],[[25.66,21.34],[26.24,21.33]],level.domeSides,cream);
  mass(out,'outer',[0,-1.7],[[48.82,2.83],[51.82,2.83]],level.lantern,terracotta);
  mass(out,'edge',[0,-1.7],[[51.78,3.06],[52.37,3.06],[53.3,0.72]],level.lantern,cream);
  if(!level.ribs)return;
  for(let i=0;i<level.ribs;i++){
    const a=i/level.ribs*Math.PI*2;
    const path=levels.map(([y,r])=>[(r+0.035)*Math.cos(a),y+0.025,-1.7+(r+0.035)*Math.sin(a)]);
    beamPath(out,'edge',path,0.31,0.18,cream);
  }
}

function windows(out,detail){
  const dark=[-16.45,16.45];
  for(const x of [-17.1,17.1]) box(out,'outer',[x-0.78,0,27.2],[x+0.78,21.43,37.49],clay);
  box(out,'glass',[dark[0],3.1,37.39],[dark[1],20.52,37.54],pane);
  box(out,'outer',[-17.5,19.88,36.7],[17.5,21.42,49.14],clay);
  box(out,'edge',[-19.8,21.3,36.56],[19.8,22.82,50.7],cream);
  for(let k=0;k<7;k++){
    const x=-15.9+31.8*k/6;
    box(out,'edge',[x-0.48,3.05,46.69],[x+0.48,21.43,47.92],cream);
    if(detail.windows>0){
      box(out,'edge',[x-0.67,20.95,46.53],[x+0.67,21.65,48.09],cream);
      box(out,'edge',[x-0.73,3.0,46.54],[x+0.73,3.47,48.07],cream);
    }
  }
  for(let i=0;i<detail.stairs;i++){
    const y=3.07*(i+1)/detail.stairs;
    box(out,'base',[-17.56,0.043,36.5],[17.56,y,55.3-6.45*i/detail.stairs],i%2?step:cream);
  }
  if(detail.windows===0)return;
  for(let i=0;i<5;i++){
    const x=-13+6.5*i;
    const z=37.58;
    const a=1.32;
    const y=16.95;
    const arch=Array.from({length:9},(_,j)=>{
      const theta=Math.PI-j*Math.PI/8;
      return[x+a*Math.cos(theta),y+a*Math.sin(theta),z];
    });
    out.addConvexPolygon('glass','palette:#ffffff',[[x-a,11.7,z],[x+a,11.7,z],...[...arch].reverse()],[0,0,1],([x,y])=>[x,y],shade);
    beamPath(out,'edge',[[x-a,11.7,z],...arch,[x+a,11.7,z]],0.18,0.2,cream);
  }
}
function build(out,level){
  mass(out,'base',[0,-1.7],[[0,36.8],[0.89,36.8],[1.05,35.2]],level.drum,step);
  mass(out,'outer',[0,-1.7],[[1.04,34.0],[23.1,34.0],[24.04,31.95]],level.drum,terracotta);
  mass(out,'edge',[0,-1.7],[[23.52,32.1],[24.24,32.1]],level.drum,cream);
  mass(out,'outer',[0,-1.7],[[23.92,23.4],[26.1,22.9]],level.drum,clay);
  for(const sign of [-1,1]) {
    const x = sign*21.4;
    box(out,'outer',[x-6.7,0,25.7],[x+6.7,18.12,45.7],clay);
    box(out,'edge',[x-7,17.7,25.6],[x+7,18.38,45.9],cream);
  }
  wing(out,level,-1);
  wing(out,level,1);
  windows(out,level);
  dome(out,level);
}

export const buildSkyline=(out)=>build(out,{wings:5,windows:0,drum:12,domeSides:12,domeRows:4,ribs:0,lantern:6,stairs:2});
export const buildDistrict=(out)=>build(out,{wings:10,windows:10,drum:20,domeSides:20,domeRows:7,ribs:8,lantern:8,stairs:5});
export const buildStreet=(out)=>build(out,{wings:16,windows:16,drum:28,domeSides:28,domeRows:9,ribs:12,lantern:12,stairs:8});
export const buildCloseup=(out)=>build(out,{wings:24,windows:24,drum:40,domeSides:40,domeRows:12,ribs:16,lantern:16,stairs:12});
