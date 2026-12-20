/** Four concrete roofs and exterior public approaches of the 1964 Indoor Stadium. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { base, buttresses, caps, coreRing, deck, mainStair, platformHeight, ramps } from './site-outline.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.92 },
  precast: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87 },
  apron: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_stainless', metallic: 0.32, roughness: 0.57 },
  eave: { slot: 'trim', graph: 'metal_bronze_cast', metallic: 0.3, roughness: 0.71 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.48 },
};
const roof = rgb('9b9a91');
const warmerRoof = rgb('a5a297');
const bone = rgb('bdb6a7');
const chalk = rgb('c7bfad');
const warm = rgb('a5967f');
const concrete = rgb('a49b8b');
const dark = rgb('726c63');
const footing = rgb('756e62');
const shadow = rgb('5d6158');
const gold = rgb('a58a50');
const greyMetal = rgb('909593');
const windowGrey = rgb('526368');
const greyBlue = rgb('6d7a79');

const q=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const roofEave=21.23;
const umbrellaCentre=20.32;

function walls(out,slot,lower,upper,tone) {
  for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length;
    quad4(out,slot,lower[i],upper[i],upper[j],lower[j],tone);
  }
}

function floorTriangles(out,plate,y,color,up){
  for(let i=0;i<plate.indices.length;i+=3){
    const [a,b,c]=plate.indices.slice(i,i+3).map(j=>q(plate.points[j],y));
    if(up)tri(out,'apron',a,c,b,color);
    else tri(out,'wall',a,b,c,color);
  }
}

function publicPlatform(out,tier){
  const activeBase=tier===0?base.filter((_,i)=>i%3===0):base;
  const activeCaps=tier===0?caps.filter((_,i)=>i%3===0):caps;
  walls(out,'footing',activeBase,activeCaps,footing);
  const outer=coreRing.map(p=>q(p,platformHeight-.26));
  const ground=activeCaps.map(([x,y,z])=>[x,y,z]);
  walls(out,'wall',ground,ground.map(([x,,z])=>[x,platformHeight-.27,z]),warm);
  for(const plate of deck){
    floorTriangles(out,plate,platformHeight,concrete,true);
    floorTriangles(out,plate,platformHeight-.37,dark,false);
    walls(out,'precast',plate.points.map(p=>q(p,platformHeight-.37)),plate.points.map(p=>q(p,platformHeight)),bone);
  }
  if(tier===0)return;
  for(let i=0;i<outer.length;i++){
    const j=(i+1)%outer.length;
    beam(out,'precast',outer[i],outer[j],.34,.32,bone);
  }
}

function stairAndRamps(out,tier){
  const {top,steps,base,toe}=mainStair;
  const chunks=tier===0?6:tier===1?3:tier===2?2:1;
  const lanes=tier===0?[0,4]:[0,1,2,3,4];
  for(let i=0;i<steps;i+=chunks){
    const end=Math.min(steps,i+chunks),a=base[i],b=base[end];
    for(let k=1;k<lanes.length;k++){
      const left=lanes[k-1],right=lanes[k];
      const [x,x1]=[toe[left][0],toe[right][0]];
      const back=top+(toe[left][1]-top)*(i/steps),back1=top+(toe[right][1]-top)*(i/steps);
      const y=top+(toe[left][1]-top)*(end/steps),y1=top+(toe[right][1]-top)*(end/steps);
      quad4(out,'apron',[x,y,b.z],[x1,y1,b.z],[x1,y1,a.z],[x,y,a.z],chalk);
      quad4(out,'precast',[x,y,a.z],[x1,y1,a.z],[x1,back1,a.z],[x,back,a.z],concrete);
    }
    quad4(out,'footing',[toe[0][0],a.y[0],a.z],[toe[0][0],b.y[0],b.z],[toe[0][0],top+(toe[0][1]-top)*end/steps,b.z],[toe[0][0],top+(toe[0][1]-top)*end/steps,a.z],dark);
    quad4(out,'footing',[toe[4][0],b.y[4],b.z],[toe[4][0],a.y[4],a.z],[toe[4][0],top+(toe[4][1]-top)*end/steps,a.z],[toe[4][0],top+(toe[4][1]-top)*end/steps,b.z],dark);
  }
  const bottom=base.at(-1);
  for(let j=1;j<toe.length;j++){
    const [x,y]=toe[j-1],[X,Y]=toe[j];
    quad4(out,'footing',[x,bottom.y[j-1],bottom.z],[X,bottom.y[j],bottom.z],[X,Y,bottom.z],[x,y,bottom.z],concrete);
  }
  for(const {left,right,columns} of ramps){
    const stride=tier===0?2:1;
    for(let i=stride;i<columns.length;i+=stride){
      const a=columns[i-stride],b=columns[i];
      const p=[left,a.top[0],a.z],P=[right,a.top[1],a.z],q1=[left,b.top[0],b.z],Q=[right,b.top[1],b.z];
      tri(out,'apron',p,q1,Q,concrete);
      tri(out,'apron',p,Q,P,concrete);
      quad4(out,'footing',[left,a.low[0],a.z],[left,b.low[0],b.z],q1,p,dark);
      quad4(out,'footing',[right,b.low[1],b.z],[right,a.low[1],a.z],P,Q,dark);
      if(tier>=2){
        beam(out,'metal',[left+.12,a.top[0]+.86,a.z],[left+.12,b.top[0]+.86,b.z],.082,.09,greyMetal);
        beam(out,'metal',[right-.12,a.top[1]+.86,a.z],[right-.12,b.top[1]+.86,b.z],.082,.09,greyMetal);
        box(out,'metal',[left+.09,b.top[0],b.z-.08],[left+.16,b.top[0]+.89,b.z+.08],greyMetal);
        box(out,'metal',[right-.16,b.top[1],b.z-.08],[right-.09,b.top[1]+.89,b.z+.08],greyMetal);
      }
    }
    const c=columns.at(-1);
    quad4(out,'footing',[left,c.low[0],c.z],[right,c.low[1],c.z],[right,c.top[1],c.z],[left,c.top[0],c.z],dark);
  }
}

function fromFace(face,u,y,depth=0){
  const [a,b]=face;
  const v=mix(a,b,u),dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
  return [v[0]+dz/n*depth,y,v[1]-dx/n*depth];
}

const faces=[
  [[-34.4,-34.4],[34.4,-34.4]],
  [[34.4,-34.4],[34.4,34.4]],
  [[34.4,34.4],[-34.4,34.4]],
  [[-34.4,34.4],[-34.4,-34.4]],
];

function facade(out,tier){
  for(let s=0;s<faces.length;s++){
    const face=faces[s],p=(t,y,d=0)=>fromFace(face,t,y,d);
    const top=17.25,low=8.14;
    quad4(out,'glazing',p(0,low,-1.23),p(0,top,-1.23),p(1,top,-1.23),p(1,low,-1.23),s===0?greyBlue:shadow);
    for(const y of [7.66,16.51,17.56])
      beam(out,'precast',p(0,y,.12),p(1,y,.12),.61,.81,bone);
    const units=tier===0?6:tier===1?24:tier===2?37:52;
    for(let i=0;i<units;i++){
      const start=i/units,end=(i+1)/units,mid=(i+.47)/units;
      const tone=i%3===0?chalk:bone;
      const open=s===0?.78:1;
      quad4(out,'wall',p(start,low,-.36),p(start,top,-.36),p(mid,top,open),p(mid,low,open),tone);
      quad4(out,'precast',p(mid,low,open),p(mid,top,open),p(end-.31/units,top,-.42),p(end-.31/units,low,-.42),concrete);
      if(tier>=2 && (i%2===0||tier===3)) {
        const f=(i+.25)/units;
        beam(out,'metal',p(f,low,.19),p(f,top,.19),.095,.09,greyMetal);
      }
    }
  }
  for(const sign of [-1,1])for(const side of [-1,1]){
    const x=side*34.28,z=sign*34.28;
    box(out,'metal',[x-1.2,8.16,z-1.18],[x+1.2,17.51,z+1.18],greyMetal);
    if(tier>=1)for(let i=0;i<6;i++){
      const y=8.64+i*1.46;
      beam(out,'metal',[x-1.15,y,z+1.18],[x+1.15,y,z+1.18],.11,.18,greyMetal);
    }
  }
  const e=34.51;
  for(const baseX of [-27.7,-8.8,8.8,27.7]){
    box(out,'glazing',[baseX-5.2,platformHeight,e],[baseX+5.2,7.75,e+.11],windowGrey);
    if(tier>=1)for(let j=-3;j<=3;j++) {
      const x=baseX+j*1.58;
      box(out,'metal',[x-.045,platformHeight,e+.09],[x+.045,7.84,e+.18],greyMetal);
    }
  }
  for(const part of buttresses) {
    const [x,z]=part.foot,[X,Z]=part.peak;
    if(tier)box(out,'footing',[x-1.19,part.footY,z-1.26],[x+1.19,part.footY+1.39,z+1.26],footing);
    beam(out,'wall',[x,part.footY+(tier?1.07:.62),z],[X,8.44,Z],tier===0?2.25:2.48,2.18,warm);
    if(tier>=1)beam(out,'precast',[x,part.footY+1.05,z],[X,8.83,Z],.58,.66,bone);
  }
}

function umbrella(out,x,z,tier,index){
  const h=17;
  const ring=[[-h,-h],[0,-h],[h,-h],[h,0],[h,h],[0,h],[-h,h],[-h,0]].map(([a,b],i)=>[x+a,roofEave+(i%2===0?.23:-.18),z+b]);
  const center=[x,19.99,z];
  const bottom=ring.map(([X,y,Z])=>[X,y-.62,Z]);
  const inner=[x,18.52,z];
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length;
    tri(out,'roof',center,ring[j],ring[i],index%2?warmerRoof:roof);
    tri(out,'wall',inner,bottom[i],bottom[j],dark);
    quad4(out,'precast',bottom[i],ring[i],ring[j],bottom[j],chalk);
    if(tier>=1){
      const a=[ring[i][0],ring[i][1]-.15,ring[i][2]];
      const b=[ring[j][0],ring[j][1]-.15,ring[j][2]];
      beam(out,'eave',a,b,.14,.16,gold);
    }
  }
  box(out,'wall',[x-1,5.78,z-1],[x+1,19.65,z+1],warm);
  box(out,'roof',[x-.61,19.99,z-.61],[x+.61,20.03,z+.61],dark);
  if(tier<2)return;
  const lines=tier===2?5:8;
  for(let i=1;i<lines;i++) {
    const t=i/lines;
    const a=x-h+2*h*t,b=z-h+2*h*t;
    const y=20.64-Math.sin(t*Math.PI)*1.19;
    beam(out,'wall',[a,y,z-h+.61],[a,y,z+h-.61],tier===2?.21:.32,.31,dark);
    beam(out,'wall',[x-h+.61,y,b],[x+h-.61,y,b],tier===2?.21:.32,.31,dark);
  }
}

function lantern(out,tier){
  for(const axis of [0,1]){
    const map=(u,y,d)=>axis===0?[u,y,d]:[d,y,u];
    const top=22.39,base=20.02,half=3.18,ext=37.0;
    for(const sign of [-1,1]){
      const a=map(-ext,base,sign*half),b=map(ext,base,sign*half),c=map(ext,top,sign*.34),d=map(-ext,top,sign*.34);
      tri(out,'glazing',a,b,c,greyBlue);
      tri(out,'glazing',a,c,d,greyBlue);
      tri(out,'glazing',a,c,b,greyBlue);
      tri(out,'glazing',a,d,c,greyBlue);
      if(tier>=1){
        beam(out,'metal',map(-ext,base,sign*half),map(ext,base,sign*half),.23,.26,greyMetal);
        const every=tier===1?9.2:tier===2?5.9:3.9;
        for(let u=-ext+.2;u<ext;u+=every)
          beam(out,'metal',map(u,base,sign*half),map(u,top,sign*.33),.12,.13,greyMetal);
      }
    }
    beam(out,'metal',map(-ext,top,0),map(ext,top,0),.33,.22,greyMetal);
    for(const sign of [-1,1]){
      const stop=sign*ext;
      const pts=[map(stop,19.81,-3.4),map(stop,19.81,3.4),map(stop,22.61,0)];
      tri(out,'eave',pts[0],pts[1],pts[2],gold);
      tri(out,'eave',pts[0],pts[2],pts[1],gold);
      if(tier>=2)for(let j=-5;j<=5;j++){
        const d=j*.5;
        beam(out,'eave',map(stop,19.88,d),map(stop,22.51-Math.abs(d)*.77,d),.095,.11,gold);
      }
    }
  }
}

function build(out,tier){
  publicPlatform(out,tier);
  stairAndRamps(out,tier);
  facade(out,tier);
  let index=0;
  for(const x of [-umbrellaCentre,umbrellaCentre])
    for(const z of [-umbrellaCentre,umbrellaCentre])
      umbrella(out,x,z,tier,index++);
  lantern(out,tier);
}
export const buildSkyline = layered(outward(function buildSkyline(out){build(out,0);}, { ground: ['apron'], grade: -5, maxTriangles: 1000 }));
export const buildDistrict = layered(outward(function buildDistrict(out){build(out,1);}, { ground: ['apron'], grade: -5, maxTriangles: 4000 }));
export const buildStreet = layered(outward(function buildStreet(out){build(out,2);}, { ground: ['apron'], grade: -5 }));
export const buildMaster = layered(outward(function buildMaster(out){build(out,3);}, { ground: ['apron'], grade: -5 }));
