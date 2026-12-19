/** Chaktomuk's eight radial gables, public veranda and Khmer-inspired spire. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { apex, approach, floor, outline, rim, streetEdges } from './site-outline.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'clay_fired', roughness: 0.83 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.88 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  brass: { slot: 'trim', graph: 'metal_painted', metallic: 0.34, roughness: 0.64 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.43 },
};
const gold = rgb('c28d43');
const roofAccent = rgb('9d6237');
const roofLight = rgb('d3a55e');
const trim = rgb('ddd2b2');
const pale = rgb('eee2bd');
const shade = rgb('b8a98f');
const concrete = rgb('ccbba3');
const brick = rgb('9d5e48');
const darkBrick = rgb('805044');
const darkStone = rgb('958774');
const dark = rgb('62584d');
const glazing = rgb('546468');
const reflected = rgb('788788');
const spireTop = 28.293;
const deckY = floor + 2.68;
const eaveY = floor + 10.37;
const frontRidge = 14.86;
const rearRidge = 13.03;
const q = ([x, z], y) => [x, y, z];
const mix = (a,b,t) => a.map((n,i) => n+(b[i]-n)*t);
const cross = ([x,z],[X,Z]) => x*Z-z*X;
const subtract = (a,b) => a.map((n,i) => n-b[i]);
const approachDatum = -1.7;
const angleAt = ([x,z]) => Math.atan2(x-apex[0],z-apex[1]);
const angleMin = angleAt(streetEdges[0]);
const angleMax = angleAt(streetEdges.at(-1));
const bays = 8;
const angleStep = (angleMax-angleMin)/bays;

function edgeAt(angle) {
  const direction = [Math.sin(angle),Math.cos(angle)];
  for(let i=1;i<streetEdges.length;i++) {
    const a=streetEdges[i-1],b=streetEdges[i];
    const delta=subtract(b,a),along=subtract(a,apex);
    const div=cross(direction,delta);
    if(Math.abs(div)<1e-7) continue;
    const t=cross(along,delta)/div,k=cross(along,direction)/div;
    if(k>=-.000001&&k<=1.000001&&t>0) return [apex[0]+direction[0]*t,apex[1]+direction[1]*t];
  }
  throw new Error('Roof ray does not hit the retained street façade');
}

function sector(i) {
  const left=angleMin+i*angleStep;
  return [edgeAt(left),edgeAt(left+.5*angleStep),edgeAt(left+angleStep)];
}

function deck(out) {
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    const A=[a[0],floor,a[2]],B=[b[0],floor,b[2]];
    quad4(out,'foundation',a,A,B,b,darkStone);
  }
  const centre=[2,0];
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    tri(out,'concrete',q(centre,floor),q(b,floor),q(a,floor),concrete);
  }
}

function approachStairs(out,tier) {
  const {left,right,near,far,steps,bottom}=approach;
  const stride=tier===0?steps:1;
  for(let i=0;i<steps;i+=stride) {
    const end=Math.min(steps,i+stride);
    const y=floor+(approachDatum-floor)*(end/steps);
    const a=near+(far-near)*i/steps,b=near+(far-near)*end/steps;
    box(out,'concrete',[left,Math.min(...bottom.slice(i,end)),a],[right,y,b],concrete);
  }
}

function strip(out,slot,a,b,bottom,top,color,front=true) {
  const A=q(a,bottom),B=q(b,bottom),C=q(b,top),D=q(a,top);
  if(front)quad4(out,slot,A,B,C,D,color);
  else quad4(out,slot,A,D,C,B,color);
}

function frontBand(out,start,end,low,high,color) {
  strip(out,'trim',start,end,low,high,color);
}

function sectionFrame(out,tier,i) {
  const [left,mid,right]=sector(i);
  const a=mix(apex,left,.95),b=mix(apex,right,.95),m=mix(apex,mid,.95);
  const near=mix(apex,left,.82),far=mix(apex,right,.82);
  tri(out,'concrete',q(apex,deckY-.16),q(b,deckY-.16),q(a,deckY-.16),concrete);
  tri(out,'concrete',q(apex,deckY),q(a,deckY),q(b,deckY),shade);
  frontBand(out,a,b,deckY-.22,deckY+.05,trim);
  frontBand(out,a,b,deckY+1.12,deckY+1.26,pale);
  frontBand(out,a,b,eaveY-.21,eaveY+.03,pale);
  const low=deckY+.06,high=eaveY-.26;
  const postWidth=tier===0?.56:.36;
  if(i===0)beam(out,'concrete',q(a,floor),q(a,high),postWidth,postWidth,trim);
  beam(out,'concrete',q(b,floor),q(b,high),postWidth,postWidth,trim);
  beam(out,'concrete',q(a,high),q(m,low),tier===0?.43:.34,.4,trim);
  beam(out,'concrete',q(m,low),q(b,high),tier===0?.43:.34,.4,trim);
  strip(out,'glass',near,far,floor+.19,deckY-.26,i%2?glazing:reflected);
  strip(out,'concrete',near,far,deckY-.26,deckY-.1,trim);
  const backA=mix(apex,left,.74),backB=mix(apex,right,.74);
  strip(out,'concrete',backA,backB,deckY,eaveY-.3,i%2?darkBrick:brick);
  if(tier===0)return;
  const subdivision=tier===3?8:tier===2?6:3;
  for(let j=0;j<subdivision;j++) {
    const start=mix(a,b,j/subdivision),finish=mix(a,b,(j+1)/subdivision);
    const startLow=j%2===0;
    beam(out,'trim',q(start,deckY+(startLow?.1:1.12)),q(finish,deckY+(startLow?1.12:.1)),.115,.1,trim);
    const midline=mix(near,far,j/subdivision);
    if(j>0)beam(out,'trim',q(midline,floor+.19),q(midline,deckY-.16),.16,.16,shade);
  }
  if(tier>=2) {
    for(let j=1;j<=4;j++) {
      const gl=mix(backA,backB,(j-.66)/5),gr=mix(backA,backB,(j-.04)/5);
      strip(out,'glass',gl.map((v,k)=>v+(mid[k]-apex[k])*.002),gr.map((v,k)=>v+(mid[k]-apex[k])*.002),deckY+1.55,deckY+5.6,glazing);
    }
  }
}

function panel(out,a,b,c,d,color) {
  tri(out,'roof',a,b,c,color);
  tri(out,'roof',a,c,d,color);
  const underside = ([x, y, z]) => [x, y - .12, z];
  const [A,B,C,D] = [a,b,c,d].map(underside);
  tri(out,'concrete',A,C,B,shade);
  tri(out,'concrete',A,D,C,shade);
}

function pitchedRoofs(out,tier) {
  for(let i=0;i<bays;i++) {
    const [a,m,b]=sector(i);
    const inner=point=>mix(apex,point,.127),outer=point=>mix(apex,point,.985);
    const leftIn=q(inner(a),eaveY+1.95),rightIn=q(inner(b),eaveY+1.95);
    const leftOut=q(outer(a),eaveY),rightOut=q(outer(b),eaveY);
    const centreIn=q(inner(m),rearRidge),centreOut=q(outer(m),frontRidge);
    panel(out,leftIn,leftOut,centreOut,centreIn,i%2?roofAccent:gold);
    panel(out,centreIn,centreOut,rightOut,rightIn,i%2?gold:roofLight);
    tri(out,'concrete',leftOut,rightOut,centreOut,brick);
    tri(out,'concrete',rightIn,leftIn,centreIn,shade);
    if(tier===0)continue;
    for(const end of [leftOut,rightOut])beam(out,'trim',end,centreOut,tier===1?.23:.27,.19,pale);
    beam(out,'brass',centreIn,centreOut,.222,.16,roofLight);
    beam(out,'trim',leftOut,rightOut,.15,.16,trim);
    if(tier>=2) {
      const [a,b,peak]=[leftOut,rightOut,centreOut];
      for(const step of [1/4,2/4,3/4]) {
        const l=mix(a,peak,step),r=mix(b,peak,step);
        l[2]+=.09;r[2]+=.09;
        beam(out,'trim',l,r,.086,.107,trim);
      }
      const panels=tier===3?8:4;
      for(let j=1;j<panels;j++){
        const t=j/panels;
        for(const [start,end] of [[leftIn,leftOut],[rightIn,rightOut]]){
          const near=mix(start,centreIn,t),far=mix(end,centreOut,t);
          near[1]+=.016;far[1]+=.016;
          beam(out,'brass',near,far,.054,.054,i%2?roofAccent:gold);
        }
      }
      if(tier===3) {
        for(let j=1;j<=5;j++){
          const start=mix(leftOut,rightOut,j/6),end=mix(centreOut,start,.2);
          start[2]+=.11;end[2]+=.11;
          beam(out,'trim',start,end,.053,.07,pale);
        }
      }
    }
  }
}

function rearFaçade(out,tier) {
  const walls=[[outline[1],outline[2]],[outline[2],outline[3]]];
  for(const [start,end] of walls){
    const a=mix([2,-5],start,.965),b=mix([2,-5],end,.965);
    strip(out,'concrete',a,b,floor,deckY,concrete,false);
    strip(out,'glass',a,b,deckY,eaveY+1.95,glazing,false);
    const intervals=tier===0?3:tier===1?6:12;
    for(let i=0;i<intervals;i++) {
      const p=mix(a,b,i/intervals),q1=mix(a,b,(i+1)/intervals);
      beam(out,'trim',q(p,deckY),q(p,eaveY+1.95),.27,.26,trim);
      if(i%2===0)beam(out,'trim',q(p,eaveY+1.95),q(q1,deckY+.14),.26,.27,trim);
      else beam(out,'trim',q(p,deckY+.14),q(q1,eaveY+1.95),.26,.27,trim);
      if(tier>=2){
        const u=mix(p,q1,.12),v=mix(p,q1,.88);
        const outward=[(b[1]-a[1])*.012,-(b[0]-a[0])*.012];
        strip(out,'glass',u.map((n,i)=>n+outward[i]),v.map((n,i)=>n+outward[i]),floor+.55,deckY-.36,reflected,false);
      }
    }
    if(tier){
      const count=tier===1?2:4;
      for(let i=1;i<=count;i++) {
        const y=deckY+(eaveY+1.95-deckY)*(i/(count+1));
        beam(out,'trim',q(a,y),q(b,y),.15,.16,trim);
      }
    }
    beam(out,'trim',q(a,deckY),q(b,deckY),.37,.28,pale);
    beam(out,'trim',q(a,eaveY+1.9),q(b,eaveY+1.9),.28,.28,pale);
  }
}

function profiles(out,levels,sides,center,slot,tint) {
  const [x,z]=center;
  const points=([y,r])=>Array.from({length:sides},(_,i)=>{
    const a=i*2*Math.PI/sides+Math.PI/4;
    return [x+r*Math.cos(a),y,z+r*Math.sin(a)];
  });
  for(let i=1;i<levels.length;i++) {
    const a=points(levels[i-1]),b=points(levels[i]);
    for(let j=0;j<sides;j++) {
      const k=(j+1)%sides;
      if(levels[i][1]===0)tri(out,slot,a[j],b[j],a[k],tint);
      else quad4(out,slot,a[j],b[j],b[k],a[k],tint);
    }
  }
  const top=points(levels.at(-1)),y=levels.at(-1)[0];
  if(levels.at(-1)[1]>0)for(let i=0;i<top.length;i++)
    tri(out,slot,[x,y,z],top[(i+1)%top.length],top[i],tint);
}

function meetingSpire(out,tier) {
  const center=[apex[0],-14.95];
  const sides=tier>=2?8:4;
  profiles(out,[[11.17,4.1],[13.43,4.1],[14.56,3.3],[15.18,2.54]],sides,center,'concrete',trim);
  profiles(out,[[14.45,3.35],[15.38,3.8],[17.55,2.38],[18.16,2.08]],sides,center,'roof',gold);
  profiles(out,[[17.75,2.08],[18.72,2.75],[20.10,1.6],[20.57,1.42]],sides,center,'roof',gold);
  profiles(out,[[20.33,1.42],[20.9,1.86],[22.31,.91],[22.62,.64]],sides,center,'roof',roofLight);
  profiles(out,[[22.51,.77],[23.01,.95],[24.4,.47],[28.293,0]],sides,center,'brass',gold);
  if(tier===0)return;
  for(const [y,width] of [[13.4,4.18],[15.36,3.82],[18.72,2.76],[20.9,1.87],[23.01,1.01]]) {
    profiles(out,[[y-.145,width-.08],[y-.08,width],[y+.05,width],[y+.10,width-.06]],sides,center,'trim',pale);
  }
  if(tier>=2)for(const [dx,dz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
    const local=[center[0]+dx*2.3,center[1]+dz*2.3];
    profiles(out,[[15.0,.42],[16.48,.39],[17.79,.21],[18.51,.12],[19.12,0]],4,local,'brass',roofAccent);
    beam(out,'brass',[local[0],16.58,local[1]],[center[0]+dx*2.69,18.84,center[1]+dz*2.69],.14,.15,roofLight);
  }
}

function build(out,tier){
  deck(out);
  approachStairs(out,tier);
  for(let bay=0;bay<bays;bay++)sectionFrame(out,tier,bay);
  pitchedRoofs(out,tier);
  rearFaçade(out,tier);
  meetingSpire(out,tier);
}

export const buildSkyline = outward(function buildSkyline(out){build(out,0);}, { grade: -9, maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out){build(out,1);}, { grade: -9 });
export const buildStreet = outward(function buildStreet(out){build(out,2);}, { grade: -9 });
export const buildMaster = outward(function buildMaster(out){build(out,3);}, { grade: -9 });
