/** Villa Empain, including the attached street canopy and house-side roof terraces. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { base, canopy, cap, entry, penthouse, upper } from './site-outline.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.78 },
  ashlar: { slot: 'trim', graph: 'stone_limestone', roughness: 0.81 },
  plinth: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.88 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', metallic: 0.38, roughness: 0.57 },
  copper: { slot: 'roof', graph: 'metal_copper', metallic: 0.33, roughness: 0.69 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.22, roughness: 0.41 },
};
const baseStone=rgb('697173');
const limestone=rgb('bcafa1');
const granite=rgb('bdb1a4');
const warmStone=rgb('c5b8a8');
const pale=rgb('d0c4b0');
const bronze=rgb('998050');
const brass=rgb('ad985f');
const darkMetal=rgb('6f6044');
const copper=rgb('66817b');
const darkCopper=rgb('596f68');
const timber=rgb('786951');
const mutedGlass=rgb('536365');
const glass=rgb('6b7d7a');
const sunnyGlass=rgb('829490');
const q=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const landing=entry.landing;
const middle=4.41;

function topDeck(out,plate,level,slot,tone,down=false) {
  for(let i=0;i<plate.triangles.length;i+=3){
    const [a,b,c]=plate.triangles.slice(i,i+3).map(index=>q(plate.points[index],level));
    if(down)tri(out,slot,a,b,c,tone);
    else tri(out,slot,a,c,b,tone);
  }
}
function edging(out,plate,lo,hi,slot,tone){
  const ring=plate.points;
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    quad4(out,slot,q(a,lo),q(a,hi),q(b,hi),q(b,lo),tone);
  }
}
function block(out,plate,lo,hi,slot,tone,roofSlot='ashlar',roofTone=pale){
  edging(out,plate,lo,hi,slot,tone);
  topDeck(out,plate,hi,roofSlot,roofTone);
}

function streetStairs(out,tier){
  const {left,right,near,far,steps,toe,supports}=entry;
  const stride=tier===0?2:1;
  for(let i=0;i<steps;i+=stride){
    const last=Math.min(steps,i+stride);
    const y=landing+(toe-landing)*(last/steps);
    const a=near+(far-near)*i/steps,b=near+(far-near)*last/steps;
    box(out,'ashlar',[left,Math.min(...supports.slice(i,last)),a],[right,y,b],limestone);
  }
}

function rimBand(out,plate,lo,hi,slot,tone){
  const centre=[1.9,0];
  const trim={points:plate.points.map(point=>mix(centre,point,1.0045))};
  edging(out,trim,lo,hi,slot,tone);
}
function massing(out,tier){
  const controls=tier===0?base.filter((_,i)=>i%3===0):base;
  for(let i=0;i<controls.length;i++){
    const a=controls[i],b=controls[(i+1)%controls.length];
    quad4(out,'plinth',a,[a[0],landing,a[2]],[b[0],landing,b[2]],b,baseStone);
  }
  block(out,cap,landing,middle,'granite',granite);
  rimBand(out,cap,4.14,4.32,'ashlar',warmStone);
  block(out,upper,middle,8.53,'granite',warmStone);
  rimBand(out,upper,8.19,8.53,'ashlar',pale);
  block(out,penthouse,8.53,10.68,'granite',pale,'copper',copper);
  rimBand(out,penthouse,10.53,10.71,'copper',darkCopper);
  if(tier===0)return;
  for(const [x,z] of [[13.96,-10.87],[-9.95,-10.87],[11.76,15.24],[-7.12,15.24]]){
    beam(out,'bronze',[x,middle+.08,z],[x,8.18,z],.078,.077,bronze);
  }
  const detail=tier===3?1.45:2.8;
  for(let x=-5.82;x<10.35;x+=detail)
    beam(out,'copper',[x,10.695,-8.65],[x,10.695,10.58],.047,.037,darkCopper);
}

function rectOn(out,slot,F,x0,x1,y0,y1,d,color){
  const [u,v]=[F(x0,y0,d),F(x1,y0,d)],p=F(x0,y1,d),q=F(x1,y1,d);
  quad4(out,slot,u,v,q,p,color);
}
const street=(x,y,d=0)=>[x,y,15.559+d];
const frontUpper=(x,y,d=0)=>[x,y,15.251+d];
const garden=(x,y,d=0)=>[x,y,-11.602-d];
const gardenUpper=(x,y,d=0)=>[x,y,-10.918-d];

function window(out,F,cx,y,width,height,tier,reverse=false){
  const x=cx-width/2,X=cx+width/2,top=y+height;
  const face=reverse?(a,b,c)=>F(-a,b,c):F;
  const [l,r]=reverse?[-X,-x]:[x,X];
  rectOn(out,'glass',face,l,r,y,top,.018,mutedGlass);
  const margin=.1,depth=.085;
  rectOn(out,'bronze',face,l-margin,r+margin,y-.075,y+.025,depth,bronze);
  rectOn(out,'bronze',face,l-margin,r+margin,top-.035,top+.075,depth,bronze);
  rectOn(out,'bronze',face,l-margin,l+.045,y,top,depth,bronze);
  rectOn(out,'bronze',face,r-.045,r+margin,y,top,depth,bronze);
  if(tier===0)return;
  const units=tier===1?2:tier===2?3:4;
  for(let i=0;i<units;i++){
    const a=l+(r-l)*i/units,b=l+(r-l)*(i+1)/units;
    rectOn(out,'glass',face,a+.035,b-.035,y+.11,top-.095,.028,i===0?sunnyGlass:glass);
    if(i>0)rectOn(out,'bronze',face,a-.036,a+.037,y+.07,top-.064,.074,brass);
  }
  rectOn(out,'bronze',face,l+.045,r-.045,y+.72*height-.027,y+.72*height+.027,.075,brass);
  if(tier>=2){
    for(const y0 of [y,zForSill(y,top)]) {
      const a=face(l-margin,y0,depth),b=face(r+margin,y0,depth);
      beam(out,'bronze',a,b,.056,.038,brass);
    }
  }
}
const zForSill=(y,top)=>y+(top-y)*.72;

function upperWindows(out,tier){
  window(out,frontUpper,-4.02,5.25,3.14,2.33,tier);
  window(out,frontUpper,1.93,5.24,3.7,2.3,tier);
  window(out,frontUpper,8.16,5.25,3.14,2.33,tier);
  for(const x of [-4.01,1.92,7.31])
    window(out,(x,y,d=0)=>[x,y,11.097+d],x,8.97,1.83,1.19,tier);
  for(const x of [-6.54,.18,6.38,11.45])
    window(out,gardenUpper,x,5.15,2.38,2.3,tier,true);
}

function entryFaçade(out,tier){
  const center=entry.center;
  window(out,street,-4.02,1.13,4.24,2.77,tier);
  window(out,street,8.13,1.13,4.23,2.77,tier);
  const L=center-1.85,R=center+1.85,y=landing+.05,head=3.91;
  rectOn(out,'glass',street,L,R,y,head,.055,mutedGlass);
  for(const x of [L,center,R])
    box(out,'bronze',[x-.063,y,15.577],[x+.063,head,15.687],brass);
  for(const height of [y,head])
    box(out,'bronze',[L-.06,height-.045,15.579],[R+.06,height+.045,15.689],bronze);
  if(tier>=1) {
    const rows=tier===3?6:tier===2?5:3;
    const plate=(x,h)=>[x,h,15.706];
    for(let leaf=0;leaf<2;leaf++){
      const low=L+leaf*1.85+ .1,high=low+1.65;
      for(let r=0;r<rows;r++){
        const f=y+.14+(head-y-.25)*r/rows,h=(head-y-.25)/rows;
        const left=plate(low,f+h/2),right=plate(high,f+h/2);
        const a=plate((low+high)*.5,f),b=plate((low+high)*.5,f+h);
        for(const [p,q] of [[left,a],[a,right],[right,b],[b,left]])
          beam(out,'bronze',p,q,.023,.036,brass);
      }
    }
    for(const x of [center-.12,center+.12])
      box(out,'bronze',[x-.035,1.59,15.696],[x+.035,2.23,15.758],brass);
  }
  for(const x of [center-2.66,center+2.66]){
    const y0=2.08;
    box(out,'bronze',[x-.115,y0,15.555],[x+.115,y0+.99,15.738],darkMetal);
    for(let k=0;k<3;k++){
      const d=.14-.024*k,y=y0+k*.24;
      box(out,'bronze',[x-d,y,15.655],[x+d,y+.064,15.925-k*.049],brass);
      if(tier>=2)box(out,'glass',[x-d*.57,y+.071,15.734],[x+d*.57,y+.214,15.873-k*.04],sunnyGlass);
    }
  }
}

function attachedCanopy(out,tier){
  const y=3.99,t=.145;
  edging(out,canopy,y,y+t,'bronze',bronze);
  topDeck(out,canopy,y+t,'glass',glass);
  topDeck(out,canopy,y,'glass',mutedGlass,true);
  if(tier===0)return;
  for(const x of [-1.77,-.95,-.07,.91,1.91,2.91,3.91,4.88,5.75]){
    const end=x>-1.07&&x<4.73?17.68:17.34;
    beam(out,'bronze',[x,y+t+.023,15.65],[x,y+t+.023,end],.05,.048,bronze);
  }
  for(const x of [-2.11,5.63]){
    beam(out,'bronze',[x,4.59,15.53],[x,y+.036,17.27],.09,.08,darkMetal);
  }
  if(tier>=2)for(const x of [-1.15,.36,1.91,3.46,4.99]){
    beam(out,'bronze',[x,y-.017,15.83],[x,y-.017,17.31],.05,.05,brass);
  }
}

function gardenForm(out,tier){
  for(const [x,w] of [[-8.1,3.89],[-2.6,3.21],[2.18,3.0],[7.05,3.2],[12.89,3.91]])
    window(out,garden,x,.84,w,3.08,tier,true);
  const eastSide=(z,y,d=0)=>[16.71+d,y,z];
  for(const z of [-9.74,-7.24])
    window(out,eastSide,z,1.11,1.46,2.78,tier,true);
  const eastUpper=(z,y,d=0)=>[14.648+d,y,z];
  const westUpper=(z,y,d=0)=>[-10.07-d,y,z];
  for(const z of [-7.64,-3.13,1.52,6.05]){
    window(out,eastUpper,z,5.39,2.55,2.12,tier,true);
    window(out,westUpper,z,5.39,2.3,2.12,tier);
  }
  if(tier===0)return;
  const z0=-10.42,y0=4.47,y1=6.87;
  for(const [x0,x1,z1] of [[-12.92,-10.49,-5.65],[14.83,16.46,-4.9]]){
    for(const x of [x0,x1])for(const z of [z0,z1])
      beam(out,'timber',[x,y0,z],[x,y1,z],.12,.13,timber);
    for(const x of [x0,x1])
      beam(out,'timber',[x,y1,z0],[x,y1,z1],.13,.16,timber);
    const step=tier===1?1.5:tier===2?.94:.58;
    for(let z=z0;z<z1+.01;z+=step)
      beam(out,'timber',[x0,y1,z],[x1,y1,z],.11,.15,timber);
    for(const x of [x0,x1])
      beam(out,'bronze',[x,y0+.95,z0],[x,y0+.95,z1],.047,.055,darkMetal);
  }
}

function build(out,tier){
  massing(out,tier);
  streetStairs(out,tier);
  entryFaçade(out,tier);
  upperWindows(out,tier);
  attachedCanopy(out,tier);
  gardenForm(out,tier);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}
