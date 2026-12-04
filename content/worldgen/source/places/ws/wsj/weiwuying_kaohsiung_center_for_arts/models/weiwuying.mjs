/** Weiwuying's continuous steel canopy, the open Banyan Plaza and its south theater. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { axes, coreGround, floor, northApproach, southApproach, theatre } from './site-outline.mjs';

export const surfaces = {
  canopy: { slot: 'roof', graph: 'metal_standing_seam', metallic: 0.22, roughness: 0.74 },
  soffit: { slot: 'trim', graph: 'metal_painted', metallic: 0.15, roughness: 0.84 },
  hull: { slot: 'wall', graph: 'metal_painted', metallic: 0.19, roughness: 0.8 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  footing: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_stainless', metallic: 0.36, roughness: 0.6 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.38 },
};
const silver=rgb('c5c5be');
const white=rgb('d1d0c8');
const pale=rgb('dddcd3');
const undersides=rgb('b1afa4');
const shadows=rgb('8a8981');
const edge=rgb('a2a39a');
const slabs=rgb('bdb3a0');
const warm=rgb('aea392');
const foot=rgb('80796e');
const glass=rgb('657779');
const glassLight=rgb('819193');

const maxHeight=37.42;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const interval=(size,step)=>[...Array.from({length:Math.ceil(size/step)},(_,i)=>i*step),size];

function southEdge(x) {
  const g=(x-theatre.cx)/theatre.rx;
  const active=Math.sin(.92);
  const nearest=Math.min(active,Math.abs(g));
  const rear=theatre.cz-theatre.rz*Math.sqrt(1-nearest*nearest)-3.8;
  const fade=Math.max(0,1-Math.max(0,Math.abs(g)-active)*theatre.rx/13);
  return axes.south+(rear-axes.south)*fade*fade;
}
function envelope(u,v) {
  const x=(axes.left+(axes.right-axes.left)*.5*(u+1))*(1-.07*Math.pow(Math.abs(v),8));
  const k=1-.065*Math.pow(Math.abs(u),8);
  const z=v<0?(1.5+75.5*v)*k:(1.5+(southEdge(x)-1.5)*v)*k;
  return [x,z];
}
function leanTo(x,z) {
  let u=x/107,v=(z-1.5)/75.5;
  for(let k=0;k<6;k++){
    u=x/(107*(1-.07*Math.pow(Math.min(1,Math.abs(v)),8)));
    const z1=z/(1-.065*Math.pow(Math.min(1,Math.abs(u)),8));
    v=(z1-1.5)/(z1<1.5?75.5:southEdge(x)-1.5);
  }
  return [u,v];
}
function gauss(u,v,x,z,rx,rz) {
  const p=(u-x)/rx,q=(v-z)/rz;
  return Math.exp(-(p*p+q*q));
}
function roofHeight(u,v) {
  const h=18.1
    +22.1*gauss(u,v,-.55,-.39,.42,.44)
    +15.6*gauss(u,v,.56,-.48,.3,.45)
    +8.6*gauss(u,v,-.55,.38,.44,.46)
    +7.9*gauss(u,v,.35,.3,.43,.45)
    -16.1*gauss(u,v,.41,.99,.205,.35)
    -13.12*gauss(u,v,-.79,.95,.23,.3)
    -5.9*gauss(u,v,.99,.18,.22,.56)
    -4.3*gauss(u,v,-.94,-.12,.23,.53);
  const [x]=envelope(u,v);
  const land=theatre.stage+4.25;
  const floor=southEdge(x)<axes.south-7.4&&v>.85?land:5.25;
  return Math.min(maxHeight,Math.max(floor,h));
}
function roofPoint(u,v,offset=0){
  const [x,z]=envelope(u,v);
  return [x,roofHeight(u,v)+offset,z];
}
function face(out,slot,a,b,c,d,tone){
  tri(out,slot,a,b,c,tone);
  tri(out,slot,a,c,d,tone);
}

function canopy(out,tier){
  const layers=[[12,9],[18,14],[26,22],[36,28]];
  const [nx,nz]=layers[tier];
  const above=[],below=[];
  for(let j=0;j<=nz;j++){
    const upper=[],lower=[];
    for(let i=0;i<=nx;i++){
      const u=-1+i*2/nx,v=-1+j*2/nz;
      upper.push(roofPoint(u,v));
      lower.push(roofPoint(u,v,-.48));
    }
    above.push(upper);
    below.push(lower);
  }
  for(let j=1;j<=nz;j++)for(let i=1;i<=nx;i++){
    const a=above[j-1][i-1],b=above[j-1][i],c=above[j][i],d=above[j][i-1];
    face(out,'canopy',a,d,c,b,j<nz*.18?silver:white);
    const A=below[j-1][i-1],B=below[j-1][i],C=below[j][i],D=below[j][i-1];
    face(out,'soffit',A,B,C,D,undersides);
  }
  const boundary=(r)=>[...r[0],...r.slice(1).map(row=>row.at(-1)),...r.at(-1).slice(0,-1).reverse(),...r.slice(1,-1).reverse().map(row=>row[0])];
  const a=boundary(above),b=boundary(below);
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;
    face(out,'metal',b[i],a[i],a[j],b[j],edge);
  }
  if(tier<2)return;
  const seams=tier===2?9:17;
  const segments=tier===2?12:19;
  for(let i=1;i<seams;i++){
    const u=-1+i*2/seams;
    for(let j=0;j<segments;j++){
      const v=-.995+j*1.99/segments;
      const a=roofPoint(u,v,.014),b=roofPoint(u,v+1.99/segments,.014);
      a[1]=Math.min(a[1],maxHeight-.076);
      b[1]=Math.min(b[1],maxHeight-.076);
      beam(out,'canopy',a,b,.12,.107,silver);
    }
  }
}

function plaza(out,tier){
  const grid=interval(floor.length-1,tier===0?8:tier===1?5:tier===2?3:2);
  const sections=interval(floor[0].length-1,tier===0?8:tier===1?5:tier===2?3:2);
  for(let j=1;j<grid.length;j++)for(let i=1;i<sections.length;i++){
    const a=floor[grid[j-1]][sections[i-1]].slice(0,3),b=floor[grid[j-1]][sections[i]].slice(0,3);
    const c=floor[grid[j]][sections[i]].slice(0,3),d=floor[grid[j]][sections[i-1]].slice(0,3);
    const below=[floor[grid[j-1]][sections[i-1]],floor[grid[j-1]][sections[i]],
      floor[grid[j]][sections[i]],floor[grid[j]][sections[i-1]]];
    if(below.some(([x,,,grade])=>x>51&&grade< -5.5))continue;
    face(out,'stone',a,d,c,b,slabs);
  }
  for(const controls of [northApproach,southApproach]){
    const row=controls.rows;
    for(let i=1;i<row.length;i++){
      for(let j=1;j<row[i].length;j++){
        const a=row[i-1][j-1].slice(0,3),b=row[i-1][j].slice(0,3);
        const c=row[i][j].slice(0,3),d=row[i][j-1].slice(0,3);
        face(out,'stone',a,d,c,b,slabs);
      }
      for(const j of [0,2]){
        const [x,y,z,Y]=row[i-1][j],[X,h,Z,H]=row[i][j];
        if(j===0)face(out,'footing',[x,Y,z],[X,H,Z],[X,h,Z],[x,y,z],foot);
        else face(out,'footing',[X,H,Z],[x,Y,z],[x,y,z],[X,h,Z],foot);
      }
    }
  }
  if(tier<1)return;
  for(const j of [7,10,13]){
    for(const i of [17,19,21]){
      const [x,y,z,level]=floor[j][i];
      if(y-level>1.4&&level>=-5.5)
        box(out,'footing',[x-.82,level-.72,z-.82],[x+.82,y-.065,z+.82],foot);
    }
  }
}

function found(pad){
  return pad[2]-.91;
}

function shellBlock(out,core,tier){
  const steps=tier===0?8:tier===1?12:tier===2?24:48;
  const pads=core.pads.filter((_,i)=>i%(48/steps)===0);
  const bands=tier===0?[.03,.47,1]:tier===1?[.025,.215,.58,.86,1]:[.016,.15,.32,.53,.72,.88,1];
  const base=pads.map(([x,z,h])=>[x,h-.12,z]);
  const caps=([X,Z,h],f)=>{
    const waist=1-.12*Math.sin(Math.PI*f)+.105*f*f;
    const x=core.x+(X-core.x)*waist,z=core.z+(Z-core.z)*waist;
    const [u,v]=leanTo(x,z);
    const y=h-.12+(roofHeight(u,v)-.42-h+.12)*f;
    return [x,y,z];
  };
  for(let i=0;i<pads.length;i++){
    const j=(i+1)%pads.length;
    const a=pads[i],b=pads[j],c=base[i],d=base[j];
    face(out,'footing',[a[0],found(a),a[1]],c,d,[b[0],found(b),b[1]],foot);
    for(let k=1;k<bands.length;k++){
      const low=bands[k-1],high=bands[k];
      const tint=k===1?silver:white;
      face(out,'hull',caps(a,low),caps(a,high),caps(b,high),caps(b,low),tint);
    }
  }
  if(tier<1)return;
  const sector=core.name==='opera'?4:core.name==='concert'?2:core.name==='playhouse'?9:core.name==='recital'?7:3;
  const centerIndex=sector*4;
  const limit=core.name.endsWith('services')?3:5;
  const count=tier===1?2:1;
  const skinPoint=(pad,level)=>{
    const p=caps(pad,level);
    const d=Math.hypot(p[0]-core.x,p[2]-core.z);
    p[0]+=.095*(p[0]-core.x)/d;
    p[2]+=.095*(p[2]-core.z)/d;
    return p;
  };
  for(let i=-limit;i<limit;i+=count){
    const a=core.pads[(centerIndex+i+48)%48],b=core.pads[(centerIndex+Math.min(limit,i+count)+48)%48];
    const p=skinPoint(a,.019),P=skinPoint(a,.151),q=skinPoint(b,.019),Q=skinPoint(b,.151);
    face(out,'glazing',p,P,Q,q,i%5===0?glassLight:glass);
    if(tier>=2)beam(out,'metal',p,P,.11,.095,edge);
  }

}

function outdoorTheater(out,tier){
  const rows=tier===0?3:tier===1?7:tier===2?10:15;
  const panels=interval(theatre.seating.length-1,tier===0?6:tier===1?3:1);
  const stage=theatre.stage;
  const seat=(data,step)=>{
    const [[ax,az],[bx,bz],a,b]=data;
    const m=step/rows;
    return [bx+(ax-bx)*m,Math.max(stage+.07+4.12*m,b+(a-b)*m+.17),bz+(az-bz)*m];
  };
  for(let i=1;i<=rows;i++){
    const colour=i%4===0?warm:slabs;
    for(let j=1;j<panels.length;j++){
      const left=theatre.seating[panels[j-1]],right=theatre.seating[panels[j]];
      const a=seat(left,i-1),b=seat(right,i-1),c=seat(right,i),d=seat(left,i);
      const lowA=[a[0],a[1],a[2]],lowB=[b[0],b[1],b[2]];
      const highA=[a[0],d[1],a[2]],highB=[b[0],c[1],b[2]];
      face(out,'stone',highA,highB,c,d,colour);
      face(out,'footing',lowA,lowB,highB,highA,shadows);
    }
  }
  for(const j of [0,theatre.seating.length-1]) {
    const edge=theatre.seating[j];
    for(let i=1;i<=rows;i++){
      const a=seat(edge,i-1),b=seat(edge,i);
      const lowA=[a[0],edge[3]+(edge[2]-edge[3])*(i-1)/rows-.65,a[2]];
      const lowB=[b[0],edge[3]+(edge[2]-edge[3])*i/rows-.65,b[2]];
      const highA=[a[0],b[1],a[2]];
      if(j===0)face(out,'footing',lowA,highA,b,lowB,foot);
      else face(out,'footing',lowB,b,highA,lowA,foot);
    }
  }
  const cap=[theatre.cx,stage,theatre.cz];
  for(let i=1;i<panels.length;i++){
    const previous=theatre.seating[panels[i-1]][1];
    const next=theatre.seating[panels[i]][1];
    tri(out,'stone',cap,[next[0],stage,next[1]],[previous[0],stage,previous[1]],slabs);
  }
}

function build(out,tier){
  canopy(out,tier);
  plaza(out,tier);
  for(const core of coreGround)shellBlock(out,core,tier);
  outdoorTheater(out,tier);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}
